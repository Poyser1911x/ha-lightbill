"""Unit tests for custom_components.lightbill.bill_parser."""

from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone
import unittest
from unittest.mock import patch

from tests.stubs import load_module

bill_parser = load_module("bill_parser")


class _FakeResp:
    def __init__(self, status: int, body: bytes = b""):
        self.status = status
        self._body = body

    async def read(self) -> bytes:
        return self._body

    async def __aenter__(self):
        return self

    async def __aexit__(self, *_args):
        return False


class _FakeSession:
    def __init__(self, responses: dict[str, _FakeResp]):
        self._responses = responses
        self.calls: list[str] = []

    def get(self, url: str, **_kw):
        self.calls.append(url)
        return self._responses[url]


class _FakeHass:
    async def async_add_executor_job(self, func, *args):
        return func(*args)


SAMPLE_ACTUAL = """
ACCOUNT#: 999999999
CUSTOMER NAME: Test User
SERVICE ADDRESS: 123 Example Road
TRN: #000-000-000
Invoice # 12345678
METER #: 1111111
RATE: RT10
BILLING PERIOD (31 Days)  READING TYPE  DATE READ  PREVIOUS  CURRENT  ENERGY USED (kWh)
03-Nov-2026 - 04-Dec-2026  Actual  04-Dec-2026  24491.39  25120.58  629.19
Energy 1st ($8.310 for up to 100 kWh)  $831.00
Energy Next ($23.860 for after 100 kWh)  $12,626.47
Customer Charge  $603.54
FX Adjustment @ 1.973%  $277.42
Fuel Charge ($30.033 per kWh)  $18,896.46
IPP Variable Charge ($12.360 per kWh)  $7,776.79
GCT @7% on Taxable Charges  $2,888.32
"""

SAMPLE_ESTIMATED = """
RATE: RT10
BILLING PERIOD (30 Days)
05-Nov-2026 - 05-Dec-2026
READING TYPE: Estimated
DATE READ: 05-Dec-2026
ENERGY USED (kWh): 1,067.85
"""


class TestHelpers(unittest.TestCase):
    def test_parse_jps_date(self):
        self.assertEqual(bill_parser._parse_jps_date("04-Dec-2026"), "2026-12-04")
        self.assertIsNone(bill_parser._parse_jps_date("bad-date"))
        self.assertIsNone(bill_parser._parse_jps_date(None))

    def test_to_float(self):
        self.assertEqual(bill_parser._to_float("$1,234.56"), 1234.56)
        self.assertIsNone(bill_parser._to_float("n/a"))
        self.assertIsNone(bill_parser._to_float(None))

    def test_usage_month_majority_days(self):
        self.assertEqual(bill_parser.usage_month_for_bill("2026-11-03", "2026-12-04"), "2026-11")
        self.assertEqual(bill_parser.usage_month_for_bill("2026-10-16", "2026-11-16"), "2026-11")
        self.assertEqual(bill_parser.usage_month_for_bill("2026-10-14", "2026-11-14"), "2026-10")
        self.assertEqual(bill_parser.usage_month_for_bill("2026-12-04", "2027-01-04"), "2026-12")
        self.assertEqual(bill_parser.usage_month_for_bill("2026-06-15", "2026-06-15"), "2026-06")

    def test_usage_month_fallbacks(self):
        self.assertEqual(bill_parser.usage_month_for_bill("bad", "bad", "2026-01-05"), "2025-12")
        self.assertEqual(bill_parser.usage_month_for_bill(None, None, "2026-05-22"), "2026-05")
        self.assertEqual(bill_parser.usage_month_for_bill(None, None, "2026-03-04"), "2026-02")
        self.assertIsNone(bill_parser.usage_month_for_bill(None, None, "invalid"))
        self.assertIsNone(bill_parser.usage_month_for_bill(None, None, None))


