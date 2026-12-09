# Bix Rio site

Site da Bix Rio em Next.js App Router. O `src/App.jsx` mantém a interface e os
controladores existentes; o App Router oferece URLs localizadas e metadados
renderizados no servidor.

## Executar

Terminal 1 — Node API para menu/SQLite e notificações:

```bash
cd ../../backend/api
npm install
PORT=8001 npm run start:site
```

Terminal 2 — site:

```bash
npm install
npm run dev
```

Em desenvolvimento, o Next encaminha `/api/menu` e `/api/push` para
`localhost:8001`. A API antiga de pedidos e o backend Python não são
substituídos.

## Deploy no Vercel e SEO

Configure o diretório `frontend/bix_rio_site` como Root Directory no projeto
Vercel. Defina `SITE_API_ORIGIN` como a origem HTTPS pública da API Node
(obrigatória no Vercel; por exemplo, `https://api.seudominio.com`). O rewrite
do Next encaminha `/api/*` para essa origem sem expor tokens no navegador.

Quando o domínio estiver definido, configure também
`NEXT_PUBLIC_SITE_URL=https://seudominio.com`. Se essa variável não estiver
definida, em produção o site usa o domínio de produção fornecido pelo Vercel.
Esses valores alimentam URLs canonical, Open Graph, sitemap e os dados
estruturados do restaurante. O preview do Vercel é marcado como `noindex`.

O idioma padrão abre em `/pt`; as rotas em inglês são `/en`, `/en/menu`,
`/en/delivery` e `/en/contact`. As rotas em português são `/pt`,
`/pt/cardapio`, `/pt/delivery` e `/pt/contato`. O seletor de idioma mantém a
página atual e troca para a rota equivalente. `/robots.txt`, `/sitemap.xml` e a
imagem social 1200×630 são gerados pelo Next.
Atualize o endereço, telefone e perfis oficiais em `src/config/site.js` antes
da publicação.

## Fluxo do cardápio: iFood → Excel → revisão → SQLite

Instale as dependências Python uma vez:

```bash
python -m pip install -r scraper/requirements.txt
```

1. Raspe o cardápio para uma planilha editável:

   ```bash
   python scraper/cli.py scrape
   ```

   O scraper também aceita a URL curta do restaurante Bix Rio sem UUID e
   continua exportando apenas `.xlsx`. O iFood pode negar acessos automatizados
   com HTTP 403; nesse caso, o scraper informa que é necessário usar uma
   integração oficial ou uma planilha exportada pelo portal do parceiro, sem
   tentar contornar o bloqueio. Para executar o script diretamente:

   ```bash
   python scraper/scraper_precos.py \
     --url https://www.ifood.com.br/delivery/rio-de-janeiro-rj/bix-rio---santa-clara-copacabana/ \
     --out scraper/output/cardapio_bixrio.xlsx
   ```

   Não use `--out ../public/menu.json`: o destino deve ser uma planilha `.xlsx`,
   que depois é revisada e publicada pelo comando `python scraper/cli.py publish`.

2. Revise ou altere `scraper/output/cardapio_bixrio.xlsx` com Excel ou pandas.
   As colunas incluem `id`, `nome`, `descricao`, `preco`, `categoria`, `tags`,
   `destaque`, `disponivel`, `imagem`, `nome_en` e `descricao_en`.
3. Configure `MENU_IMPORT_TOKEN` no processo Node e o mesmo valor em
   `MENU_API_TOKEN` no terminal Python. Em seguida publique a planilha revisada:

   ```bash
   python scraper/cli.py publish
   ```

O comando `publish` valida IDs, campos e preços; converte a planilha em dados
para a API e o Node substitui o cardápio no SQLite numa transação. O tráfego da
API usa JSON como formato de transporte, mas **não gera nem usa um arquivo
JSON para armazenar o cardápio**. O banco persistido fica em
`backend/api/data/menu.sqlite3` (ou no caminho de `MENU_DB_PATH`).

O site busca `GET /api/menu`. Se a API ainda não tiver itens ou estiver
indisponível, usa o cardápio de demonstração e informa o fallback. O Excel
permanece como a cópia editável para a próxima revisão. O scraper não altera a
planilha anterior se a consulta ao iFood falhar.

Testes:

```bash
cd scraper
python -m unittest test_scraper_precos.py
```

## Promoções, idioma e QR codes

As ofertas do carrossel inicial ficam em `src/data/promotions.json` e são
mantidas manualmente pela equipe; o scraper não inventa descontos. O carrossel
avança automaticamente e também permite navegar pelas setas e indicadores.
Cada oferta pode informar `imagem` com uma foto HTTPS própria; quando omitida,
o site usa a imagem disponível do produto relacionado.
As rotas PT/EN são independentes e compartilháveis; o seletor de idioma mantém
a página atual ao trocar de idioma. O botão de lua/sol alterna entre os temas
claro e escuro, salvando a preferência no navegador. Produtos podem ter
`nome_en` e `descricao_en` na planilha; sem esses campos, o texto original é
mantido.

O botão de QR no cabeçalho abre códigos dinâmicos para site/cardápio, WhatsApp,
iFood, Instagram e avaliações. É possível baixar PNG ou imprimir/salvar todos
em PDF pelo navegador. A geração do modal ocorre no browser e não executa o
`CLI.py` local; esse CLI continua disponível para lotes de QR via terminal.

## PWA e notificações

O manifesto e service worker estão em `public/manifest.webmanifest` e
`public/sw.js`; os ícones PNG de 192 e 512 pixels atendem à instalação do Chrome.
Em produção, publique em HTTPS (Chrome permite testar em `localhost`). O
service worker mantém as rotas do app e a última resposta do menu disponíveis
offline.

Gere as chaves VAPID no diretório `../../backend/api`:

```bash
npx web-push generate-vapid-keys
```

Configure no ambiente do Node, sem colocar os valores no Git:

```text
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:contato@seudominio.com
PUSH_ADMIN_TOKEN=...
MENU_IMPORT_TOKEN=...
PUSH_ALLOWED_ORIGIN=https://seudominio.com
PORT=8001
```

Use `MENU_IMPORT_TOKEN` também como `MENU_API_TOKEN` no ambiente Python.
`MENU_API_URL` pode apontar para outro endereço; por padrão é
`http://localhost:8001/api/menu/import`.

O botão de sino pede consentimento e permite cancelar a inscrição. As
notificações programadas são definidas em
`../../backend/api/notifications/schedule.json`; configure
`PUSH_ADMIN_TOKEN` e, se necessário, `PUSH_API_URL` no ambiente Python. Rode
`../../backend/api/scripts/send_scheduled_notifications.py` a cada minuto via
cron/Agendador de Tarefas. O SQLite de estado evita reenvio no mesmo dia.
Notificações push exigem HTTPS em produção e os valores secretos permanecem
somente no servidor.

## Build

```bash
npm run build
```
