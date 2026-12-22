#!/usr/bin/env python3
"""Coleta o cardápio público do iFood e exporta uma planilha editável."""

import argparse
import re
import unicodedata
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

import pandas as pd
import requests


BIG_BI_URL = "https://www.bigbi.com.br/pt/cardapio"
RESTAURANT_ID = "6b962527-6e4d-49d0-8f69-0519aec47ae5"
RESTAURANT_SLUG = "bix-rio---santa-clara-copacabana"
RESTAURANT_URL = (
    "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/"
    f"{RESTAURANT_SLUG}/{RESTAURANT_ID}"
)
MENU_ENDPOINT = RESTAURANT_URL
DEFAULT_HTML = Path(__file__).resolve().parent / "code_ifood_menu_restaurant.html"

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
    parsed_url = urlsplit(str(url))
    if parsed_url.scheme not in {"http", "https"} or parsed_url.hostname not in {
        "ifood.com.br",
        "www.ifood.com.br",
    }:
        raise ValueError("Informe uma URL HTTP(S) do restaurante no iFood.")

    match = re.search(
        r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
        parsed_url.path,
        re.I,
    )
    if match:
        return match.group(1)

    if parsed_url.path.rstrip("/").endswith(f"/{RESTAURANT_SLUG}"):
        return RESTAURANT_ID

    raise ValueError(
        "A URL curta não identifica um restaurante conhecido. "
        "Use a URL completa do iFood com o UUID do restaurante."
    )


def parse_price(value):
    if value is None:
        return None

    text = str(value).strip()
    match = re.search(r"\d[\d.]*,\d{1,2}|\d+(?:\.\d{1,2})?", text)
    if not match:
        return None

    try:
        normalized = match.group(0)
        if "," in normalized:
            normalized = normalized.replace(".", "").replace(",", ".")
        price = float(normalized)
    except (TypeError, ValueError):
        return None
    if price > 500 and "R$" not in text:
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


class _MenuHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.categories = []
        self.category_name = "Outros"
        self.item = None
        self.capture = None
        self.capture_tag = None
        self.capture_text = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        classes = attributes.get("class", "").split()

        if tag == "h2" and "restaurant-menu-group__title" in classes:
            self._start_capture("category", tag)
        elif tag == "li" and attributes.get("data-test-id") == "restaurant-menu-group-item":
            self.item = {
                "name": "",
                "description": "",
                "price": None,
                "image": {},
            }
        elif self.item is not None:
            if tag == "h3" and "dish-card__description" in classes:
                self._start_capture("name", tag)
            elif tag == "span" and "dish-card__details" in classes:
                self._start_capture("description", tag)
            elif tag == "span" and attributes.get("data-test-id") == "dish-card-price":
                self._start_capture("price", tag)
            elif tag == "img":
                self.item["image"] = {
                    "url": attributes.get("src", ""),
                    "alt": attributes.get("alt", ""),
                }

    def handle_endtag(self, tag):
        if tag == self.capture_tag:
            value = " ".join(" ".join(self.capture_text).split())
            if self.capture == "category":
                self.category_name = value or "Outros"
            elif self.item is not None and self.capture:
                self.item[self.capture] = value
            self.capture = None
            self.capture_tag = None
            self.capture_text = []
        elif tag == "li" and self.item is not None:
            if not self.categories or self.categories[-1]["name"] != self.category_name:
                self.categories.append({"name": self.category_name, "items": []})
            self.categories[-1]["items"].append(self.item)
            self.item = None

    def handle_data(self, data):
        if self.capture is not None:
            self.capture_text.append(data)

    def _start_capture(self, field, tag):
        self.capture = field
        self.capture_tag = tag
        self.capture_text = []


def extract_items_from_html(html):
    if not isinstance(html, str):
        raise ValueError("O conteúdo HTML do cardápio deve ser texto.")
    parser = _MenuHTMLParser()
    parser.feed(html)
    items = extract_items({"categories": parser.categories})
    if not items:
        raise ValueError("O HTML não contém itens disponíveis com nome e preço.")
    return items


def load_menu_html(filename=DEFAULT_HTML):
    return extract_items_from_html(Path(filename).read_text(encoding="utf-8"))


def validate_excel_destination(destination):
    destination = Path(destination)
    if destination.suffix.lower() != ".xlsx":
        raise ValueError("O arquivo de saída deve terminar em .xlsx; o cardápio não é salvo em JSON.")
    return destination


def fetch_menu(url, session=requests):
    restaurant_id = restaurant_id_from_url(url)
    if restaurant_id != RESTAURANT_ID:
        raise ValueError("A URL informada não corresponde ao restaurante Bix Rio configurado.")

    response = session.get(
        MENU_ENDPOINT,
        headers=HEADERS,
        timeout=20,
    )
    try:
        response.raise_for_status()
    except requests.HTTPError as error:
        if response.status_code == 403:
            raise ValueError(
                "O iFood negou o acesso automatizado (HTTP 403). "
                "O scraper não contorna esse bloqueio; use uma integração oficial "
                "ou uma planilha exportada pelo portal do parceiro."
            ) from error
        raise
    items = extract_items(response.json())
    if not items:
        raise ValueError("O iFood não retornou itens disponíveis com preço.")
    return items


def save_menu_excel(items, destination):
    if not items:
        raise ValueError("A planilha não foi criada porque nenhum item foi encontrado.")
    destination = validate_excel_destination(destination)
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
    parser.add_argument("--html", type=Path, help="Arquivo HTML do cardápio já extraído do iFood")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUTPUT, help="Arquivo .xlsx de destino")
    args = parser.parse_args()

    try:
        output = validate_excel_destination(args.out)
        items = load_menu_html(args.html) if args.html else fetch_menu(args.url)
        output = save_menu_excel(items, output)
    except (OSError, requests.RequestException, ValueError) as error:
        parser.exit(1, f"Erro ao gerar o Excel do cardápio: {error}\n")

    print(f"Exportados {len(items)} itens para {output}")


if __name__ == "__main__":
    main()