class TestParseBillText(unittest.TestCase):
    def test_tabular_actual_bill_and_privacy(self):
        res = bill_parser.parse_jps_bill_text(SAMPLE_ACTUAL)
        self.assertEqual(res["reading_type"], "Actual")
        self.assertEqual(res["period_start"], "2026-11-03")
        self.assertEqual(res["period_end"], "2026-12-04")
        self.assertEqual(res["date_read"], "2026-12-04")
        self.assertEqual(res["period_days"], 31)
        self.assertEqual(res["energy_used_kwh"], 629.19)
        self.assertEqual(res["usage_month"], "2026-11")
        self.assertEqual(res["rate_class"], "RT10")
        self.assertEqual(res["tier1_rate"], 8.31)
        self.assertEqual(res["tier2_rate"], 23.86)
        self.assertEqual(res["customer_charge"], 603.54)
        self.assertEqual(res["fx_pct"], 1.973)
        self.assertEqual(res["fuel_rate"], 30.033)
        self.assertEqual(res["ipp_rate"], 12.36)
        self.assertEqual(res["gct_pct"], 7.0)
        self.assertEqual(res["parse_status"], "ok")

        # Strict privacy guarantee: no personal identifiers leak into parsed dict
        flat = " ".join(str(v) for v in res.values())
        for secret in ("Test User", "123 Example", "999999999", "1111111", "000-000-000", "12345678"):
            self.assertNotIn(secret, flat)

    def test_estimated_bill_fallback_layout(self):
        res = bill_parser.parse_jps_bill_text(SAMPLE_ESTIMATED)
        self.assertEqual(res["reading_type"], "Estimated")
        self.assertEqual(res["period_start"], "2026-11-05")
        self.assertEqual(res["period_end"], "2026-12-05")
        self.assertEqual(res["period_days"], 30)
        self.assertEqual(res["date_read"], "2026-12-05")
        self.assertEqual(res["energy_used_kwh"], 1067.85)
        self.assertEqual(res["usage_month"], "2026-11")
        self.assertEqual(res["parse_status"], "ok")

    def test_reading_type_before_date_fallback(self):
        res = bill_parser.parse_jps_bill_text("Estimated 04-Dec-2026")
        self.assertEqual(res["reading_type"], "Estimated")
        self.assertEqual(res["parse_status"], "ok")

    def test_empty_or_scanned_pdf(self):
        res = bill_parser.parse_jps_bill_text("Scanned image with no selectable text")
        self.assertEqual(res["parse_status"], "empty")


class TestBillParserCache(unittest.TestCase):
    def test_enrich_respects_limit_caches_and_summarizes(self):
        bills = [
            {"billDate": "2026-09-04", "billPdfURL": "https://example.test/sep.pdf"},
            {"billDate": "2026-10-04", "billPdfURL": "https://example.test/oct.pdf"},
            {"billDate": "2026-11-04", "billPdfURL": "https://example.test/nov.pdf"},
            {"billDate": "2026-12-04", "billPdfURL": "https://example.test/dec.pdf"},
            {"billDate": "2026-12-05", "billPdfURL": ""},  # skipped (no URL)
        ]
        session = _FakeSession(
            {
                "https://example.test/dec.pdf": _FakeResp(200, b"dec"),
                "https://example.test/nov.pdf": _FakeResp(200, b"nov"),
                "https://example.test/oct.pdf": _FakeResp(500),
                "https://example.test/sep.pdf": _FakeResp(200, b"sep"),
            }
        )

        def fake_extract(raw: bytes) -> str:
            if raw == b"dec":
                return SAMPLE_ACTUAL
            if raw == b"nov":
                return SAMPLE_ESTIMATED
            return SAMPLE_ACTUAL

        cache = bill_parser.MyJPSBillParserCache(_FakeHass(), session)
        with patch.object(bill_parser, "_extract_pdf_text", side_effect=fake_extract):
            enriched, by_date = asyncio.run(cache.async_enrich_bills("acct1", bills))

        # Only newest 3 PDFs with URLs fetched (dec, nov, oct)
        self.assertEqual(len(session.calls), 3)
        self.assertIn("2026-12-04", by_date)
        self.assertIn("2026-11-04", by_date)
        self.assertEqual(by_date["2026-12-04"]["reading_type"], "Actual")
        self.assertEqual(by_date["2026-11-04"]["reading_type"], "Estimated")

        summary = cache.get_summary()
        self.assertEqual(summary, {"total": 3, "actual": 1, "estimated": 1, "failed": 1})

        # Second call skips cached 'ok' and recent 'failed', fetches remaining 'sep'
        with patch.object(bill_parser, "_extract_pdf_text", side_effect=fake_extract):
            asyncio.run(cache.async_enrich_bills("acct1", bills))
        self.assertEqual(session.calls[-1], "https://example.test/sep.pdf")
        self.assertEqual(cache.get_summary()["total"], 4)

        # Verify retry backoff logic
        recent = {"last_attempt": datetime.now(timezone.utc).isoformat()}
        old = {"last_attempt": (datetime.now(timezone.utc) - timedelta(hours=30)).isoformat()}
        self.assertFalse(cache._should_retry_failed(recent))
        self.assertTrue(cache._should_retry_failed(old))
        self.assertTrue(cache._should_retry_failed({}))
        self.assertTrue(cache._should_retry_failed({"last_attempt": "not-a-date"}))

        # Clear single account & clear all
        removed = asyncio.run(cache.async_clear("acct1"))
        self.assertEqual(removed, 4)
        self.assertEqual(cache.get_summary()["total"], 0)

        # Enrich again and clear all accounts
        with patch.object(bill_parser, "_extract_pdf_text", side_effect=fake_extract):
            asyncio.run(cache.async_enrich_bills("acct2", [bills[3]]))
        self.assertEqual(asyncio.run(cache.async_clear()), 1)
        self.assertEqual(enriched[3]["reading_type"], "Actual")


if __name__ == "__main__":
    unittest.main()
