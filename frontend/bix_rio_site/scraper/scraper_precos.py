#!/usr/bin/env python3
"""
Scraper de cardápio + preços da loja Big Bi (bigbi.com.br) adaptado para a
arquitetura do projeto do usuário (site Bix Rio). Como os preços deles são
carregados dinamicamente via JavaScript, usamos MÚLTIPLAS ESTRATÉGIAS:

  1. Lê os scripts JSON embutidos na página (__NEXT_DATA__ / RSC flight chunks);
  2. Varre o HTML procurando padrões de preço “R$ 12,90” colados ao nome do item;
  3. Testa endpoints típicos de cardápio/API que podem existir no site;
  4. Consolida TUDO em um Hash Map por id (deduplicando) e salva como ARRAY
     ordenado em public/menu.json — exatamente o esquema consumido pela classe
     MenuRepository do App.jsx (array + hash map -> componentes React).

Uso:
    pip install requests beautifulsoup4 lxml
    python scraper_precos.py                    # usa URL padrão bigbi.com.br
    python scraper_precos.py --url https://… --out ../public/menu.json
    python scraper_precos.py -- verbose

Aviso legal: dados públicos exibidos no site; mantenha uso pessoal/comercial
ético, respeite os Termos de Uso e limites de acesso (não martele o servidor).
"""
import argparse
import json
import re
import sys
import time
from html import unescape
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://www.bigbi.com.br"
DEFAULT_URL = f"{BASE_URL}/pt/cardapio"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/124 Safari/537.36",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
}
TIMEOUT = 20


def buscar_json_embutido(html: str):
    """Estratégia 1: procura blocos <script> com JSON (Next.js/RSC) que tragam preços."""
    candidatos = []
    soup = BeautifulSoup(html, "lxml")
    for tag in soup.find_all("script"):
        txt = tag.string or ""
        if not txt.strip():
            continue
        # Bloco __NEXT_DATA__ tradicional
        if "__NEXT_DATA__" in txt or "self.__next_f" in txt:
            candidatos.append(txt)
        # Qualquer script que pareça conter objetos com preço
        elif re.search('"(preco|price|valor)"', txt):
            candidatos.append(txt)
    return candidatos


def extrair_precos_de_json(blocos):
    """Extrai pares (nome, preco) de qualquer fragmento JSON encontrado."""
    achados = []
    padroes_preco = r"\"(?:preco|price|valor)\"\s*:\s*(?:\"([0-9]+(?:[.,][0-9]{1,2})?)\"|(\d+(?:\.\d{1,2})?))"
    padroes_nome = r"\"(?:nome|name|title|titulo)\"\s*:\s*\"([^\"]{3,60})\""
    for bloco in blocos:
        precos = re.findall(padroes_preco, bloco)
        nomes = re.findall(padroes_nome, bloco)
        # Emparelha na ordem (heurística comum em páginas de cardápio)
        for i, (p1, p2) in enumerate(precos):
            valor_bruto = p1 or p2
            if not valor_bruto:
                continue
            valor = float(valor_bruto.replace(",", "."))
            nome = nomes[i].strip() if i < len(nomes) else ""
            if nome and 1 <= valor <= 500:
                achados.append({"nome": nome, "preco": round(valor, 2)})
    return achados


def extrair_precos_do_html(html: str):
    """Estratégia 2: procura itens marcados com nome perto de ‘R$ 00,00’."""
    soup = BeautifulSoup(html, "lxml")
    texto = unescape(soup.get_text(" ", strip=True))
    # Padrão: “…Nome do Item… R$ 34,90” ou “…R$ 34,90 … Nome”
    achados = []
    for m in re.finditer(r"([A-Za-zÀ-ÿ][^R$•·\n]{3,55}?)\s*[•·]?\s*(?:R\$\s*)?"
                         r"(R\$)?\s*([0-9]{1,3}(?:[, .]?[0-9]{3})*(?:,\d{1,2}|\.\d{1,2})?)\b", texto):
        nome = m.group(1).strip(" -–—:,·• ")
        valor_str = (m.group(3) or "").replace(" ", "")
        try:
            if "," in valor_str:
                valor = float(valor_str.replace(".", "").replace(",", "."))
            else:
                valor = float(valor_str)
        except ValueError:
            continue
        if 1 <= valor <= 500 and len(nome) >= 3 and not nome.lower().startswith(("a ", "o ", "com ", "por ")) \
           and "ml" not in nome.lower() and "kg" not in nome.lower():
            achados.append({"nome": unescape(nome), "preco": round(valor, 2)})
    return achados


