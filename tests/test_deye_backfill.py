"""Unit tests for custom_components.lightbill.deye_backfill."""

from __future__ import annotations

import asyncio
import unittest

from tests.stubs import load_module

deye_backfill = load_module("deye_backfill")


class TestDeyeHelpers(unittest.TestCase):
    def test_normalize_base_url(self):
        self.assertEqual(
            deye_backfill._normalize_base_url(""),
            "https://eu1-developer.deyecloud.com/v1.0",
        )
        self.assertEqual(
            deye_backfill._normalize_base_url("https://us1-developer.deyecloud.com/"),
            "https://us1-developer.deyecloud.com/v1.0",
        )
        self.assertEqual(
            deye_backfill._normalize_base_url("https://eu1-developer.deyecloud.com/v1.0/"),
            "https://eu1-developer.deyecloud.com/v1.0",
        )

    def test_extract_solar_used(self):
        self.assertEqual(
            deye_backfill._extract_solar_used({"consumptionValue": 25.4, "purchaseValue": 3.1}),
            22.3,
        )
        self.assertEqual(
            deye_backfill._extract_solar_used({"consumptionValue": 2.0, "purchaseValue": 5.0}),
            0.0,
        )
        self.assertEqual(
            deye_backfill._extract_solar_used({"consumptionValue": "bad", "generationValue": 14.2}),
            14.2,
        )
        self.assertIsNone(deye_backfill._extract_solar_used({"consumptionValue": "bad"}))
        self.assertIsNone(deye_backfill._extract_solar_used({}))

    def test_iter_months(self):
        self.assertEqual(
            deye_backfill._iter_months("2026-11", "2027-01"),
            [(2026, 11), (2026, 12), (2027, 1)],
        )
        # Reversed order auto-swaps
        self.assertEqual(
            deye_backfill._iter_months("2026-03", "2026-01"),
            [(2026, 1), (2026, 2), (2026, 3)],
        )
        # Caps at 36 months
        self.assertEqual(len(deye_backfill._iter_months("2020-01", "2026-12")), 36)

    def test_merge_and_save_backfill(self):
        class _MemStore:
            data = None

            @classmethod
            def __class_getitem__(cls, _item):
                return cls

            def __init__(self, *_a):
                pass

            async def async_load(self):
                return _MemStore.data

            async def async_save(self, payload):
                _MemStore.data = payload

        orig = deye_backfill.Store
        deye_backfill.Store = _MemStore
        try:
            empty = asyncio.run(deye_backfill.async_load_backfill(object()))
            self.assertEqual(empty, {"daily": {}, "monthly": {}})

            res = asyncio.run(
                deye_backfill.async_merge_and_save_backfill(
                    object(),
                    {"2026-12-01": 18.5},
                    {"2026-12": 18.5},
                )
            )
            self.assertEqual(res["daily"]["2026-12-01"], 18.5)
            self.assertEqual(res["monthly"]["2026-12"], 18.5)

            res2 = asyncio.run(
                deye_backfill.async_merge_and_save_backfill(
                    object(),
                    {"2026-12-02": 21.0},
                    {"2026-12": 39.5},
                )
            )
            self.assertEqual(len(res2["daily"]), 2)
            self.assertEqual(res2["monthly"]["2026-12"], 39.5)
        finally:
            deye_backfill.Store = orig

    def test_sync_config_never_stores_plaintext_password_and_public_status(self):
        class _MemStore:
            data = None

            @classmethod
            def __class_getitem__(cls, _item):
                return cls

            def __init__(self, *_a):
                pass

            async def async_load(self):
                return _MemStore.data

            async def async_save(self, payload):
                _MemStore.data = payload

        orig = deye_backfill.Store
        deye_backfill.Store = _MemStore
        try:
            saved = asyncio.run(
                deye_backfill.async_save_deye_sync_config(
                    object(),
                    {
                        "enabled": True,
                        "app_id": "id",
                        "app_secret": "sec",
                        "email": "user@example.com",
                        "password": "plaintext-must-be-dropped",
                        "password_sha256": "abc123hash",
                    },
                )
            )
            self.assertNotIn("password", saved)
            pub = deye_backfill.get_deye_sync_public_status(saved)
            self.assertTrue(pub["enabled"])
            self.assertNotIn("app_secret", pub)
            self.assertNotIn("password_sha256", pub)

            asyncio.run(deye_backfill.async_clear_deye_sync_config(object()))
            cleared = asyncio.run(deye_backfill.async_load_deye_sync_config(object()))
            self.assertFalse(deye_backfill.get_deye_sync_public_status(cleared)["enabled"])
        finally:
            deye_backfill.Store = orig


if __name__ == "__main__":
    unittest.main()
