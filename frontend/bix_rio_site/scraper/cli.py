#!/usr/bin/env python3
"""Comandos simples para raspar o cardápio e publicar o Excel revisado."""

import argparse
import json
from pathlib import Path
import sqlite3
from datetime import datetime, timezone

import pandas as pd
import requests

from scraper_precos import (
    DEFAULT_OUTPUT,
    RESTAURANT_URL,
    fetch_menu,
    load_menu_html,
    save_menu_excel,
)

DEFAULT_SQLITE_OUTPUT = Path(__file__).resolve().parent / "output" / "cardapio_bixrio.sqlite3"
DEFAULT_SITE_MENU = Path(__file__).resolve().parents[1] / "public" / "menu.json"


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


def save_menu_sqlite(items, destination=DEFAULT_SQLITE_OUTPUT):
    if not items:
        raise ValueError("A cópia SQLite não foi criada porque nenhum item foi encontrado.")

    destination = Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    frame = pd.DataFrame(items)
    frame["tags"] = frame["tags"].apply(
        lambda value: json.dumps(value, ensure_ascii=False)
    )
    frame["destaque"] = frame["destaque"].astype(int)
    frame["disponivel"] = frame["disponivel"].astype(int)
    frame["importado_em"] = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(destination) as connection:
        frame.to_sql("cardapio_atual", connection, if_exists="replace", index=False)
        frame.to_sql("cardapio_historico", connection, if_exists="append", index=False)
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_cardapio_historico_importado_em "
            "ON cardapio_historico(importado_em)"
        )
    return destination


def save_menu_json(items, destination=DEFAULT_SITE_MENU):
    if not items:
        raise ValueError("O arquivo do site não foi criado porque nenhum item foi encontrado.")

    destination = Path(destination)
    if destination.suffix.lower() != ".json":
        raise ValueError("O arquivo de saída do site deve terminar em .json.")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(
        json.dumps({"itens": items}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return destination


def publish_excel(
    filename,
    sqlite_filename=DEFAULT_SQLITE_OUTPUT,
    site_menu_filename=DEFAULT_SITE_MENU,
):
    items = read_menu_excel(filename)
    sqlite_file = save_menu_sqlite(items, sqlite_filename)
    site_menu_file = save_menu_json(items, site_menu_filename)
    return {
        "imported": len(items),
        "sqlite_backup": str(sqlite_file),
        "site_menu": str(site_menu_file),
    }


def main():
    parser = argparse.ArgumentParser(
        description="Cardápio Bix Rio: raspe, arquive em SQLite e atualize o site."
    )
    commands = parser.add_subparsers(dest="command", required=True)
    scrape = commands.add_parser("scrape", help="Raspar o iFood e gerar um Excel editável")
    scrape.add_argument("--url", default=RESTAURANT_URL, help="URL pública do restaurante")
    scrape.add_argument("--html", type=Path, help="Arquivo HTML do cardápio já extraído do iFood")
    scrape.add_argument("--out", type=Path, default=DEFAULT_OUTPUT, help="Destino do arquivo .xlsx")
    publish = commands.add_parser(
        "publish",
        help="Gerar o JSON do site e arquivar o Excel em SQLite",
    )
    publish.add_argument("--file", type=Path, default=DEFAULT_OUTPUT, help="Planilha .xlsx revisada")
    publish.add_argument(
        "--sqlite-out",
        type=Path,
        default=DEFAULT_SQLITE_OUTPUT,
        help="Arquivo SQLite local para consulta e histórico",
    )
    publish.add_argument(
        "--site-output",
        type=Path,
        default=DEFAULT_SITE_MENU,
        help="Arquivo JSON local consumido pelo frontend",
    )
    args = parser.parse_args()

    try:
        if args.command == "scrape":
            items = load_menu_html(args.html) if args.html else fetch_menu(args.url)
            output = save_menu_excel(items, args.out)
            print(f"Excel atualizado: {output}")
            print("Revise a planilha e execute: python scraper/cli.py publish")
            return

        result = publish_excel(args.file, args.sqlite_out, args.site_output)
    except (OSError, ValueError, requests.RequestException) as error:
        parser.exit(1, f"Erro: {error}\n")

    print(f"Cardápio atualizado para o site: {result['imported']} itens.")
    print(f"Arquivo lido pelo frontend: {result['site_menu']}")
    print(f"Cópia local de análise: {result['sqlite_backup']}")


if __name__ == "__main__":
    main()
