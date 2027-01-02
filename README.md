# Fractas

Site estático feito com [Eleventy](https://www.11ty.dev/), com painel de edição [Sveltia CMS](https://github.com/sveltia/sveltia-cms) e hospedagem na [Vercel](https://vercel.com).

- **Home:** textos completos, do mais recente para o mais antigo, 5 por página (`/`, `/pagina/2/`, …).
- **Tags:** cada uma tem sua página, como `/tag/contos/`, também paginada. A lista fica no rodapé, em "Categorias".
- **Cada texto** tem uma página permanente, como `/textos/minha-ideal/`. O endereço vem do título no momento em que o texto é criado e não muda depois, mesmo que o título mude.
- **Busca:** campo no topo; os resultados ficam em `/busca/`.
- **Buscadores:** `sitemap.xml` e `robots.txt` são gerados automaticamente.
- **Painel:** `/admin`

## Como publicar (dia a dia)

1. Abra `https://SEU-SITE/admin` e clique no botão de entrar com o GitHub (**Sign In with GitHub**). A interface do painel pode aparecer em inglês.
2. Em **Textos**, clique em **New** (novo). Preencha título, data, tags (separadas por vírgula) e o texto.
3. Clique em **Save** (salvar). Em menos de 1 minuto o site é atualizado.

- Para editar ou apagar, abra o texto no painel.
- Marque **Rascunho** para guardar um texto sem publicar.
- **Textos que conversam entre si:** no texto novo, use o campo **Em diálogo com** e escolha o(s) texto(s) anterior(es). O site mostra "Em diálogo com…" abaixo do título do texto novo e no fim do texto antigo, sem precisar editar o antigo.
- O nome no topo do site muda em **Configurações → Dados do site**.
- As tags são normalizadas: `Contos` e `contos` são a mesma tag. Os acentos saem só do endereço (`crônicas` → `/tag/cronicas/`).

**Poemas e citações recuadas:** comece cada linha com um tab (como no Google Docs) e separe o bloco com uma linha em branco. Cada linha fica numa linha própria, recuada. Se o parágrafo seguinte estiver entre parênteses, como "(Autor, Obra)", ele fica alinhado à direita, como fonte. Uma quebra de linha simples (sem linha em branco) também é respeitada.

No texto, você pode usar Markdown: `*itálico*`, `**negrito**`, `> citação` e `---` para um separador (`* * *`). Para quebrar o verso sem abrir novo parágrafo, termine a linha com dois espaços. O editor do painel também tem botões para tudo isso.

## Configuração inicial (uma vez só)

### 1. Vercel

1. Em [vercel.com/new](https://vercel.com/new), importe o repositório `vitor` do GitHub.
2. Não mude nada: o `vercel.json` já define o build. Clique em **Deploy**.
3. Anote o endereço do site (por exemplo, `vitor.vercel.app`).

### 2. Login do painel (OAuth App no GitHub)

1. No GitHub, vá em **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - **Application name:** Painel Escritos
   - **Homepage URL:** `https://vitor.vercel.app` (o seu endereço)
   - **Authorization callback URL:** `https://vitor.vercel.app/api/callback`
2. Clique em **Register application**. Copie o **Client ID** e clique em **Generate a new client secret** para copiar o segredo.
3. Na Vercel, abra o projeto e vá em **Settings → Environment Variables**. Crie:
   - `GITHUB_CLIENT_ID` = o Client ID
   - `GITHUB_CLIENT_SECRET` = o segredo
4. Em **Deployments**, abra o menu (⋯) do último deploy e clique em **Redeploy**.

Pronto: `/admin` já funciona.

Se o repositório for de outra conta ou tiver outro nome, ajuste `repositorio` em `src/_data/site.json`. Na Vercel isso já é detectado sozinho.

### 3. Google Search Console (para aparecer no Google)

1. Abra [search.google.com/search-console](https://search.google.com/search-console) e clique em **Adicionar propriedade**.
2. Escolha **Prefixo do URL** e digite o endereço completo do site (ex.: `https://vitor-escritos.vercel.app`).
3. Em **Outros métodos de verificação**, escolha **Tag HTML**. O Google mostra algo como
   `<meta name="google-site-verification" content="AbC123..." />`. Copie **só o código** de dentro do `content="..."`.
4. No painel do site (`/admin`), vá em **Configurações → Dados do site**, cole o código em
   **Código de verificação do Google Search Console** e clique em **Save**.
5. Espere 1 minuto (o site atualiza) e clique em **Verificar** no Search Console.
6. No menu do Search Console, vá em **Sitemaps**, digite `sitemap.xml` e clique em **Enviar**.

O Google costuma levar de alguns dias a algumas semanas para começar a mostrar o site nos resultados.
Se trocar de domínio, crie uma nova propriedade com o novo endereço e repita esses passos.

### 4. Newsletter (MailerLite)

1. Crie uma conta gratuita em [mailerlite.com](https://www.mailerlite.com). O MailerLite pede um e-mail de remetente no seu próprio domínio (ex.: `contato@fractas.com.br`); faça isso depois de registrar o domínio.
2. Em **Forms → Embedded forms**, crie um formulário só com o campo de e-mail e ative a **confirmação por e-mail (double opt-in)**.
3. Abra o código do formulário (**HTML**) e procure um endereço como
   `https://assets.mailerlite.com/jsonp/1234567/forms/987654321/subscribe`.
   O primeiro número é o **ID da conta**; o segundo é o **ID do formulário**.
4. No painel do site, vá em **Configurações → Dados do site** e preencha os dois campos de newsletter. O formulário aparece no rodapé.
5. A newsletter é para cartas ocasionais (a frase acima do campo pode ser mudada no painel): quando quiser escrever, crie uma campanha no MailerLite. Se um dia quiser enviar cada texto novo automaticamente, os planos pagos têm **RSS campaign**, usando o endereço `https://www.fractas.com.br/feed.xml`.

### Domínio próprio (opcional, depois)

1. Na Vercel, vá em **Settings → Domains** e adicione o domínio.
2. No OAuth App do GitHub, troque a Homepage URL e a callback URL para o novo domínio.
3. Faça um **Redeploy**. O painel passa a usar o novo endereço automaticamente.

## Estrutura

```
src/textos/        os textos (um arquivo .md cada; o nome do arquivo não aparece no site)
src/_data/site.json  nome e descrição do site
src/_includes/     layout e partes da página
src/estilo.css     visual (cores, fontes, espaçamentos)
src/admin/         painel (Sveltia CMS) e sua configuração
api/               login do painel com o GitHub (funções da Vercel)
src/busca.njk      página de resultados da busca (índice gerado pelo Pagefind no build)
src/sitemap.njk    sitemap.xml para buscadores
src/robots.njk     robots.txt
```

## Rodar no computador (opcional)

```bash
npm install
npm start
```

O site abre em http://localhost:8080. O painel só faz login no site publicado.
