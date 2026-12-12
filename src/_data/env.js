// Variáveis que a Vercel fornece durante o build.
export default {
  dominio: process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "",
  repositorio:
    process.env.VERCEL_GIT_REPO_OWNER && process.env.VERCEL_GIT_REPO_SLUG
      ? `${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`
      : "",
};
