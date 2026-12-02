import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const CRON_KEY = Deno.env.get("WELCOME_EMAIL_CRON_KEY")!;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (!CRON_KEY || req.headers.get("x-cron-key") !== CRON_KEY) return json({ ok: false, error: "unauthorized" }, 401);
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !RESEND_API_KEY) return json({ ok: false, error: "server_not_configured" }, 503);

  const { data, error: claimError } = await supabase.rpc("claim_next_reader_followup_email");
  if (claimError) return json({ ok: false, error: claimError.message }, 500);
  const claimed = Array.isArray(data) ? data[0] : data;
  if (!claimed) return json({ ok: true, sent: 0, message: "Nenhum acompanhamento pendente." });

  const firstName = escapeHtml(String(claimed.full_name || "").trim().split(/\s+/)[0] || "amigo");
  const siteUrl = "https://bibliachimarrao.com.br";
  const appUrl = "https://biblia-chimarrao-pwa.rommar2179.workers.dev/";
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:28px 12px;background:#f4efe5;font-family:Arial,sans-serif;color:#342d24">
    <main style="max-width:620px;margin:auto;background:#fffdf8;border-radius:16px;padding:30px">
      <p style="letter-spacing:2px;color:#9a7445;font-weight:bold">BÍBLIA + CHIMARRÃO</p>
      <h1 style="font-family:Georgia,serif;color:#4a3021">Como está sua caminhada?</h1>
      <p>Olá, <strong>${firstName}</strong>!</p>
      <p>Há uma semana você confirmou seu cadastro no Bíblia + Chimarrão. Queremos saber se conseguiu conhecer o site, explorar as obras e aproveitar os conteúdos disponíveis.</p>
      <p>Novidades, livros e reflexões continuam sendo acrescentados ao projeto. Quando puder, faça uma visita e veja o que há de novo.</p>
      <p style="margin:28px 0"><a href="${siteUrl}" style="display:inline-block;background:#4a3021;color:#fff;text-decoration:none;padding:14px 22px;border-radius:8px;font-weight:bold">Visitar o site</a></p>
      <p>Você também pode continuar sua experiência pelo aplicativo: <a href="${appUrl}">abrir Bíblia + Chimarrão</a>.</p>
      <p style="border-top:1px solid #dfd3c3;padding-top:20px;font-size:13px;color:#806f60">Você recebeu esta mensagem porque marcou que deseja receber novidades e acompanhamento por e-mail no cadastro. Para cancelar futuras mensagens, responda a este e-mail com a palavra CANCELAR ou escreva para biblia.chimarrao@gmail.com.</p>
      <p>Um abraço,<br><strong>Romulo Schutz</strong><br>Autor e criador do Bíblia + Chimarrão</p>
    </main>
  </body></html>`;

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Bíblia + Chimarrão <boasvindas@bibliachimarrao.com.br>",
      reply_to: "biblia.chimarrao@gmail.com",
      to: [claimed.email],
      subject: "Uma semana com o Bíblia + Chimarrão: como está sua caminhada?",
      html,
    }),
  });
  const result = await sent.json().catch(() => ({}));
  if (!sent.ok) {
    await supabase.rpc("finish_reader_followup_email", {
      p_id: claimed.id, p_success: false, p_provider_message_id: null,
      p_error: String(result?.message || JSON.stringify(result)).slice(0, 1000),
    });
    return json({ ok: false, sent: 0, error: result?.message || "resend_failed" }, 502);
  }

  const { error: finishError } = await supabase.rpc("finish_reader_followup_email", {
    p_id: claimed.id, p_success: true, p_provider_message_id: result?.id || null, p_error: null,
  });
  if (finishError) return json({ ok: true, sent: 1, warning: "E-mail enviado, mas o registro não foi atualizado." });
  return json({ ok: true, sent: 1, provider_message_id: result?.id || null });
});
