import unittest

from scraper_precos import extract_items, parse_price, restaurant_id_from_url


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


if __name__ == "__main__":
    unittest.main()
