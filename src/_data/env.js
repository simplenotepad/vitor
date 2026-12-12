// Variáveis que a Vercel fornece durante o build.
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "";

export default {
  dominio,
  // Endereço público do site, sem barra no fim (vazio quando roda no computador).
  url: dominio ? `https://${dominio}` : "",
  repositorio:
    process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : "",
};
