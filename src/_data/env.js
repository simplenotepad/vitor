import { readFileSync } from "node:fs";

// Endereço principal do site: o campo "dominio" de site.json (editável no painel).
// Se estiver vazio, usa o endereço que a Vercel fornece durante o build.
const site = JSON.parse(readFileSync(new URL("./site.json", import.meta.url), "utf8"));
const limpar = (d) => String(d || "").trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
const dominio = process.env.VERCEL
  ? limpar(site.dominio) || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || ""
  : "";

export default {
  dominio,
  // Endereço público do site, sem barra no fim (vazio quando roda no computador).
  url: dominio ? `https://${dominio}` : "",
  repositorio:
    process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : "",
};
