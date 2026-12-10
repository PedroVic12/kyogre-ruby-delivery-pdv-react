# Bix Rio site

Site da Bix Rio em Next.js App Router. O `src/App.jsx` mantém a interface e os
controladores existentes; o App Router oferece URLs localizadas e metadados
renderizados no servidor.

## Executar

Configure `.env.local` a partir de `.env.example`. Para desenvolver sem
compartilhar dados com produção, use um banco Turso separado ou um arquivo
SQLite local com `TURSO_DATABASE_URL=file:./data/menu.sqlite3`. Crie a pasta
`data/` antes de iniciar o Next se ela ainda não existir.

Inicie o site e as rotas de API integradas:

```bash
mkdir -p data
npm install
npm run dev
```

O Next serve `/api/menu` e `/api/push` no mesmo domínio do site. As rotas usam
Turso/libSQL, um banco hospedado compatível com SQLite. Não é necessário iniciar
o servidor Express antigo para o site; os outros endpoints de pedidos não são
substituídos por esta API.

## Deploy no Vercel e SEO

Configure o diretório `frontend/bix_rio_site` como Root Directory no projeto
Vercel. As rotas `/api/menu` e `/api/push` são funções Next.js no mesmo domínio;
não configure `SITE_API_ORIGIN` nem aponte o proxy do site para ele próprio.
Crie um banco no Turso e configure `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN` no
ambiente do Vercel. Configure também `MENU_IMPORT_TOKEN`,
`PUSH_ADMIN_TOKEN`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT`.
Use valores separados para Production, Preview e Development quando apropriado.
Os dados do cardápio e inscrições push ficam no banco Turso, não no filesystem
efêmero de uma função Vercel.

O build não precisa de credenciais do Turso para compilar; as chamadas da API
retornam erro explícito até que as variáveis de runtime estejam configuradas.
Copie `.env.example` para `.env.local` no desenvolvimento e não envie segredos
ao Git.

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

## Fluxo do cardápio: iFood → Excel → revisão → SQLite

Instale as dependências Python uma vez:

```bash
python -m pip install -r scraper/requirements.txt
```

1. Raspe o cardápio para uma planilha editável:

   ```bash
   python scraper/cli.py scrape
   ```

   O scraper aceita a URL curta do restaurante Bix Rio ou a URL completa com
   UUID e continua exportando apenas `.xlsx`. A constante `BIG_BI_URL` é uma
   referência visual e não é uma fonte de dados do scraper: o parser atual é
   específico para o iFood e não importa cardápios de outros restaurantes.
   O iFood pode negar acessos automatizados
   com HTTP 403; nesse caso, o scraper informa que é necessário usar uma
   integração oficial ou uma planilha exportada pelo portal do parceiro, sem
   tentar contornar o bloqueio. A URL da página do restaurante não é uma API
   JSON pública documentada; a resposta precisa ser autorizada e compatível com
   o formato esperado pelo parser. Para executar o script diretamente:

   ```bash
   python scraper/scraper_precos.py \
     --url https://www.ifood.com.br/delivery/rio-de-janeiro-rj/bix-rio---santa-clara-copacabana/6b962527-6e4d-49d0-8f69-0519aec47ae5 \
     --out scraper/output/cardapio_bixrio.xlsx
   ```

   Não use `--out ../public/menu.json`: o destino deve ser uma planilha `.xlsx`,
   que depois é revisada e publicada pelo comando `python scraper/cli.py publish`.

2. Revise ou altere `scraper/output/cardapio_bixrio.xlsx` com Excel ou pandas.
   As colunas incluem `id`, `nome`, `descricao`, `preco`, `categoria`, `tags`,
   `destaque`, `disponivel`, `imagem`, `nome_en` e `descricao_en`.
3. Configure `MENU_IMPORT_TOKEN` no Vercel e o mesmo valor como
   `MENU_API_TOKEN` no terminal Python. Em seguida publique a planilha revisada:

   ```bash
   python scraper/cli.py publish
   ```

O comando `publish` valida IDs, campos e preços; converte a planilha em dados
para a API e substitui o cardápio no Turso/libSQL numa operação transacional. O
tráfego da API usa JSON como formato de transporte, mas **não gera nem usa um
arquivo JSON para armazenar o cardápio**. Turso usa SQLite/libSQL hospedado; a
planilha Excel continua sendo a cópia editável para revisão.

O site busca `GET /api/menu`. Se a API ainda não tiver itens ou estiver
indisponível, usa o cardápio de demonstração e informa o fallback. O Excel
permanece como a cópia editável para a próxima revisão. O scraper não altera a
planilha anterior se a consulta ao iFood falhar.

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
MENU_IMPORT_TOKEN=...
```

Use `MENU_IMPORT_TOKEN` também como `MENU_API_TOKEN` no ambiente Python.
`MENU_API_URL` pode apontar para outro endereço; por padrão é
`http://localhost:3000/api/menu/import`. Para publicar no site online, use
`https://bixrio.vercel.app/api/menu/import`.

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

## Build

```bash
npm run build
```
