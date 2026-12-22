#!/usr/bin/env bash
set -uo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
MENU="$ROOT/scripts/dev_menu.py"
API_URL="${API_WAKE_URL:-https://docker-raichu.onrender.com}"
PIDS=()

cleanup() {
    local pid
    for pid in "${PIDS[@]}"; do
        kill "$pid" 2>/dev/null || true
    done
    for pid in "${PIDS[@]}"; do
        wait "$pid" 2>/dev/null || true
    done
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if ! command -v python3 >/dev/null 2>&1; then
    printf 'Erro: Python 3 não foi encontrado.\n' >&2
    exit 1
fi

if ! command -v npm >/dev/null 2>&1; then
    printf 'Erro: npm não foi encontrado. Instale Node.js/npm e tente novamente.\n' >&2
    exit 1
fi

if ! SELECTION="$(python3 "$MENU")"; then
    exit 1
fi

case "$SELECTION" in
    1)
        FRONTENDS=("frontend/kyogre_pdv_app")
        ;;
    2)
        FRONTENDS=("frontend/bix_rio_site")
        ;;
    3)
        FRONTENDS=("frontend/kyogre_pdv_app" "frontend/bix_rio_site")
        ;;
    *)
        printf 'Erro: opção inválida recebida do menu: %s\n' "$SELECTION" >&2
        exit 1
        ;;
esac

wake_remote_api() {
    if ! command -v curl >/dev/null 2>&1; then
        printf 'Aviso: curl não está instalado; não foi possível acordar a API remota.\n' >&2
        return 1
    fi

    printf 'Acordando a API remota: %s\n' "$API_URL"
    local started=$SECONDS
    local status
    while (( SECONDS - started < 180 )); do
        status="$(curl --silent --output /dev/null --write-out '%{http_code}' \
            --max-time 8 "$API_URL/" 2>/dev/null)" || status="000"

        if [[ "$status" =~ ^[0-9]{3}$ ]] && (( 10#$status > 0 && 10#$status < 500 )); then
            printf 'API respondeu com HTTP %s: %s\n' "$status" "$API_URL"
            return 0
        fi

        printf 'API ainda iniciando (HTTP %s); tentando novamente...\n' "$status"
        sleep 3
    done

    printf 'Aviso: a API não respondeu após 180 segundos: %s\n' "$API_URL" >&2
    return 1
}

ensure_frontend_dependencies() {
    local relative_path="$1"
    local project="$ROOT/$relative_path"

    if [[ ! -f "$project/package.json" ]]; then
        printf 'Erro: package.json não encontrado em %s\n' "$project" >&2
        return 1
    fi

    if [[ ! -d "$project/node_modules" ]]; then
        printf 'Instalando dependências em %s...\n' "$relative_path"
        if ! npm --prefix "$project" install; then
            printf 'Erro: npm install falhou em %s\n' "$relative_path" >&2
            return 1
        fi
    fi
}

start_frontend() {
    local relative_path="$1"
    local project="$ROOT/$relative_path"

    if ! ensure_frontend_dependencies "$relative_path"; then
        return 1
    fi
    printf 'Iniciando %s...\n' "$relative_path"
    npm --prefix "$project" run dev &
    PIDS+=("$!")
}

wake_remote_api || true

for frontend in "${FRONTENDS[@]}"; do
    if ! start_frontend "$frontend"; then
        exit 1
    fi
done

printf '\nServiços iniciados. A API remota do Kyogre é %s\n' "$API_URL"
printf 'Pressione Ctrl+C para encerrar os frontends.\n'

while true; do
    for index in "${!PIDS[@]}"; do
        pid="${PIDS[$index]}"
        if ! kill -0 "$pid" 2>/dev/null; then
            wait "$pid"
            status=$?
            printf 'Um servidor encerrou (código %s).\n' "$status" >&2
            exit "$status"
        fi
    done
    sleep 1
done
