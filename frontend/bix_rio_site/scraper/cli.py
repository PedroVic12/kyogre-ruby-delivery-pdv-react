#!/usr/bin/env python3
"""Comandos simples para raspar o cardápio e publicar o Excel revisado."""

import argparse
import os
from pathlib import Path

import pandas as pd
import requests

from scraper_precos import DEFAULT_OUTPUT, RESTAURANT_URL, fetch_menu, save_menu_excel

DEFAULT_API_URL = "http://localhost:8001/api/menu/import"


def parse_bool(value, default=False):
    if pd.isna(value):
        return default
    if isinstance(value, bool):
        return value
    normalized = str(value).strip().lower()
    if normalized in {"true", "1", "1.0", "yes", "sim", "s"}:
        return True
    if normalized in {"false", "0", "0.0", "no", "não", "nao", "n"}:
        return False
    raise ValueError(f"Valor booleano inválido na planilha: {value}")


def read_menu_excel(filename):
    frame = pd.read_excel(filename, sheet_name="Cardapio")
    required = {"id", "nome", "preco", "categoria"}
    missing = required.difference(frame.columns)
    if missing:
        raise ValueError(f"Colunas obrigatórias ausentes: {', '.join(sorted(missing))}")
    if frame.empty:
        raise ValueError("A planilha não contém itens.")

    items = []
    seen_ids = set()
    for row_number, row in enumerate(frame.to_dict(orient="records"), start=2):
        item_id = "" if pd.isna(row["id"]) else str(row["id"]).strip()
        name = "" if pd.isna(row["nome"]) else str(row["nome"]).strip()
        category = "" if pd.isna(row["categoria"]) else str(row["categoria"]).strip()
        if not item_id or not name or not category:
            raise ValueError(f"ID, nome e categoria são obrigatórios (linha {row_number}).")
        if item_id in seen_ids:
            raise ValueError(f"ID duplicado na linha {row_number}: {item_id}")
        seen_ids.add(item_id)

        raw_price = row["preco"]
        try:
            price = None if pd.isna(raw_price) else round(float(raw_price), 2)
        except (TypeError, ValueError):
            raise ValueError(f"Preço inválido na linha {row_number}: {raw_price}") from None
        if price is not None and (price < 0 or price > 10000):
            raise ValueError(f"Preço fora do intervalo permitido na linha {row_number}.")

        raw_tags = row.get("tags", "")
        tags = [] if pd.isna(raw_tags) else [
            tag.strip() for tag in str(raw_tags).split(",") if tag.strip()
        ]
        item = {
            "id": item_id,
            "nome": name,
            "descricao": "" if pd.isna(row.get("descricao")) else str(row.get("descricao")).strip(),
            "preco": price,
            "categoria": category,
            "unidade": "" if pd.isna(row.get("unidade")) else str(row.get("unidade")).strip(),
            "tags": tags,
            "destaque": parse_bool(row.get("destaque", False)),
            "disponivel": parse_bool(row.get("disponivel", True), default=True),
            "imagem": "" if pd.isna(row.get("imagem")) else str(row.get("imagem")).strip(),
            "nome_en": "" if pd.isna(row.get("nome_en")) else str(row.get("nome_en")).strip(),
            "descricao_en": "" if pd.isna(row.get("descricao_en")) else str(row.get("descricao_en")).strip(),
        }
        items.append(item)
    return items


def publish_excel(filename, api_url, api_token):
    if not api_token:
        raise ValueError("Defina MENU_API_TOKEN antes de publicar.")
    items = read_menu_excel(filename)
    response = requests.post(
        api_url,
        json={"items": items},
        headers={"Authorization": f"Bearer {api_token}"},
        timeout=30,
    )
    response.raise_for_status()
    return response.json()


def main():
    parser = argparse.ArgumentParser(
        description="Cardápio Bix Rio: raspe para Excel, revise e publique no Node/SQLite."
    )
    commands = parser.add_subparsers(dest="command", required=True)
    scrape = commands.add_parser("scrape", help="Raspar o iFood e gerar um Excel editável")
    scrape.add_argument("--url", default=RESTAURANT_URL, help="URL pública do restaurante")
    scrape.add_argument("--out", type=Path, default=DEFAULT_OUTPUT, help="Destino do arquivo .xlsx")
    publish = commands.add_parser("publish", help="Enviar o Excel revisado para o Node/SQLite")
    publish.add_argument("--file", type=Path, default=DEFAULT_OUTPUT, help="Planilha .xlsx revisada")
    publish.add_argument(
        "--api-url",
        default=os.environ.get("MENU_API_URL", DEFAULT_API_URL),
        help="URL do endpoint de importação do Node",
    )
    args = parser.parse_args()

    try:
        if args.command == "scrape":
            output = save_menu_excel(fetch_menu(args.url), args.out)
            print(f"Excel atualizado: {output}")
            print("Revise a planilha e execute: python scraper/cli.py publish")
            return

        result = publish_excel(args.file, args.api_url, os.environ.get("MENU_API_TOKEN"))
    except (OSError, ValueError, requests.RequestException) as error:
        parser.exit(1, f"Erro: {error}\n")

    print(f"Cardápio publicado no SQLite: {result.get('imported', 0)} itens.")


if __name__ == "__main__":
    main()
