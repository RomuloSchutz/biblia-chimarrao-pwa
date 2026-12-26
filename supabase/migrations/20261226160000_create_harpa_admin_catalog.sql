-- Administrative metadata catalog for Harpa Cristã.
-- Do not add lyrics, sheet music, audio, or transcriptions without formal CPAD authorization.

create table public.harpa_hymn_catalog (
  id uuid primary key default gen_random_uuid(),
  hymn_number text not null default '',
  title text not null,
  theme text not null default '',
  bible_reference text not null default '',
  admin_notes text not null default '',
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint harpa_hymn_catalog_title_length check (char_length(btrim(title)) between 1 and 180),
  constraint harpa_hymn_catalog_number_length check (char_length(hymn_number) <= 12),
  constraint harpa_hymn_catalog_theme_length check (char_length(theme) <= 120),
  constraint harpa_hymn_catalog_reference_length check (char_length(bible_reference) <= 120),
  constraint harpa_hymn_catalog_notes_length check (char_length(admin_notes) <= 2000)
);

comment on table public.harpa_hymn_catalog is 'Metadados administrativos da Harpa Cristã. Não armazenar letras, partituras ou gravações sem licença formal.';

alter table public.harpa_hymn_catalog enable row level security;
revoke all on table public.harpa_hymn_catalog from anon, authenticated;
grant select, insert, update, delete on table public.harpa_hymn_catalog to authenticated;

create policy "Only app admins can read Harpa catalog"
on public.harpa_hymn_catalog for select to authenticated
using ((select public.is_app_admin()));

create policy "Only app admins can insert Harpa catalog"
on public.harpa_hymn_catalog for insert to authenticated
with check ((select public.is_app_admin()) and created_by = (select auth.uid()));

create policy "Only app admins can update Harpa catalog"
on public.harpa_hymn_catalog for update to authenticated
using ((select public.is_app_admin()))
with check ((select public.is_app_admin()));

create policy "Only app admins can delete Harpa catalog"
on public.harpa_hymn_catalog for delete to authenticated
using ((select public.is_app_admin()));

create index harpa_hymn_catalog_number_idx on public.harpa_hymn_catalog (hymn_number);
