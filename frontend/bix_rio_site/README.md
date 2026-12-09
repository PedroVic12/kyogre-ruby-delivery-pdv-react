# Bix Rio site

Site React/Vite da Bix Rio. O `src/App.jsx` monta as páginas; telas, componentes,
controladores, modelos, traduções e configuração ficam em módulos próprios.

## Executar e compilar

```bash
npm install
npm run dev
npm run build
```

## Atualizar o cardápio

O scraper usa o ID do restaurante na URL do iFood e grava os itens no formato
esperado pelo `MenuRepository`:

```bash
python -m pip install -r scraper/requirements.txt
python scraper/scraper_precos.py
```

O resultado é `public/menu.json`. Cada item recebe um ID estável, categoria,
descrição e preço em reais. Se o endpoint público do iFood mudar ou o cardápio
não puder ser obtido, o script falha sem substituir o JSON existente. Confira
os dados antes de publicar; nomes e descrições sem tradução permanecem em
português no modo inglês.

Testes locais do formato:

```bash
cd scraper
python -m unittest test_scraper_precos.py
```

As ofertas do carrossel são mantidas separadamente em `src/data/promotions.json`.
Edite esse arquivo para alterar o texto e os produtos destacados; não há
descontos inventados pelo scraper.

## Idioma e QR codes

O botão `EN/PT` alterna a interface e persiste a escolha no navegador. Os
produtos e categorias usam `nome_en`, `descricao_en` e traduções de categoria
quando disponíveis; sem esses campos, o texto original é mantido.

O botão de QR no cabeçalho abre códigos dinâmicos para o site, WhatsApp, iFood,
Instagram e avaliações. As imagens podem ser baixadas como PNG; **Imprimir /
salvar PDF** abre a impressão do navegador. O gerador do modal roda no navegador
e não executa o `CLI.py` local, que continua útil para gerar lotes de imagens
via terminal.

## Instalação como PWA

O manifesto e service worker estão em `public/manifest.webmanifest` e
`public/sw.js`. Em produção, publique o site em HTTPS; o Chrome permite testar
em `localhost`. No celular, abra o site no Chrome e escolha **Instalar app** ou
**Adicionar à tela inicial** no menu do navegador.

## Web push e agendamento Python

O serviço de notificações é um processo Node separado para não substituir a API
Python atual:

```bash
cd ../../backend/api
npm install
npx web-push generate-vapid-keys
```

Configure no ambiente do Node as chaves geradas e um token administrativo
forte, sem gravá-los no Git:

```text
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:contato@seudominio.com
PUSH_ADMIN_TOKEN=...
PUSH_ALLOWED_ORIGIN=https://seudominio.com
PORT=8001
```

Inicie com `npm run start:push`. Para desenvolvimento, o Vite encaminha
`/api/push` para `localhost:8001`. Em produção, encaminhe essa rota ao serviço
Node ou defina `VITE_PUSH_API_BASE_URL` antes do build para apontar à API HTTPS.
Configure HTTPS e CORS para o domínio real antes de habilitar push; não exponha
`PUSH_ADMIN_TOKEN` no frontend.

O botão de sino pede permissão explicitamente e permite cancelar a inscrição.
O Node guarda inscrições em `backend/api/data/`, diretório ignorado pelo Git.

Edite `backend/api/notifications/schedule.json` para agendar mensagens:

```json
{
  "timezone": "America/Sao_Paulo",
  "notifications": [
    {
      "id": "oferta-almoco",
      "time": "11:30",
      "title": "Novidade na Bix Rio",
      "body": "Confira as ofertas de hoje.",
      "url": "/",
      "enabled": true
    }
  ]
}
```

Configure `PUSH_ADMIN_TOKEN` e, se necessário, `PUSH_API_URL` no ambiente do
Python. Execute `backend/api/scripts/send_scheduled_notifications.py` a cada
minuto por cron/Agendador de Tarefas. O script usa SQLite local para impedir
envios duplicados no mesmo dia; o arquivo de estado também fica em
`backend/api/data/`.
