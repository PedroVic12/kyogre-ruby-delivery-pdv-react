#!/bin/bash
#!/usr/bin/env bash
set -uo pipefail

echo "Iniciando o Frontend (Vite Dev Server)..."
cd frontend/kyogre_pdv_app
npm install # Garante que as dependências do frontend estão instaladas
npm run dev & # Inicia o servidor de desenvolvimento do Vite em background


echo "Iniciando o Backend (FastAPI com Uvicorn)..."
cd ../../../Raichu-Server
pip install -r requirements.txt --break-system-packages

# Garante que as dependências do backend estão instaladas
cleanup() {
    local pid
    for pid in "${PIDS[@]}"; do
        kill "$pid" 2>/dev/null || true
    done
    for pid in "${PIDS[@]}"; do
        wait "$pid" 2>/dev/null || true
    done
}

clear
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

uvicorn main:app --reload --host 0.0.0.0 --port 9000 &

echo "Aguardando 5 segundos para os servidores iniciarem..."


sleep 3 # Espera um pouco para os servidores subirem
wake_remote_api() {
    if ! command -v curl >/dev/null 2>&1; then
        printf 'Aviso: curl não está instalado; não foi possível acordar a API remota.\n' >&2
        return 1
    fi

echo "Servidores iniciados!"
echo "Frontend rodando em: http://localhost:5173"
echo "Backend (API) rodando em: http://localhost:8000"
    printf 'Acordando a API remota: %s\n' "$API_URL"
    local started=$SECONDS
    local status
    while (( SECONDS - started < 180 )); do
        status="$(curl --silent --output /dev/null --write-out '%{http_code}' \
            --max-time 8 "$API_URL/" 2>/dev/null)" || status="000"

# Mantém o script rodando para os servidores continuarem ativos
tail -f /dev/null


