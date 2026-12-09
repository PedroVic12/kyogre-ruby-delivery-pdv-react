# Bix Rio — Site moderno (clone estrutural do BigBi) 
React + Tailwind · MVC num único arquivo · Scraper de preços no Python

Este projeto é o **site da Bix Rio** construído como um clone estrutural do site
do BigBi (`bigbi.com.br`), usando **React + Tailwind CSS**, abordagem
**mobile-first** e uma arquitetura **MVC** enxuta onde o **Modelo (classes
MenuRepository/MenuItem)**, o **Controlador (App)** e a **View (Row / Column /
Card / Button… estilo Flutter)** vivem no **mesmo arquivo** `src/App.jsx`.

Os preços são capturados pelo **scraper Python** (`scraper/scraper_precos.py`,
BeautifulSoup + regex, sem Selenium), salvos em `public/menu.json` e consumidos
pela classe **MenuRepository** (arrays + hash maps). Enquanto o scraper não roda,
o site funciona com dados de demonstração embutidos (`src/data/menu-exemplo.json`).

---

## 🚀 Rodando localmente

```bash
# 1. Dependências do frontend
npm install

# 2. Ambiente de desenvolvimento (Vite abre no navegador)
npm run dev

# 3. Build de produção (gera dist/)
npm run build
```

## 🕷️ Raspando os preços reais (Python → JSON → Repository)

```bash
pip install requests beautifulsoup4 lxml

cd scraper
python scraper_precos.py                # raspa bigbi.com.br/pt/cardapio
# python scraper_precos.py --url https://www.bigbi.com.br/pt/cardapio --out ../public/menu.json
```

O que o scraper faz (multiestratégia, porque os preços deles carregam via JS):

| Estratégia | Descrição |
|---|---|
| **1. JSON embutido** | Varre `<script>` procurando blocos `__NEXT_DATA__`/RSC com campos `preco/price/valor` |
| **2. Regex HTML** | Captura padrões “Nome do item … R$ 34,90” do texto renderizado |
| **3. Endpoints comuns** | Testa `/api/menu`, `/menu.json`, etc., se existirem |
| **Consolidação** | Deduplica num **hash map** por nome normalizado e salva como **array** em `public/menu.json` |

No app, o `MenuRepository` recebe esse array e monta `itensPorId` (HashMap) +
`lista` (array) + índice por categoria — usados pelos componentes React via
props. A origem dos dados aparece discretamente no topo do site (“dados de
demonstração” vs “dados raspados”).

> ⚠️ Use com ética: são dados públicos exibidos no site, mas respeite os Termos
> de Uso e limites do servidor. O scraper tem pausas educadas entre requisições.

## 🧩 Arquitetura (tudo em App.jsx, igual ao pedido)

```
┌─ CONFIG (linha única de customização: marca, telefone, Instagram, iFood…)
│
├─ MODEL ─────────────────────────────── Classes puras, testáveis:
│   • MenuItem          item {id,nome,descricao,preco,categoria,tags}
│   • MenuRepository    coleção: lista (array) + itensPorId (hash map)
│                       métodos: buscarPorId, pesquisar, porCategoria,
│                               categorias(), destaques()
│
├─ CONTROLLER ────────────────────────── Estado + ações:
│   • cart { id → qtd } (hash map de quantidade)
│   • adicionarItem / removerItem / finalizarNoWhatsapp (gera mensagem do
│     pedido completo e abre wa.me)
│   • rota (inicio|cardapio|delivery|contato)
│
└─ VIEW ───────────────────────────────── Primitivas inspiradas no Flutter:
    Row · Column · Center · Padding · Card · Button · Chip · Stars
    Scaffold · AppBar · BottomNav · FabStack
    HeroCarousel · ProdutoCard · CartBar · CartSheet · ChatBot
    Páginas: HomePage · MenuPage · DeliveryPage · ContatoPage
```

### 💬 Chatbot integrado
Assistente virtual baseado em regras (**alimentado pelo próprio Repositório**):
responde sobre preços pesquisando o item na hora, horário, endereço, delivery e
pagamento; sugere perguntas; tem atalho para **ligar agora** e levar o cliente à
conversa de WhatsApp. Os balões flutuantes (FAB) fixos dão acesso direto a
**Ligar** e **WhatsApp**.

### 🎨 Customizando (é só procurar no topo de App.jsx / index.html)
- `CONFIG.marca`, `telefoneLink`, `telefoneDisplay`, `whatsappNumero`,
  `instagram`, `googleReviews`, `ifood`, `endereco`
- Paleta completa em `tailwind.config.js` (cores `brand.*`)
- Textos das hero cards: dentro do componente `HeroCarousel`
- SEO básico já pronto: `title`, meta description e JSON-LD `Restaurant` no `index.html`

## 📁 Estrutura

```
bix_rio_site/
├── index.html                 ← shell + SEO/JSON-LD
├── package.json / vite.config.js / tailwind.config.js / postcss.config.js
├── public/
│   └── menu.json              ← gerado pelo scraper (não existe = dados demo)
├── src/
│   ├── main.jsx               ← bootstrap React
│   ├── index.css              ← diretivas Tailwind + animações leves
│   ├── data/menu-exemplo.json ← cardápio de demonstração (fallback)
│   └── App.jsx                ← TUDO aqui: Config, Model, Controller e View
└── scraper/
    └── scraper_precos.py      ← Python: raspa preços → public/menu.json
```

## ✅ Status de implementação

- [x] Projeto Vite + React + Tailwind configurado
- [x] MVC num único arquivo (`App.jsx`, ~37 KB): Modelo com arrays/hashmaps,
      controlador de estado e views compostas
- [x] Componentes primitivos estilo Flutter (`Row`, `Column`, `Scaffold`…)
- [x] Chatbot funcional alimentado pelo Repositório + botões flutuantes (call/WhatsApp)
- [x] Checkout via WhatsApp montando a mensagem real do carrinho
- [x] Scraper multiestratégia instalado e pronto para rodar na sua máquina
- [ ] Seu próximo passo: rodar `python scraper/scraper_precos.py` e conferir o resultado

Próximos incrementos possíveis: Pix/Stripe no checkout, painel admin de
produtos, PWA instalável, integração com Google Analytics/GTM.
