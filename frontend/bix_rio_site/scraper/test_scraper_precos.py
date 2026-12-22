import json
import tempfile
import unittest
from pathlib import Path
import sqlite3
from unittest.mock import Mock, patch

import pandas as pd
import requests

from scraper_precos import (
    BIG_BI_URL,
    HEADERS,
    MENU_ENDPOINT,
    RESTAURANT_URL,
    extract_items,
    extract_items_from_html,
    fetch_menu,
    parse_price,
    restaurant_id_from_url,
    save_menu_excel,
)
from cli import read_menu_excel
from cli import publish_excel, save_menu_sqlite


class ScraperFormatTests(unittest.TestCase):
    def test_extracts_items_in_site_repository_format(self):
        items = extract_items(
            {
                "categories": [
                    {
                        "name": "Hambúrgueres",
                        "items": [
                            {"name": "X-Tudão", "price": 3490, "available": True},
                            {"name": "Indisponível", "price": 1000, "available": False},
                        ],
                    }
                ]
            }
        )

        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["id"], "hamburgueres-x-tudao")
        self.assertEqual(items[0]["preco"], 34.9)
        self.assertEqual(items[0]["categoria"], "Hambúrgueres")

    def test_price_parser_accepts_reais_or_centavos(self):
        self.assertEqual(parse_price("34,90"), 34.9)
        self.assertEqual(parse_price(3490), 34.9)
        self.assertEqual(parse_price("R$ 15,00"), 15)
        self.assertIsNone(parse_price("A partir de R$ 1.234,56"))
        self.assertIsNone(parse_price("indisponível"))

    def test_extracts_items_and_formatted_prices_from_ifood_html(self):
        html = """
        <div class="restaurant-menu-group">
          <h2 class="restaurant-menu-group__title">Café da manhã</h2>
          <ul>
            <li data-test-id="restaurant-menu-group-item">
              <h3 class="dish-card__description">Pão com ovo</h3>
              <span class="dish-card__details">Pão, ovo e queijo</span>
              <span data-test-id="dish-card-price">R$ 11,50</span>
              <img src="https://example.test/pao.jpg" alt="Pão com ovo">
            </li>
          </ul>
        </div>
        """

        items = extract_items_from_html(html)

        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["nome"], "Pão com ovo")
        self.assertEqual(items[0]["descricao"], "Pão, ovo e queijo")
        self.assertEqual(items[0]["preco"], 11.5)
        self.assertEqual(items[0]["categoria"], "Café da manhã")
        self.assertEqual(items[0]["imagem"], "https://example.test/pao.jpg")

    def test_restaurant_id_is_read_from_ifood_url(self):
        self.assertEqual(
            restaurant_id_from_url(
                "https://www.ifood.com.br/delivery/rio/bix/6b962527-6e4d-49d0-8f69-0519aec47ae5"
            ),
            "6b962527-6e4d-49d0-8f69-0519aec47ae5",
        )

    def test_bigbi_reference_is_not_a_supported_ifood_scraper_input(self):
        with self.assertRaisesRegex(ValueError, "iFood"):
            restaurant_id_from_url(BIG_BI_URL)

    def test_fetch_menu_uses_configured_full_ifood_url(self):
        response = Mock()
        response.raise_for_status.return_value = None
        response.json.return_value = {
            "categories": [
                {
                    "name": "Bebidas",
                    "items": [{"name": "Suco", "price": 1000, "available": True}],
                }
            ]
        }
        session = Mock()
        session.get.return_value = response

        items = fetch_menu(RESTAURANT_URL, session=session)

        session.get.assert_called_once_with(MENU_ENDPOINT, headers=HEADERS, timeout=20)
        self.assertEqual(items[0]["nome"], "Suco")
        self.assertEqual(MENU_ENDPOINT, RESTAURANT_URL)

    def test_fetch_menu_rejects_another_ifood_restaurant_before_request(self):
        session = Mock()
        other_url = (
            "https://www.ifood.com.br/delivery/rio/outro/"
            "0b962527-6e4d-49d0-8f69-0519aec47ae5"
        )

        with self.assertRaisesRegex(ValueError, "não corresponde"):
            fetch_menu(other_url, session=session)

        session.get.assert_not_called()

    def test_short_bix_rio_url_resolves_to_configured_restaurant(self):
        self.assertEqual(
            restaurant_id_from_url(
                "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/"
                "bix-rio---santa-clara-copacabana/"
            ),
            "6b962527-6e4d-49d0-8f69-0519aec47ae5",
        )

    def test_unknown_short_url_does_not_use_bix_rio_id(self):
        with self.assertRaisesRegex(ValueError, "URL curta"):
            restaurant_id_from_url(
                "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/another-restaurant/"
            )

    def test_ifood_forbidden_response_explains_authorized_alternatives(self):
        response = Mock(status_code=403)
        response.raise_for_status.side_effect = requests.HTTPError(
            "403 Client Error", response=response
        )
        session = Mock()
        session.get.return_value = response

        with self.assertRaisesRegex(ValueError, "HTTP 403.*integração oficial"):
            fetch_menu(
                "https://www.ifood.com.br/delivery/rio-de-janeiro-rj/"
                "bix-rio---santa-clara-copacabana/",
                session=session,
            )

        session.get.assert_called_once()

    def test_excel_export_rejects_json_filename(self):
        with tempfile.TemporaryDirectory() as directory:
            with self.assertRaisesRegex(ValueError, r"\.xlsx"):
                save_menu_excel([{"id": "test"}], Path(directory) / "menu.json")

    def test_excel_can_be_reviewed_and_read_for_publication(self):
        source_items = extract_items(
            {
                "categories": [
                    {
                        "name": "Bebidas",
                        "items": [
                            {"name": "Suco natural", "price": 1290, "available": True},
                        ],
                    }
                ]
            }
        )
        source_items[0]["tags"] = ["mais pedido"]
        source_items[0]["destaque"] = True

        with tempfile.TemporaryDirectory() as directory:
            workbook = save_menu_excel(source_items, Path(directory) / "menu.xlsx")
            editable_data = pd.read_excel(workbook, sheet_name="Cardapio")
            editable_data["descricao"] = editable_data["descricao"].astype("object")
            editable_data.loc[0, "descricao"] = "Descrição revisada"
            editable_data.to_excel(workbook, sheet_name="Cardapio", index=False)
            published_items = read_menu_excel(workbook)

        self.assertEqual(published_items[0]["preco"], 12.9)
        self.assertEqual(published_items[0]["descricao"], "Descrição revisada")
        self.assertEqual(published_items[0]["tags"], ["mais pedido"])
        self.assertTrue(published_items[0]["destaque"])

    def test_sqlite_export_replaces_current_menu_and_keeps_each_snapshot(self):
        source_items = [
            {
                "id": "bebidas-suco",
                "nome": "Suco natural",
                "descricao": "",
                "preco": 12.9,
                "categoria": "Bebidas",
                "unidade": "",
                "tags": ["natural"],
                "destaque": False,
                "disponivel": True,
                "imagem": "",
                "nome_en": "",
                "descricao_en": "",
            }
        ]

        with tempfile.TemporaryDirectory() as directory:
            database = Path(directory) / "cardapio.sqlite3"
            save_menu_sqlite(source_items, database)
            revised_items = [dict(source_items[0], preco=13.5)]
            save_menu_sqlite(revised_items, database)

            with sqlite3.connect(database) as connection:
                current = pd.read_sql_query("SELECT * FROM cardapio_atual", connection)
                history = pd.read_sql_query("SELECT * FROM cardapio_historico", connection)

        self.assertEqual(current.loc[0, "preco"], 13.5)
        self.assertEqual(current.loc[0, "tags"], '["natural"]')
        self.assertEqual(len(history), 2)

    def test_publish_creates_frontend_menu_json_and_sqlite_backup_without_api(self):
        source_items = [
            {
                "id": "bebidas-suco",
                "nome": "Suco natural",
                "descricao": "",
                "preco": 12.9,
                "categoria": "Bebidas",
                "unidade": "",
                "tags": ["natural"],
                "destaque": False,
                "disponivel": True,
                "imagem": "",
                "nome_en": "",
                "descricao_en": "",
            }
        ]

        with tempfile.TemporaryDirectory() as directory:
            workbook = save_menu_excel(source_items, Path(directory) / "menu.xlsx")
            sqlite_file = Path(directory) / "cardapio.sqlite3"
            site_menu = Path(directory) / "public" / "menu.json"

            with patch("cli.requests.post") as post:
                result = publish_excel(
                    workbook,
                    sqlite_file,
                    site_menu,
                )

                self.assertEqual(result["imported"], 1)
                self.assertEqual(result["sqlite_backup"], str(sqlite_file))
                self.assertEqual(result["site_menu"], str(site_menu))
                self.assertEqual(
                    json.loads(site_menu.read_text(encoding="utf-8")),
                    {"itens": source_items},
                )
                post.assert_not_called()


if __name__ == "__main__":
    unittest.main()
