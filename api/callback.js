// Retorno do GitHub: troca o código pelo token e o entrega ao painel (janela que abriu o login).
export default async function handler(req, res) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const origem = `https://${host}`;
  const { code, state } = req.query;
  const cookie = /(?:^|;\s*)oauth_state=([a-f0-9]+)/.exec(req.headers.cookie || "");

  let status = "error";
  let conteudo = { error: "Falha no login." };

  if (!code || !state || !cookie || cookie[1] !== state) {
    conteudo = { error: "Sessão de login inválida ou expirada. Tente de novo." };
  } else {
    try {
      const r = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: (process.env.GITHUB_CLIENT_ID || "").trim(),
          client_secret: (process.env.GITHUB_CLIENT_SECRET || "").trim(),
          code,
          redirect_uri: `${origem}/api/callback`,
        }),
      });
      const dados = await r.json();
      if (dados.access_token) {
        status = "success";
        conteudo = { token: dados.access_token, provider: "github" };
      } else {
        conteudo = { error: dados.error_description || "O GitHub recusou o login." };
      }
    } catch {
      conteudo = { error: "Não foi possível falar com o GitHub." };
    }
  }

  const mensagem = JSON.stringify(`authorization:github:${status}:${JSON.stringify(conteudo)}`);
  res.setHeader("Set-Cookie", "oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(`<!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>Entrando…</title>
<body style="font-family:Helvetica,Arial,sans-serif;padding:24px">Concluindo o login…
<script>
(function () {
  var origem = ${JSON.stringify(origem)};
  if (!window.opener) { document.body.textContent = "Feche esta janela e tente de novo pelo painel."; return; }
  window.addEventListener("message", function (e) {
    if (e.origin !== origem) return;
    window.opener.postMessage(${mensagem}, origem);
    setTimeout(function () { window.close(); }, 300);
  });
  window.opener.postMessage("authorizing:github", origem);
})();
</script></body></html>`);
}
