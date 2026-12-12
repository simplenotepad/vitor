# Escritos — site do Vitor

Site estático feito com [Eleventy](https://www.11ty.dev/), com painel de edição [Sveltia CMS](https://github.com/sveltia/sveltia-cms) e hospedagem na [Vercel](https://vercel.com).

- **Home:** textos completos, do mais recente para o mais antigo, 5 por página (`/`, `/pagina/2/`, …).
- **Tags:** cada uma tem sua página, como `/tag/contos/`, também paginada. A lista fica no rodapé, em "Categorias".
- **Cada texto** também tem um endereço próprio, como `/textos/o-relojoeiro/`, para compartilhar.
- **Painel:** `/admin`

## Como publicar (dia a dia)

1. Abra `https://SEU-SITE/admin` e clique no botão de entrar com o GitHub (**Sign In with GitHub**). A interface do painel pode aparecer em inglês.
2. Em **Textos**, clique em **New** (novo). Preencha título, data, tags (separadas por vírgula) e o texto.
3. Clique em **Save** (salvar). Em menos de 1 minuto o site é atualizado.

- Para editar ou apagar, abra o texto no painel.
- Marque **Rascunho** para guardar um texto sem publicar.
- O nome no topo do site muda em **Configurações → Dados do site**.
- As tags são normalizadas: `Contos` e `contos` são a mesma tag. Os acentos saem só do endereço (`crônicas` → `/tag/cronicas/`).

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

### Domínio próprio (opcional, depois)

1. Na Vercel, vá em **Settings → Domains** e adicione o domínio.
2. No OAuth App do GitHub, troque a Homepage URL e a callback URL para o novo domínio.
3. Faça um **Redeploy**. O painel passa a usar o novo endereço automaticamente.

## Estrutura

```
src/textos/        os textos (um arquivo .md cada)
src/_data/site.json  nome e descrição do site
src/_includes/     layout e partes da página
src/estilo.css     visual (cores, fontes, espaçamentos)
src/admin/         painel (Sveltia CMS) e sua configuração
api/               login do painel com o GitHub (funções da Vercel)
```

## Rodar no computador (opcional)

```bash
npm install
npm start
```

O site abre em http://localhost:8080. O painel só faz login no site publicado.
