-- Optional email-marketing consent and seven-day reader follow-up.
-- Consent is captured at signup; follow-up is queued only after email confirmation.
create table if not exists public.reader_email_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  marketing_opt_in boolean not null default false,
  opted_in_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.reader_followup_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  scheduled_for timestamptz not null,
  status text not null default 'pending' check (status in ('pending','sending','sent','failed','cancelled')),
  attempts integer not null default 0 check (attempts >= 0),
  provider_message_id text,
  last_error text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.reader_email_preferences enable row level security;
alter table public.reader_followup_emails enable row level security;
revoke all on table public.reader_email_preferences from anon, authenticated, public;
revoke all on table public.reader_followup_emails from anon, authenticated, public;
grant all on table public.reader_email_preferences to service_role;
grant all on table public.reader_followup_emails to service_role;

create or replace function public.queue_reader_followup_on_auth_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_opt_in boolean := false; v_name text;
begin
  if tg_op = 'INSERT'
     and lower(coalesce(new.raw_user_meta_data ->> 'email_updates_opt_in', 'false')) = 'true' then
    insert into public.reader_email_preferences (user_id, marketing_opt_in, opted_in_at)
    values (new.id, true, now())
    on conflict (user_id) do update
      set marketing_opt_in = true,
          opted_in_at = coalesce(public.reader_email_preferences.opted_in_at, now()),
          updated_at = now();
  end if;
  if new.email_confirmed_at is not null then
    select p.marketing_opt_in into v_opt_in
    from public.reader_email_preferences p where p.user_id = new.id;
    if coalesce(v_opt_in, false) then
      v_name := coalesce(new.raw_user_meta_data ->> 'full_name', '');
      insert into public.reader_followup_emails (user_id, email, full_name, scheduled_for)
      values (new.id, new.email, v_name, greatest(coalesce(new.created_at, now()) + interval '7 days', now()))
      on conflict (user_id) do nothing;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.queue_reader_followup_on_auth_change() from public, anon, authenticated;
drop trigger if exists trg_reader_followup_signup on auth.users;
create trigger trg_reader_followup_signup after insert on auth.users
for each row execute function public.queue_reader_followup_on_auth_change();
drop trigger if exists trg_reader_followup_confirmation on auth.users;
create trigger trg_reader_followup_confirmation after update of email_confirmed_at on auth.users
for each row when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
execute function public.queue_reader_followup_on_auth_change();

create or replace function public.claim_next_reader_followup_email()
returns table (id uuid, user_id uuid, email text, full_name text)
language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  select f.id into v_id
  from public.reader_followup_emails f
  join public.reader_email_preferences p on p.user_id = f.user_id and p.marketing_opt_in = true
  where f.status = 'pending' and f.scheduled_for <= now()
  order by f.scheduled_for asc
  for update of f skip locked limit 1;
  if v_id is null then return; end if;
  update public.reader_followup_emails f
  set status = 'sending', attempts = attempts + 1, updated_at = now()
  where f.id = v_id;
  return query select f.id, f.user_id, f.email, coalesce(f.full_name, '')
  from public.reader_followup_emails f where f.id = v_id;
end;
$$;
create or replace function public.finish_reader_followup_email(
  p_id uuid, p_success boolean, p_provider_message_id text default null, p_error text default null
)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.reader_followup_emails
  set status = case when p_success then 'sent' when attempts < 5 then 'pending' else 'failed' end,
      scheduled_for = case when not p_success and attempts < 5 then now() + interval '1 hour' else scheduled_for end,
      provider_message_id = coalesce(p_provider_message_id, provider_message_id),
      last_error = p_error,
      sent_at = case when p_success then now() else sent_at end,
      updated_at = now()
  where id = p_id and status = 'sending';
end;
$$;
revoke all on function public.claim_next_reader_followup_email() from public, anon, authenticated;
revoke all on function public.finish_reader_followup_email(uuid, boolean, text, text) from public, anon, authenticated;
grant execute on function public.claim_next_reader_followup_email() to service_role;
grant execute on function public.finish_reader_followup_email(uuid, boolean, text, text) to service_role;

select cron.schedule(
  'reader-followup-email-every-minute',
  '* * * * *',
  $$
    select net.http_post(
      url := 'https://srabzgokulsiujusbqxl.supabase.co/functions/v1/send-reader-followup-email',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'welcome_email_cron_key' limit 1),
        'x-cron-key', (select decrypted_secret from vault.decrypted_secrets where name = 'welcome_email_cron_key' limit 1)
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 5000
    ) as request_id;
  $$
);
