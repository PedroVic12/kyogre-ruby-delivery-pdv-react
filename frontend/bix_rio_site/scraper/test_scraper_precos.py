import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock

import pandas as pd
import requests

from scraper_precos import (
    BIG_BI_URL,
    HEADERS,
    MENU_ENDPOINT,
    RESTAURANT_URL,
    extract_items,
    fetch_menu,
    parse_price,
    restaurant_id_from_url,
    save_menu_excel,
)
from cli import read_menu_excel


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
        self.assertIsNone(parse_price("indisponível"))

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


if __name__ == "__main__":
    unittest.main()