def testar_endpoints(session):
    """Estratégia 3: testa caminhos comuns de API/JSON de cardápio."""
    alvos = [
        "/pt/api/menu", "/pt/cardapio.json", "/pt/menu.json",
        "/api/produtos", "/store-api/product", "/products",
    ]
    resultados = []
    for caminho in alvos:
        url = BASE_URL + caminho
        try:
            r = session.get(url, headers=HEADERS, timeout=TIMEOUT)
        except requests.RequestException:
            continue
        if r.ok and "json" in (r.headers.get("content-type") or ""):
            try:
                dados = r.json()
            except json.JSONDecodeError:
                continue
            itens = dados if isinstance(dados, list) else dados.get("items") or dados.get("data") or []
            for it in itens[:50]:
                if isinstance(it, dict):
                    nome = it.get("name") or it.get("title") or ""
                    preco = it.get("price") or it.get("preco") or 0
                    try:
                        preco_f = float(str(preco).replace(",", "."))
                    except (TypeError, ValueError):
                        preco_f = 0.0
                    if nome and 1 <= preco_f <= 500:
                        resultados.append({"nome": nome, "preco": round(preco_f, 2)})
        time.sleep(0.4)  # educação com o servidor alheio
    return resultados


def consolidar(lista_crua):
    """Hash map por nome normalizado → dedup + array final estável."""
    mapa = {}
    for item in lista_crua:
        chave = re.sub(r"[^a-z0-9]", "", item["nome"].lower())
        if not chave:
            continue
        atual = mapa.get(chave)
        if atual is None:
            mapa[chave] = item
        else:
            # Mantém a grafia da primeira ocorrência, adotando o menor preço visto.
            p_novo = item.get("preco")
            p_atual = atual.get("preco")
            if isinstance(p_novo, (int, float)) and isinstance(p_atual, (int, float)) and p_novo < p_atual:
                atual["preco"] = p_novo
    return list(mapa.values())


def salvar_itens(itens, destino: Path):
    """Gera o menu.json consumido pelo MenuRepository (array + metadados)."""
    payload = {
        "fonte": "scraped (BigBi) — consolidado pelo scraper_precos.py",
        "atualizado_em": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "itens": itens,
    }
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return destino


def main():
    ap = argparse.ArgumentParser(description="Scrapers de preços → public/menu.json")
    ap.add_argument("--url", default=DEFAULT_URL, help="URL do cardápio para raspar")
    ap.add_argument("--out", default=None, help="Destino do JSON (padrão: ../public/menu.json)")
    ap.add_argument("--verbose", action="store_true")
    args = ap.parse_args()

    sessao = requests.Session()
    print(f"→ Baixando {args.url}")
    r = sessao.get(args.url, headers=HEADERS, timeout=TIMEOUT)
    r.raise_for_status()
    html = r.text

    acumulados = []

    # Estratégia 1 – JSON embutido nos scripts
    blocos = buscar_json_embutido(html)
    if args.verbose:
        print(f"   [1] blocos JSON analisados: {len(blocos)}")
    achados1 = extrair_precos_de_json(blocos)
    print(f"[1] JSON embutido → {len(achados1)} pares nome/preço")
    acumulados += achados1

    # Estratégia 2 – regex sobre o HTML renderizado
    achados2 = extrair_precos_do_html(html)
    print(f"[2] Regex do HTML       → {len(achados2)} pares nome/preço")
    acumulados += achados2

    # Estratégia 3 – endpoints comuns de API
    achados3 = testar_endpoints(sessao)
    print(f"[3] Endpoints de API    → {len(achados3)} produtos")
    acumulados += achados3

    # Consolidação em hash map + validação de sanidade
    finais = consolidar(acumulados)
    if not finais:
        print("⚠️  Nenhum preço encontrado com as estratégias atuais.")
        print("   Dicas: rode com --verbose, confira se o termo aparece na página aberta")
        print("   no navegador, ou adapte os seletores de buscar_json_embutido/extrair_*")
        sys.exit(2)

    destino = Path(args.out) if args.out else Path(__file__).resolve().parent.parent / "public" / "menu.json"
    caminho_final = salvar_itens(finais, destino)
    print(f"✅ {len(finais)} itens salvos em {caminho_final}")
    print("   O App.jsx já carrega esse arquivo automaticamente (substitui os dados de exemplo).")


if __name__ == "__main__":
    main()
