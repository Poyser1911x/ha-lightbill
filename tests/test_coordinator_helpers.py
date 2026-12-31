"""Unit tests for pure helper functions in custom_components.lightbill.coordinator."""

from __future__ import annotations

import unittest

from tests.stubs import load_module

load_module("const")
load_module("api")
load_module("bill_parser")
coordinator = load_module("coordinator")


class TestCoordinatorHelpers(unittest.TestCase):
    def test_format_duration(self):
        self.assertEqual(
            coordinator._format_duration("2026-12-01T10:00:00Z", "2026-12-01T10:00:42Z"),
            "42s",
        )
        self.assertEqual(
            coordinator._format_duration("2026-12-01T10:00:00Z", "2026-12-01T10:12:05Z"),
            "12m 5s",
        )
        self.assertEqual(
            coordinator._format_duration("2026-12-01T10:00:00Z", "2026-12-01T12:15:00Z"),
            "2h 15m",
        )
        # Negative duration clamps to 0s
        self.assertEqual(
            coordinator._format_duration("2026-12-01T10:05:00Z", "2026-12-01T10:00:00Z"),
            "0s",
        )
        self.assertIsNone(coordinator._format_duration(None, "2026-12-01T10:00:00Z"))
        self.assertIsNone(coordinator._format_duration("bad", "2026-12-01T10:00:00Z"))

    def test_compact_status_history(self):
        reqs = [
            {
                "requestId": f"req-{i}",
                "requestDate": "2026-12-01T10:00:00Z",
                "meterNumber": "4100123",
                "requestStatus": "Pending",
                "requestResult": {
                    "completionDate": "2026-12-01T10:00:10Z",
                    "serviceStatus": "Available" if i == 0 else None,
                },
            }
            for i in range(15)
        ]
        hist = coordinator._compact_status_history(reqs)
        self.assertEqual(len(hist), 12)
        self.assertEqual(hist[0]["status"], "Available")
        self.assertEqual(hist[0]["duration"], "10s")
        self.assertEqual(hist[1]["status"], "Pending")

    def test_extract_account_number(self):
        self.assertEqual(coordinator._extract_account_number({"accountNumber": "123"}), "123")
        self.assertEqual(coordinator._extract_account_number({"accountNo": "456"}), "456")
        self.assertEqual(coordinator._extract_account_number({"account_number": "789"}), "789")
        self.assertIsNone(coordinator._extract_account_number({}))


if __name__ == "__main__":
    unittest.main()
