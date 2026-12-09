#!/usr/bin/env python3
"""Coleta o cardápio público do iFood e exporta uma planilha editável."""

import argparse
import re
import unicodedata
from pathlib import Path

import pandas as pd
import requests

RESTAURANT_URL = (
    "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/"
    "bix-rio---santa-clara-copacabana/6b962527-6e4d-49d0-8f69-0519aec47ae5"
)
MENU_ENDPOINT = "https://www.ifood.com.br/api/v1/restaurant/{restaurant_id}/menu"
HEADERS = {
    "Accept": "application/json, text/plain, */*",
    "User-Agent": "Mozilla/5.0 (compatible; BixRioMenuUpdater/1.0)",
    "Referer": RESTAURANT_URL,
}
COLUMNS = [
    "id",
    "nome",
    "descricao",
    "preco",
    "categoria",
    "unidade",
    "tags",
    "destaque",
    "disponivel",
    "imagem",
    "nome_en",
    "descricao_en",
]
DEFAULT_OUTPUT = Path(__file__).resolve().parent / "output" / "cardapio_bixrio.xlsx"


def restaurant_id_from_url(url):
    match = re.search(
        r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
        url,
        re.I,
    )
    if not match:
        raise ValueError("A URL informada não contém o ID do restaurante iFood.")
    return match.group(1)


def parse_price(value):
    if value is None:
        return None
    try:
        price = float(str(value).replace(",", "."))
    except (TypeError, ValueError):
        return None
    if price > 500:
        price /= 100
    return round(price, 2) if 0 < price <= 500 else None


def slug(value):
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-") or "item"


def extract_items(payload):
    if not isinstance(payload, dict):
        raise ValueError("Formato de cardápio inesperado: resposta não é um objeto JSON.")
    nested_data = payload.get("data")
    if not isinstance(nested_data, dict):
        nested_data = {}
    categories = payload.get("categories") or nested_data.get("categories") or []
    if not isinstance(categories, list):
        raise ValueError("Formato de cardápio inesperado: categorias ausentes.")

    items = []
    used_ids = set()
    for category in categories:
        if not isinstance(category, dict):
            continue
        category_name = category.get("name") or "Outros"
        category_items = category.get("items") or []
        if not isinstance(category_items, list):
            continue
        for source_item in category_items:
            if not isinstance(source_item, dict) or not source_item.get("available", True):
                continue
            name = (source_item.get("name") or "").strip()
            price = parse_price(source_item.get("price"))
            if not name or price is None:
                continue

            base_id = f"{slug(category_name)}-{slug(name)}"
            item_id = base_id
            suffix = 2
            while item_id in used_ids:
                item_id = f"{base_id}-{suffix}"
                suffix += 1
            used_ids.add(item_id)

            image = source_item.get("image")
            items.append(
                {
                    "id": item_id,
                    "nome": name,
                    "descricao": source_item.get("description") or "",
                    "preco": price,
                    "categoria": category_name,
                    "unidade": "",
                    "tags": [],
                    "destaque": False,
                    "disponivel": True,
                    "imagem": image.get("url", "") if isinstance(image, dict) else "",
                    "nome_en": "",
                    "descricao_en": "",
                }
            )
    return items


def fetch_menu(url, session=requests):
    restaurant_id = restaurant_id_from_url(url)
    response = session.get(
        MENU_ENDPOINT.format(restaurant_id=restaurant_id),
        headers=HEADERS,
        timeout=20,
    )
    response.raise_for_status()
    items = extract_items(response.json())
    if not items:
        raise ValueError("O iFood não retornou itens disponíveis com preço.")
    return items


def save_menu_excel(items, destination):
    if not items:
        raise ValueError("A planilha não foi criada porque nenhum item foi encontrado.")
    destination = Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    frame = pd.DataFrame(items).reindex(columns=COLUMNS)
    frame["tags"] = frame["tags"].apply(
        lambda value: ", ".join(value) if isinstance(value, list) else value
    )
    with pd.ExcelWriter(destination, engine="openpyxl") as writer:
        frame.to_excel(writer, sheet_name="Cardapio", index=False)
        worksheet = writer.sheets["Cardapio"]
        worksheet.freeze_panes = "A2"
        worksheet.auto_filter.ref = worksheet.dimensions
        for column_cells in worksheet.columns:
            width = max(len(str(cell.value or "")) for cell in column_cells)
            worksheet.column_dimensions[column_cells[0].column_letter].width = min(width + 2, 60)
    return destination


def main():
    parser = argparse.ArgumentParser(description="Gera um Excel editável do cardápio da Bix Rio.")
    parser.add_argument("--url", default=RESTAURANT_URL, help="URL pública do restaurante no iFood")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUTPUT, help="Arquivo .xlsx de destino")
    args = parser.parse_args()

    try:
        items = fetch_menu(args.url)
        output = save_menu_excel(items, args.out)
    except (requests.RequestException, ValueError) as error:
        parser.exit(1, f"Erro ao gerar o Excel do cardápio: {error}\n")

    print(f"Exportados {len(items)} itens para {output}")


if __name__ == "__main__":
    main()
