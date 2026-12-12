import { readFileSync } from "node:fs";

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
  permalink: (data) => (data.rascunho ? false : `/textos/${data.page.fileSlug}/`),
  eleventyComputed: {
    tituloDaPagina: (data) => data.title,
    descricaoDaPagina: (data) => resumo(data.page.inputPath),
  },
};
