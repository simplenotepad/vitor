const POR_PAGINA = 5;

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// Normaliza as tags: minúsculas, sem espaços sobrando, sem repetição.
function normalizarTags(tags) {
  if (!tags) return [];
  const lista = Array.isArray(tags) ? tags : String(tags).split(",");
  return [...new Set(lista.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
}

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/imagens");
  eleventyConfig.addPassthroughCopy("src/estilo.css");
  eleventyConfig.addPassthroughCopy("src/marca");
  eleventyConfig.addPassthroughCopy("src/js");

  // "28 nov 2026" (a data salva pelo painel é lida em UTC)
  eleventyConfig.addFilter("dataCurta", (d) => {
    const data = new Date(d);
    return `${String(data.getUTCDate()).padStart(2, "0")} ${MESES[data.getUTCMonth()]} ${data.getUTCFullYear()}`;
  });
  eleventyConfig.addFilter("dataISO", (d) => new Date(d).toISOString().slice(0, 10));

  // Aspas curvas (“ ”) e travessões (— a partir de ---) automáticos nos textos.
  // Quebra de linha simples vira quebra de linha (como no Google Docs).
  eleventyConfig.amendLibrary("md", (md) => md.set({ typographer: true, quotes: "“”‘’", breaks: true }));

  // Formatação colada do Google Docs nos textos:
  // - bloco em que todas as linhas começam com tab (ou 2+ espaços) vira poema/citação recuada;
  // - parágrafo entre parênteses logo depois desse bloco vira a fonte, alinhada à direita.
  eleventyConfig.addPreprocessor("versos", "md", (data, content) => {
    if (!data.page?.inputPath?.includes("/textos/")) return;
    let anteriorEraVerso = false;
    return content
      .split(/\n[ \t]*\n/)
      .map((bloco) => {
        const linhas = bloco.split("\n").filter((l) => l.trim());
        if (linhas.length && linhas.every((l) => /^(\t| {2,})/.test(l))) {
          anteriorEraVerso = true;
          const texto = linhas.map((l) => l.replace(/^[\t ]+/, "").replace(/[ \t]+$/, "")).join("\n");
          return `<div class="verso">\n\n${texto}\n\n</div>`;
        }
        const limpo = bloco.trim();
        if (anteriorEraVerso && /^\([\s\S]*\)$/.test(limpo)) {
          anteriorEraVerso = false;
          return `<div class="fonte">\n\n${limpo}\n\n</div>`;
        }
        if (limpo) anteriorEraVerso = false;
        return bloco;
      })
      .join("\n\n");
  });
  eleventyConfig.addFilter("tagsDoTexto", normalizarTags);
  // Um ou mais códigos separados por vírgula ou espaço
  eleventyConfig.addFilter("codigos", (v) => String(v || "").split(/[\s,]+/).filter(Boolean));
  // Para o feed RSS (usado pela newsletter)
  eleventyConfig.addFilter("head", (lista, n) => (Array.isArray(lista) ? lista.slice(0, n) : lista));
  eleventyConfig.addFilter("dataRss", (d) => new Date(d).toUTCString());
  eleventyConfig.addFilter("enderecosAbsolutos", (html, base) =>
    base ? String(html).replace(/(href|src)="\/(?!\/)/g, `$1="${base}/`) : html
  );

  // Textos em diálogo. A ligação é registrada só no texto novo (campo "dialogos", com os
  // nomes de arquivo dos textos antigos); o site mostra a linha nos dois textos.
  const nomesDeDialogo = (post) => {
    const v = post?.data?.dialogos;
    const lista = Array.isArray(v) ? v : v ? [v] : [];
    return lista.map((s) => String(s).trim()).filter(Boolean);
  };
  // Com quem este texto dialoga (aparece abaixo do título).
  eleventyConfig.addFilter("dialogaCom", (post, textos = []) => {
    const proprio = post?.page?.fileSlug;
    return nomesDeDialogo(post)
      .filter((nome) => nome !== proprio)
      .map((nome) => textos.find((t) => t.page.fileSlug === nome))
      .filter(Boolean);
  });
  // Quem dialoga com este texto (aparece no fim), do mais antigo ao mais recente.
  eleventyConfig.addFilter("respondidoPor", (post, textos = []) => {
    const proprio = post?.page?.fileSlug;
    if (!proprio) return [];
    return textos
      .filter((t) => t.page.fileSlug !== proprio && nomesDeDialogo(t).includes(proprio))
      .sort((a, b) => a.date - b.date);
  });

  // Todos os textos, do mais recente para o mais antigo.
  eleventyConfig.addCollection("textos", (api) =>
    api
      .getFilteredByGlob("src/textos/*.md")
      .filter((t) => !t.data.rascunho)
      .sort((a, b) => b.date - a.date || a.data.title.localeCompare(b.data.title))
  );

  // Lista de tags, na ordem em que aparecem (dos textos mais recentes para os mais antigos).
  eleventyConfig.addCollection("listaDeTags", (api) => {
    const slugify = eleventyConfig.getFilter("slugify");
    const textos = api
      .getFilteredByGlob("src/textos/*.md")
      .filter((t) => !t.data.rascunho)
      .sort((a, b) => b.date - a.date);
    const nomes = [];
    textos.forEach((t) => normalizarTags(t.data.tags).forEach((n) => nomes.includes(n) || nomes.push(n)));
    return nomes.map((nome) => ({
      nome,
      slug: slugify(nome),
      total: textos.filter((t) => normalizarTags(t.data.tags).includes(nome)).length,
    }));
  });

  // Uma entrada por página de cada tag: /tag/contos/, /tag/contos/2/ ...
  eleventyConfig.addCollection("paginasDeTags", (api) => {
    const slugify = eleventyConfig.getFilter("slugify");
    const textos = api
      .getFilteredByGlob("src/textos/*.md")
      .filter((t) => !t.data.rascunho)
      .sort((a, b) => b.date - a.date || a.data.title.localeCompare(b.data.title));
    const nomes = [];
    textos.forEach((t) => normalizarTags(t.data.tags).forEach((n) => nomes.includes(n) || nomes.push(n)));
    const paginas = [];
    for (const nome of nomes) {
      const lista = textos.filter((t) => normalizarTags(t.data.tags).includes(nome));
      const total = Math.ceil(lista.length / POR_PAGINA);
      const slug = slugify(nome);
      for (let n = 1; n <= total; n++) {
        paginas.push({
          nome,
          slug,
          numero: n,
          totalPaginas: total,
          totalTextos: lista.length,
          itens: lista.slice((n - 1) * POR_PAGINA, n * POR_PAGINA),
          base: `/tag/${slug}/`,
        });
      }
    }
    return paginas;
  });

  eleventyConfig.addGlobalData("porPagina", POR_PAGINA);
  eleventyConfig.addGlobalData("ano", new Date().getFullYear());

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
