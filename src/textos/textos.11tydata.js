import { readFileSync } from "node:fs";
import slugify from "@sindresorhus/slugify";

// Resumo do texto (para buscadores e redes sociais): primeiras ~160 letras, sem marcações.
function resumo(caminho) {
  try {
    const bruto = readFileSync(caminho, "utf8").replace(/^---[\s\S]*?---/, "");
    const limpo = bruto.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_>#`~]/g, "").replace(/\s+/g, " ").trim();
    return limpo.length > 160 ? limpo.slice(0, 157).replace(/\s+\S*$/, "") + "…" : limpo;
  } catch {
    return "";
  }
}

// Cada texto tem uma página permanente em /textos/nome-do-arquivo/.
// O nome do arquivo é definido quando o texto é criado e não muda depois, mesmo se o título mudar.
export default {
  layout: "texto.njk",
  tipo: "texto",
  // O endereço sai sem acentos, espaços ou símbolos, mesmo que o nome do arquivo tenha.
  permalink: (data) => (data.rascunho ? false : `/textos/${slugify(data.page.fileSlug, { decamelize: false })}/`),
  eleventyComputed: {
    tituloDaPagina: (data) => data.title,
    descricaoDaPagina: (data) => (data.description && String(data.description).trim()) || resumo(data.page.inputPath),
  },
};
