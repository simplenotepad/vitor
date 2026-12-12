export default {
  layout: "texto.njk",
  permalink: (data) => (data.rascunho ? false : `/textos/${data.page.fileSlug}/`),
};
