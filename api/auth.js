// Início do login do painel (/admin) com o GitHub.
// Requer as variáveis GITHUB_CLIENT_ID e GITHUB_CLIENT_SECRET na Vercel.
import { randomBytes } from "node:crypto";

export default function handler(req, res) {
  const clientId = (process.env.GITHUB_CLIENT_ID || "").trim();
  if (!clientId) {
    res.status(500).send("Falta configurar GITHUB_CLIENT_ID na Vercel.");
    return;
  }
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const state = randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `https://${host}/api/callback`,
    scope: "repo,user",
    state,
  });
  res.setHeader("Set-Cookie", `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`);
  res.redirect(302, `https://github.com/login/oauth/authorize?${params}`);
}
