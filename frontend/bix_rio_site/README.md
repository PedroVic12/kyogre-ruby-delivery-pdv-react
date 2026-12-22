# Bix Rio Site

**Versão atual do projeto:** `2.2.1` (definida em `package.json`).

Site da Bix Rio desenvolvido com React e Next.js App Router. O App Router
oferece páginas localizadas, rotas de API e metadados renderizados no servidor.

## Executar o site

O menu não precisa de API, banco remoto nem credenciais em `.env.local`. O
comando `scraper/cli.py publish` converte o Excel em `public/menu.json`, que o
frontend carrega diretamente como arquivo estático.

Para iniciar:

```bash
npm ci
npm run dev
```

O scraper também mantém a planilha publicada em SQLite local para histórico e análises.

python scraper/cli.py publish --file scraper/output/cardapio_bixrio.xlsx

---

## Deploy no Vercel e SEO

Quando o domínio estiver definido, configure também
`NEXT_PUBLIC_SITE_URL=https://bixrio.vercel.app`. Se essa variável não estiver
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

### Checklist para indexação e SEO local

SEO ajuda o Google a entender as páginas, mas não garante posição ou prazo de
indexação. Faça estes passos após publicar o domínio definitivo:

1. Configure `NEXT_PUBLIC_SITE_URL` com a URL HTTPS canônica. Confira se as
   páginas de produção não recebem `noindex`; os previews do Vercel são
   intencionalmente `noindex`.
2. Adicione e verifique o domínio no [Google Search Console][search-console].
   A verificação pode ser feita por DNS; se preferir a meta tag, defina
   `GOOGLE_SITE_VERIFICATION` no Vercel. O Next inclui esse valor no metadata
   do layout.
3. Envie `https://SEU_DOMINIO/sitemap.xml` em **Search Console → Sitemaps**.
   Use **Inspeção de URL** para testar `/pt`, `/pt/cardapio`, `/en` e `/en/menu`;
   solicite indexação somente depois de confirmar que a página está publicada,
   acessível e sem `noindex`. Acompanhe cobertura, consultas e Core Web Vitals.
4. Mantenha títulos e descrições exclusivos, úteis e escritos no idioma de cada
   rota. O Next já gera metadados localizados, canonical, `hreflang`, sitemap,
   robots, Open Graph e JSON-LD `Restaurant`; revise esses valores em
   `src/config/seo.js`, `src/config/routes.js` e
   `src/app/[locale]/layout.jsx` sempre que mudar o conteúdo ou domínio.
5. Confira nome, endereço, telefone, horário, cardápio e links sociais em
   `src/config/site.js` e no Google Business Profile. Os dados devem ser reais e
   consistentes. Use fotos próprias nítidas, tamanho adequado, texto alternativo
   descritivo e arquivos otimizados; não use imagens de outros restaurantes.
6. Valide o JSON-LD com o [Rich Results Test][rich-results] e confira a renderização
   com a inspeção de URL. Depois de alterações importantes, aguarde o novo
   rastreamento; resultados não são imediatos.

#### Google Business Profile e avaliações

O Google Business Profile e as avaliações são gerenciados no próprio Google;
Next.js não publica avaliações nem aumenta notas automaticamente. Para ligar os
botões e os QR Codes do site ao formulário correto:

1. Verifique o perfil oficial da Bix Rio e mantenha horário, endereço, categoria
   e telefone atualizados.
2. No perfil, escolha **Ler avaliações → Receber mais avaliações** e copie o
   link oficial de avaliação. Substitua `googleReviews` em
   `src/config/site.js` por esse link. O cabeçalho, rodapé, página de contato e
   QR de avaliações usam essa mesma configuração.
3. Compartilhe o link ou QR após uma experiência real de compra. Peça avaliações
   de forma neutra para todos os clientes; não ofereça descontos/brindes, não
   filtre os pedidos apenas para clientes satisfeitos e não compre ou publique
   avaliações falsas.
4. Responda com educação e sem expor dados privados. Use a página de avaliações
   do Business Profile para acompanhar e responder.

Não adicione `Review`/`AggregateRating` com a nota do próprio perfil esperando
estrelas nos resultados: o Google não exibe review snippets para avaliações
self-serving de `LocalBusiness`/`Organization`. Nunca invente avaliações ou
notas estruturadas.

Links oficiais: [SEO Starter Guide][seo-guide], [sitemaps][sitemaps],
[LocalBusiness structured data][local-business],
[política e boas práticas de avaliações][review-guidance] e
[criar link/QR de avaliação][review-link].

[search-console]: https://search.google.com/search-console
[seo-guide]: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
[sitemaps]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
[local-business]: https://developers.google.com/search/docs/appearance/structured-data/local-business
[rich-results]: https://search.google.com/test/rich-results
[review-guidance]: https://support.google.com/business/answer/3474122
[review-link]: https://support.google.com/business/answer/16816815

