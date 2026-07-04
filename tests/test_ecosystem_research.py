"""Tests profil écosystème et requêtes de recherche web."""

import unittest

from backend.services.ecosystem_context import build_research_queries, profile_ecosystem


class EcosystemContextTests(unittest.TestCase):
    def test_detects_senegal_market(self):
        item = {
            "title": "AgriPay",
            "problem": "Les coopératives au Sénégal perdent des ventes faute de suivi",
            "target": "Coopératives agricoles Dakar",
            "solution": "App mobile de gestion des récoltes",
            "category": "Commerce",
        }
        profile = profile_ecosystem(item)
        self.assertIn("Sénégal", profile.label)
        queries = build_research_queries(item, profile)
        self.assertTrue(any("mobile money" in q.lower() or "senegal" in q.lower() for q in queries))
        self.assertGreaterEqual(len(queries), 5)

    def test_africa_general_from_mobile_money(self):
        item = {
            "title": "Micro crédit PME",
            "target": "PME Afrique de l'Ouest",
            "problem": "Accès au crédit via mobile money",
        }
        profile = profile_ecosystem(item)
        self.assertTrue(profile.is_emerging_market)
        self.assertIn("Afrique", profile.label)

    def test_global_when_no_geo_markers(self):
        item = {"title": "Dev tool", "target": "Developers", "problem": "Slow CI"}
        profile = profile_ecosystem(item)
        self.assertEqual(profile.region_id, "global")


if __name__ == "__main__":
    unittest.main()
