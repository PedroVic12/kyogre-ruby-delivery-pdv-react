# Kyogre Ruby Delivery

Repositório com o sistema de PDV Kyogre, o site institucional Bix Rio e a API
FastAPI do PDV. Cada aplicação tem seu próprio diretório, dependências e
instruções de execução.

## Versões atuais

Versões declaradas atualmente nos projetos:

| Projeto | Versão | Tecnologia | Diretório |
| --- | --- | --- | --- |
| Kyogre PDV | `7.1.1` | React, TypeScript e Vite | [`frontend/kyogre_pdv_app`](frontend/kyogre_pdv_app) |
| Bix Rio Site | `1.0.0` | React e Next.js App Router | [`frontend/bix_rio_site`](frontend/bix_rio_site) |
| API do PDV | `1.1.3` | FastAPI e Uvicorn | [`backend/server`](backend/server) |

As versões dos aplicativos estão nos respectivos `package.json`; a versão da
API está nos metadados do FastAPI em `backend/server/main.py`.

## Executar o ambiente de desenvolvimento

Na raiz do repositório, execute:

```bash
./run_dev.sh
```

O menu Rich oferece:

1. Kyogre PDV (Vite);
2. Bix Rio Site (Next.js);
3. os dois frontends.

O launcher instala dependências npm somente se a pasta `node_modules` do projeto
selecionado ainda não existir. Também faz uma requisição para acordar a API
remota do Kyogre no Render. O endereço padrão é
`https://docker-raichu.onrender.com`; `API_WAKE_URL` pode substituir o endereço
usado nessa verificação:

```bash
API_WAKE_URL=https://sua-api.example.com ./run_dev.sh
```

Esse valor muda somente a URL verificada pelo launcher; não reconfigura as URLs
de API usadas pelo código dos frontends. O menu requer Python 3 e o pacote
Rich (instale com `python3 -m pip install rich`); o launcher também usa
Node.js/npm e `curl`.

Ao selecionar o Bix Rio (opções 2 ou 3), o launcher inicia o Next.js. O menu é
lido diretamente do arquivo estático `frontend/bix_rio_site/public/menu.json`;
não depende da API FastAPI nem de credenciais de banco. Consulte o
[README do Bix Rio](frontend/bix_rio_site/README.md) para gerar esse arquivo a
partir do Excel e arquivar os dados em SQLite.

## Executar um projeto separadamente

### Kyogre PDV

```bash
cd frontend/kyogre_pdv_app
npm ci
npm run dev
```

O Vite usa a porta `5173`. Para validar o build:

```bash
npm run build
```

### Bix Rio Site

```bash
cd frontend/bix_rio_site
npm ci
npm run dev
```

O Next.js usa a porta `3000` e busca o cardápio em `public/menu.json`, sem
exigir `.env.local` ou API. O arquivo `.env.example` contém configurações
opcionais usadas pelas notificações push; elas não são necessárias para exibir
o cardápio.

Detalhes de rotas, SEO, scraper, notificações e deploy estão no
[README do Bix Rio Site](frontend/bix_rio_site/README.md).

## API do Kyogre

A aplicação publicada usa uma API remota no Render, que pode levar algum tempo
para responder após ficar inativa. O `run_dev.sh` tenta acordá-la antes de
iniciar os frontends. Essa API remota não é o mesmo que executar o backend
localmente.

Para iniciar a API local:

```bash
cd backend/server
python3 -m pip install -r requirements.txt
python3 -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

A API local responde em `http://localhost:8000`; a documentação interativa fica
em `http://localhost:8000/docs`. O backend define a porta padrão como `8000`,
não `9000`. Iniciar a API local não redireciona automaticamente as chamadas do
frontend para ela: configure também as URLs da API no frontend e a origem CORS
se quiser desenvolver sem usar o serviço publicado.

## Testes

O Bix Rio Site possui testes Node.js e build de produção:

```bash
cd frontend/bix_rio_site
npm test
npm run build
```

O Kyogre PDV não declara um script `test` no `package.json`; valide suas
alterações com:

```bash
cd frontend/kyogre_pdv_app
npm run build
```