## Do scraper ao site: Excel e SQLite local

O Excel é a planilha editável. O comando de publicação gera o JSON estático
usado pelo frontend e mantém uma cópia `scraper/output/cardapio_bixrio.sqlite3`
para histórico e análise. Não faz chamadas HTTP, login ou importação em API.

### 1. Instalar dependências do scraper

Na pasta `frontend/bix_rio_site`:

```bash
python -m pip install -r scraper/requirements.txt
```

### 2. Gerar e revisar o Excel

```bash
python scraper/cli.py scrape
```

O arquivo padrão é `scraper/output/cardapio_bixrio.xlsx`. O scraper aceita a
URL curta ou completa do Bix Rio no iFood. Se já tiver salvo o HTML do
cardápio, também pode usar:

```bash
python scraper/cli.py scrape \
  --html scraper/code_ifood_menu_restaurant.html \
  --out scraper/output/cardapio_bixrio.xlsx
```

O parser lê nome, descrição, categoria, imagem e preço em reais. A planilha
pode ser revisada no Excel ou com pandas antes da publicação. Ela inclui
`id`, `nome`, `descricao`, `preco`, `categoria`, `unidade`, `tags`,
`destaque`, `disponivel`, `imagem`, `nome_en` e `descricao_en`.

### 3. Atualizar o cardápio do site

Na pasta `frontend/bix_rio_site`, rode:

```bash
python scraper/cli.py publish --file scraper/output/cardapio_bixrio.xlsx
```

O comando gera/atualiza `public/menu.json` para o frontend e salva:

* `cardapio_atual`: a versão mais recente da planilha;
* `cardapio_historico`: cada versão publicada, com data e hora;
* `public/menu.json`: arquivo servido pelo site, sem API de cardápio.

As tabelas SQLite ficam em `scraper/output/cardapio_bixrio.sqlite3`. Não há
token ou configuração `.env.local` para publicar o cardápio.

Exemplo de consulta analítica local:

```bash
python -c 'import sqlite3,pandas as pd; db=sqlite3.connect("scraper/output/cardapio_bixrio.sqlite3"); print(pd.read_sql_query("SELECT categoria, COUNT(*) AS itens, ROUND(AVG(preco), 2) AS preco_medio FROM cardapio_atual GROUP BY categoria", db).to_string(index=False))'
```

O frontend busca `/menu.json`. Para testar localmente, inicie ou reinicie
`npm run dev` depois de gerar o arquivo. Para atualizar o site publicado, faça
deploy do frontend incluindo `public/menu.json` atualizado. A planilha Excel e
a cópia SQLite permanecem disponíveis para revisão e análises futuras.

Testes:

```bash
npm test
(cd scraper && python -m unittest test_scraper_precos.py)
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

Configure no ambiente do Vercel, sem colocar os valores no Git:

```text
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:contato@seudominio.com
PUSH_ADMIN_TOKEN=...
```

O botão de sino pede consentimento e permite cancelar a inscrição. As
notificações programadas são definidas em
`../../backend/api/notifications/schedule.json`; configure
`PUSH_ADMIN_TOKEN` e, se necessário, `PUSH_API_URL` no ambiente Python. Rode
`../../backend/api/scripts/send_scheduled_notifications.py` a cada minuto via
cron/Agendador de Tarefas. O SQLite de estado evita reenvio no mesmo dia.
Notificações push exigem HTTPS em produção e os valores secretos permanecem
somente no servidor.

Para disparar notificações programadas no site publicado, defina
`PUSH_API_URL=https://bixrio.vercel.app/api/push/send` e o mesmo
`PUSH_ADMIN_TOKEN` configurado no Vercel no ambiente do agendador. O endpoint
de envio é protegido por Bearer token; a chave privada VAPID nunca é enviada ao
navegador.

## Ícones do restaurante

`public/bix_rio_icon.jpeg` é 225×225 e funciona para o logotipo pequeno do
cabeçalho e favicon. Não foi ampliado artificialmente: para uma identidade
mais nítida em telas de alta densidade e no ícone instalado da PWA, substitua-o
por um SVG vetorial ou PNG quadrado de pelo menos 512×512, idealmente com fundo
transparente e margem segura. O manifesto mantém também os ícones PWA de 192 e
512 pixels existentes.

`public/bix_rio_icon_ifood.ico` contém dados AVIF de 150×150, apesar da extensão
`.ico`; não o use como favicon `.ico` sem exportá-lo para o formato/extensão
corretos. O site não depende desse arquivo.

## Verificação

```bash
npm test
npm run build
```
