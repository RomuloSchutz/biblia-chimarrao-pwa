import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigins = new Set([
  "https://bibliachimarrao.com.br",
  "https://www.bibliachimarrao.com.br",
  "http://localhost:4321",
]);
const headersFor = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://bibliachimarrao.com.br",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-action",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status = 200, origin: string | null = null) => new Response(JSON.stringify(body), { status, headers: { ...headersFor(origin), "Content-Type": "application/json" } });
const pageViewBuckets = new Map<string, { count: number; resetAt: number }>();
const networkViewBuckets = new Map<string, { count: number; resetAt: number }>();

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (req.method === "OPTIONS") return new Response("ok", { headers: headersFor(origin) });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405, origin);
  if (origin && !allowedOrigins.has(origin)) return json({ error: "Origem não autorizada" }, 403, origin);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const secret = Deno.env.get("SUPABASE_SECRET_KEYS");
    const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    let serviceKey = legacy || "";
    if (secret) { try { serviceKey = JSON.parse(secret)?.default || serviceKey; } catch (_) {} }
    const publishable = req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY") || "";
    if (!url || !serviceKey || !publishable) return json({ error: "Configuração interna incompleta" }, 500, origin);

    const authHeader = req.headers.get("Authorization") || "";
    const jwt = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    const adminClient = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const client = jwt ? createClient(url, publishable, { global: { headers: { Authorization: `Bearer ${jwt}` } }, auth: { persistSession: false, autoRefreshToken: false } }) : null;
    const userResult = jwt ? await adminClient.auth.getUser(jwt) : null;
    const user = userResult?.data?.user || null;
    const body = req.headers.get("content-type")?.includes("application/json") ? await req.json().catch(() => ({})) : {};
    const action = String(req.headers.get("x-action") || body.action || "");
    const edition = await adminClient.from("editions").select("id,title,is_published").eq("title", "Entre o Desejo e a Esperança").maybeSingle();
    if (edition.error || !edition.data) return json({ error: "Livro não configurado no catálogo" }, 503, origin);
    const editionId = edition.data.id;

    if (action === "page-view") {
      const sessionId = String(body.session_id || "");
      const pagePath = String(body.page_path || "");
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId) || !/^\/(?!\/)[^?#]{0,238}$/.test(pagePath) || pagePath.startsWith("/admin")) {
        return json({ error: "Visita inválida." }, 400, origin);
      }
      const now = Date.now();
      let bucket = pageViewBuckets.get(sessionId);
      if (!bucket || bucket.resetAt <= now) { bucket = { count: 0, resetAt: now + 15 * 60 * 1000 }; pageViewBuckets.set(sessionId, bucket); }
      if (bucket.count >= 60) return json({ error: "Limite de registros atingido." }, 429, origin);
      bucket.count++;
      const networkKey = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
      if (networkKey) {
        let networkBucket = networkViewBuckets.get(networkKey);
        if (!networkBucket || networkBucket.resetAt <= now) { networkBucket = { count: 0, resetAt: now + 15 * 60 * 1000 }; networkViewBuckets.set(networkKey, networkBucket); }
        if (networkBucket.count >= 120) return json({ error: "Limite de visitas atingido." }, 429, origin);
        networkBucket.count++;
      }
      if (pageViewBuckets.size > 5000) for (const [key, value] of pageViewBuckets) if (value.resetAt <= now) pageViewBuckets.delete(key);
      if (networkViewBuckets.size > 5000) for (const [key, value] of networkViewBuckets) if (value.resetAt <= now) networkViewBuckets.delete(key);
      const { error } = await adminClient.from("site_page_views").insert({ session_id: sessionId, page_path: pagePath });
      if (error) return json({ error: "Não foi possível registrar a visita." }, 500, origin);
      return json({ ok: true }, 202, origin);
    }

    if (action === "comments") {
      const { data, error } = await adminClient.from("free_book_comments").select("id,display_name,body,created_at").eq("edition_id", editionId).eq("status", "approved").order("created_at", { ascending: false }).limit(100);
      if (error) return json({ error: "Não foi possível carregar os comentários" }, 500, origin);
      return json({ comments: data || [] }, 200, origin);
    }

    if (!user || !user.email_confirmed_at) return json({ error: "Confirme seu e-mail para continuar." }, 401, origin);
    const { data: isAdmin, error: adminCheckError } = await client!.rpc("is_app_admin");
    if (adminCheckError) return json({ error: "Não foi possível validar as permissões." }, 500, origin);
    const admin = isAdmin === true;

    if (action === "sync-epub") {
      if (!admin) return json({ error: "Acesso restrito ao administrador." }, 403, origin);
      const sourceUrl = "https://raw.githubusercontent.com/RomuloSchutz/biblia-chimarrao-pwa/main/public/desejo-esperanca/livro.epub";
      const sourceResponse = await fetch(sourceUrl, { headers: { "Accept": "application/epub+zip, application/octet-stream" } });
      if (!sourceResponse.ok) return json({ error: "Não foi possível obter o EPUB original do repositório." }, 502, origin);
      const bytes = await sourceResponse.arrayBuffer();
      if (bytes.byteLength < 1000 || bytes.byteLength > 20 * 1024 * 1024) return json({ error: "O EPUB original está fora do limite esperado." }, 413, origin);
      const objectPath = `${editionId}/entre-o-desejo-e-a-esperanca-gratuito.epub`;
      const { error: uploadError } = await adminClient.storage.from("paid-epubs").upload(objectPath, bytes, { contentType: "application/epub+zip", upsert: true });
      if (uploadError) return json({ error: "Não foi possível guardar o EPUB privado." }, 500, origin);
      const { error: assetError } = await adminClient.from("edition_epub_assets").upsert({ edition_id: editionId, bucket_id: "paid-epubs", object_path: objectPath, is_ready: true, updated_at: new Date().toISOString() }, { onConflict: "edition_id" });
      if (assetError) return json({ error: "Arquivo guardado, mas o catálogo não pôde ser atualizado." }, 500, origin);
      return json({ ok: true, message: "EPUB gratuito preparado em armazenamento privado." }, 200, origin);
    }

    if (action === "read") {
      const { data: asset, error: assetError } = await adminClient.from("edition_epub_assets").select("bucket_id,object_path,is_ready").eq("edition_id", editionId).eq("is_ready", true).maybeSingle();
      if (assetError || !asset) return json({ error: "O arquivo ainda está sendo preparado. Tente novamente mais tarde." }, 503, origin);
      const { error: grantError } = await adminClient.from("user_editions").upsert({ user_id: user.id, edition_id: editionId, source: "promotion" }, { onConflict: "user_id,edition_id", ignoreDuplicates: true });
      if (grantError) return json({ error: "Não foi possível registrar seu acesso." }, 500, origin);
      const { data: signed, error: signedError } = await adminClient.storage.from(asset.bucket_id).createSignedUrl(asset.object_path, 900);
      if (signedError || !signed?.signedUrl) return json({ error: "Não foi possível preparar a leitura." }, 503, origin);
      return json({ signed_url: signed.signedUrl }, 200, origin);
    }

    if (action === "download") {
      const { count, error: countError } = await adminClient.from("free_book_downloads").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("edition_id", editionId).gte("downloaded_at", new Date(Date.now() - 15 * 60 * 1000).toISOString());
      if (countError) return json({ error: "Não foi possível validar o limite de downloads." }, 500, origin);
      if ((count || 0) >= 5) return json({ error: "Você atingiu o limite temporário de downloads. Tente novamente em 15 minutos." }, 429, origin);
      const { data: asset, error: assetError } = await adminClient.from("edition_epub_assets").select("bucket_id,object_path,is_ready").eq("edition_id", editionId).eq("is_ready", true).maybeSingle();
      if (assetError || !asset) return json({ error: "O arquivo ainda está sendo preparado. Tente novamente mais tarde." }, 503, origin);
      const { data: file, error: fileError } = await adminClient.storage.from(asset.bucket_id).download(asset.object_path);
      if (fileError || !file) return json({ error: "Não foi possível preparar o download." }, 503, origin);
      const { error: grantError } = await adminClient.from("user_editions").upsert({ user_id: user.id, edition_id: editionId, source: "promotion" }, { onConflict: "user_id,edition_id", ignoreDuplicates: true });
      if (grantError) return json({ error: "Não foi possível registrar seu acesso." }, 500, origin);
      const { error: logError } = await adminClient.from("free_book_downloads").insert({ user_id: user.id, edition_id: editionId, user_agent: (req.headers.get("User-Agent") || "").slice(0, 500) });
      if (logError) return json({ error: "Não foi possível registrar o download." }, 500, origin);
      return new Response(file.stream(), { status: 200, headers: { ...headersFor(origin), "Content-Type": "application/epub+zip", "Content-Disposition": "attachment; filename=entre-o-desejo-e-a-esperanca.epub", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
    }

    if (action === "comment") {
      const displayName = String(user.user_metadata?.full_name || "Leitor").trim().slice(0, 100);
      const text = String(body.comment || "").trim();
      if (String(body.website || "").trim()) return json({ ok: true }, 200, origin);
      if (text.length < 8 || text.length > 800) return json({ error: "O comentário deve ter entre 8 e 800 caracteres." }, 400, origin);
      const { count, error: countError } = await adminClient.from("free_book_comments").select("id", { count: "exact", head: true }).eq("user_id", user.id).gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
      if (countError) return json({ error: "Não foi possível validar o envio." }, 500, origin);
      if ((count || 0) >= 3) return json({ error: "Você atingiu o limite de comentários por enquanto." }, 429, origin);
      const { error } = await adminClient.from("free_book_comments").insert({ user_id: user.id, edition_id: editionId, display_name: displayName, body: text, status: "pending" });
      if (error) return json({ error: "Não foi possível enviar o comentário." }, 500, origin);
      return json({ ok: true, message: "Obrigado! Seu comentário foi enviado para análise antes de aparecer no site." }, 200, origin);
    }

    if (!admin) return json({ error: "Acesso restrito ao administrador." }, 403, origin);
    if (action === "admin-data") {
      const { count: total, error: totalError } = await adminClient.from("free_book_downloads").select("id", { count: "exact", head: true }).eq("edition_id", editionId);
      const { data: uniqueRows, error: uniqueError } = await adminClient.from("free_book_downloads").select("user_id").eq("edition_id", editionId);
      const { data: comments, error: commentsError } = await adminClient.from("free_book_comments").select("id,display_name,body,status,created_at").eq("edition_id", editionId).order("created_at", { ascending: false }).limit(250);
      if (totalError || uniqueError || commentsError) return json({ error: "Não foi possível carregar o painel." }, 500, origin);
      const { data: downloads } = await adminClient.from("free_book_downloads").select("downloaded_at").eq("edition_id", editionId).gte("downloaded_at", new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
      const viewSince = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { count: viewTotal, error: viewTotalError } = await adminClient.from("site_page_views").select("id", { count: "exact", head: true }).gte("viewed_at", viewSince);
      if (viewTotalError) return json({ error: "Não foi possível carregar as estatísticas de acesso." }, 500, origin);
      const days: Record<string, number> = {};
      for (const row of downloads || []) { const day = String(row.downloaded_at).slice(0, 10); days[day] = (days[day] || 0) + 1; }
      const viewDays: Record<string, number> = {};
      const pagePaths: Record<string, number> = {};
      const sessions = new Set<string>();
      for (let offset = 0; ; offset += 1000) {
        const { data: viewRows, error: viewRowsError } = await adminClient.from("site_page_views").select("session_id,page_path,viewed_at").gte("viewed_at", viewSince).order("viewed_at", { ascending: false }).range(offset, offset + 999);
        if (viewRowsError) return json({ error: "Não foi possível carregar as estatísticas de acesso." }, 500, origin);
        for (const row of viewRows || []) { sessions.add(row.session_id); const day = String(row.viewed_at).slice(0, 10); viewDays[day] = (viewDays[day] || 0) + 1; pagePaths[row.page_path] = (pagePaths[row.page_path] || 0) + 1; }
        if (!viewRows || viewRows.length < 1000) break;
      }
      const { count: registrations, error: registrationsError } = await adminClient.from("profiles").select("id", { count: "exact", head: true });
      const { count: welcomeSent, error: welcomeError } = await adminClient.from("welcome_email_deliveries").select("user_id", { count: "exact", head: true }).eq("status", "sent");
      const { count: followupPending, error: followupPendingError } = await adminClient.from("reader_followup_emails").select("id", { count: "exact", head: true }).in("status", ["pending", "sending"]);
      const { count: followupSent, error: followupSentError } = await adminClient.from("reader_followup_emails").select("id", { count: "exact", head: true }).eq("status", "sent");
      if (registrationsError || welcomeError || followupPendingError || followupSentError) return json({ error: "Não foi possível consultar os indicadores de leitores." }, 500, origin);
      return json({ registrations: registrations || 0, welcomeSent: welcomeSent || 0, followupPending: followupPending || 0, followupSent: followupSent || 0, total: total || 0, unique: new Set((uniqueRows || []).map((row: { user_id: string }) => row.user_id)).size, days, siteViews30d: viewTotal || 0, siteSessions30d: sessions.size, viewDays, pagePaths, comments: comments || [] }, 200, origin);
    }
    if (action === "moderate") {
      const id = String(body.id || "");
      const status = String(body.status || "");
      if (!id || !["approved", "rejected"].includes(status)) return json({ error: "Ação de moderação inválida." }, 400, origin);
      const { error } = await adminClient.from("free_book_comments").update({ status, moderated_at: new Date().toISOString(), moderated_by: user.id }).eq("id", id).eq("edition_id", editionId);
      if (error) return json({ error: "Não foi possível moderar o comentário." }, 500, origin);
      return json({ ok: true }, 200, origin);
    }
    if (action === "delete-comment") {
      const id = String(body.id || "");
      if (!id) return json({ error: "Comentário não informado." }, 400, origin);
      const { error } = await adminClient.from("free_book_comments").delete().eq("id", id).eq("edition_id", editionId);
      if (error) return json({ error: "Não foi possível remover o comentário." }, 500, origin);
      return json({ ok: true }, 200, origin);
    }
    if (action === "upload-epub") {
      if (!admin) return json({ error: "Acesso restrito ao administrador." }, 403, origin);
      const type = req.headers.get("Content-Type") || "";
      if (!type.toLowerCase().includes("epub") && !type.toLowerCase().includes("octet-stream")) return json({ error: "Envie um arquivo EPUB." }, 415, origin);
      const bytes = await req.arrayBuffer();
      if (bytes.byteLength < 1000 || bytes.byteLength > 20 * 1024 * 1024) return json({ error: "O arquivo deve ter entre 1 KB e 20 MB." }, 413, origin);
      const path = `${editionId}/entre-o-desejo-e-a-esperanca.epub`;
      const { error: uploadError } = await adminClient.storage.from("paid-epubs").upload(path, bytes, { contentType: "application/epub+zip", upsert: true });
      if (uploadError) return json({ error: "Não foi possível guardar o EPUB privado." }, 500, origin);
      const { error: assetError } = await adminClient.from("edition_epub_assets").upsert({ edition_id: editionId, bucket_id: "paid-epubs", object_path: path, is_ready: true, updated_at: new Date().toISOString() }, { onConflict: "edition_id" });
      if (assetError) return json({ error: "Arquivo enviado, mas o catálogo não pôde ser atualizado. Avise o administrador." }, 500, origin);
      return json({ ok: true }, 200, origin);
    }
    return json({ error: "Ação inválida." }, 400, origin);
  } catch (error) {
    console.error("free-book-portal", error);
    return json({ error: "Erro interno ao processar o pedido." }, 500, origin);
  }
});

