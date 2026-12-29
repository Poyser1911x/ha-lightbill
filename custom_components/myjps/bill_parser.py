"""Parse JPS bill PDFs once and cache non-personal billing metadata permanently."""

from __future__ import annotations

from collections import Counter
from datetime import date, datetime, timedelta, timezone
import io
import logging
import re
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

_LOGGER = logging.getLogger(__name__)

STORE_VERSION = 1
STORE_KEY = "myjps_bill_metadata"
MAX_NEW_PDFS_PER_SYNC = 3
FAILED_RETRY_HOURS = 24
PDF_TIMEOUT = aiohttp.ClientTimeout(total=20)

_DATE_RE = r"\d{2}-[A-Za-z]{3}-\d{4}"


def _parse_jps_date(raw: str | None) -> str | None:
    """Parse DD-MMM-YYYY (e.g. '04-Dec-2026') into ISO YYYY-MM-DD."""
    if not raw:
        return None
    try:
        return datetime.strptime(raw.strip(), "%d-%b-%Y").date().isoformat()
    except ValueError:
        return None


def _to_float(raw: str | None) -> float | None:
    if not raw:
        return None
    try:
        return float(raw.replace(",", "").replace("$", "").strip())
    except ValueError:
        return None


def usage_month_for_bill(
    period_start: str | None,
    period_end: str | None,
    fallback_date: str | None = None,
) -> str | None:
    """Return YYYY-MM containing the majority of days in the billing period."""
    if period_start and period_end:
        try:
            start_d = date.fromisoformat(period_start[:10])
            end_d = date.fromisoformat(period_end[:10])
            if end_d >= start_d:
                counts: Counter[str] = Counter()
                # Meter billing periods run from start_d (exclusive) to end_d (inclusive)
                # when start_d < end_d (e.g. Oct 16 -> Nov 16 = 15 days Oct + 16 days Nov).
                cur = start_d + timedelta(days=1) if end_d > start_d else start_d
                span = min((end_d - cur).days + 1, 95)
                for _ in range(span):
                    counts[f"{cur.year:04d}-{cur.month:02d}"] += 1
                    cur += timedelta(days=1)
                if counts:
                    return counts.most_common(1)[0][0]
        except ValueError:
            pass

    if fallback_date:
        s = str(fallback_date).strip()
        m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", s)
        if m:
            yr, mo, day = int(m.group(1)), int(m.group(2)), int(m.group(3))
            if 1 <= day <= 15:
                mo -= 1
                if mo < 1:
                    mo = 12
                    yr -= 1
            return f"{yr:04d}-{mo:02d}"
    return None


def parse_jps_bill_text(text: str) -> dict[str, Any]:
    """Extract non-personal billing & rate metadata from JPS invoice PDF text.

    Deliberately ignores customer name, address, account #, meter #, TRN, and invoice #.
    """
    normalized = re.sub(r"[ \t]+", " ", text or "")
    out: dict[str, Any] = {}

    # Tabular summary row: "03-Nov-2026 - 04-Dec-2026  Actual  04-Dec-2026  24491.39  25120.58  629.19"
    m_row = re.search(
        rf"({_DATE_RE})\s*[-–to]+\s*({_DATE_RE})\s+(Actual|Estimated|Est\.?)\s+({_DATE_RE})\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)\s+([\d,]+\.\d+)",
        normalized,
        re.IGNORECASE,
    )
    if m_row:
        p_start = _parse_jps_date(m_row.group(1))
        p_end = _parse_jps_date(m_row.group(2))
        rt_raw = m_row.group(3).lower()
        d_read = _parse_jps_date(m_row.group(4))
        if p_start and p_end:
            out["period_start"] = p_start
            out["period_end"] = p_end
            try:
                out["period_days"] = (
                    date.fromisoformat(p_end) - date.fromisoformat(p_start)
                ).days
            except ValueError:
                pass
        out["reading_type"] = "Estimated" if rt_raw.startswith("est") else "Actual"
        if d_read:
            out["date_read"] = d_read
        kwh = _to_float(m_row.group(7))
        if kwh is not None:
            out["energy_used_kwh"] = kwh

    # Fallback reading type: Actual vs Estimated
    if "reading_type" not in out:
        m_type = re.search(
            r"\bREADING\s*TYPE\b\s*:?\s*(Actual|Estimated|Est\.?)\b",
            normalized,
            re.IGNORECASE,
        )
        if m_type:
            val = m_type.group(1).lower()
            out["reading_type"] = "Estimated" if val.startswith("est") else "Actual"
        else:
            m_fb = re.search(
                r"\b(Actual|Estimated)\b\s+(?=" + _DATE_RE + r")",
                normalized,
                re.IGNORECASE,
            )
            if m_fb:
                out["reading_type"] = m_fb.group(1).capitalize()

    # Fallback billing period: "03-Nov-2026 - 04-Dec-2026" and "(31 Days)"
    if "period_start" not in out:
        m_period = re.search(
            rf"({_DATE_RE})\s*[-–to]+\s*({_DATE_RE})",
            normalized,
            re.IGNORECASE,
        )
        if m_period:
            p_start = _parse_jps_date(m_period.group(1))
            p_end = _parse_jps_date(m_period.group(2))
            if p_start and p_end:
                out["period_start"] = p_start
                out["period_end"] = p_end
                try:
                    out["period_days"] = (
                        date.fromisoformat(p_end) - date.fromisoformat(p_start)
                    ).days
                except ValueError:
                    pass

    m_days = re.search(r"\((\d{1,3})\s*Days?\)", normalized, re.IGNORECASE)
    if m_days:
        out["period_days"] = int(m_days.group(1))

    # Fallback date read
    if "date_read" not in out:
        m_read = re.search(
            rf"DATE\s*READ\s*:?\s*({_DATE_RE})",
            normalized,
            re.IGNORECASE,
        )
        if m_read:
            d_read = _parse_jps_date(m_read.group(1))
            if d_read:
                out["date_read"] = d_read

    # Rate class (e.g. RT10, RT20, LV)
    m_rate = re.search(r"\bRATE\s*:\s*([A-Z]{2,4}\d{0,3})\b", normalized, re.IGNORECASE)
    if m_rate:
        out["rate_class"] = m_rate.group(1).upper()

    # Fallback energy used (kWh)
    if "energy_used_kwh" not in out:
        m_kwh = re.search(
            r"ENERGY\s*USED\s*\(kWh\)\s*:?\s*(\d[\d,]*\.\d{1,3})",
            normalized,
            re.IGNORECASE,
        )
        if m_kwh:
            out["energy_used_kwh"] = _to_float(m_kwh.group(1))

    # Rate breakdown (public per-kWh & fixed tariff components)
    patterns = {
        "tier1_rate": r"Energy\s*1st\s*\(\s*\$?([\d,]+\.\d+)",
        "tier2_rate": r"Energy\s*Next\s*\(\s*\$?([\d,]+\.\d+)",
        "customer_charge": r"Customer\s*Charge\s+\$?([\d,]+\.\d{2})",
        "fx_pct": r"FX\s*Adjustment\s*@\s*([\d.]+)\s*%",
        "fuel_rate": r"Fuel\s*Charge\s*\(\s*\$?([\d,]+\.\d+)\s*per\s*kWh",
        "ipp_rate": r"IPP\s*Variable\s*Charge\s*\(\s*\$?([\d,]+\.\d+)\s*per\s*kWh",
        "gct_pct": r"GCT\s*@\s*([\d.]+)\s*%",
    }
    for key, pat in patterns.items():
        match = re.search(pat, normalized, re.IGNORECASE)
        if match:
            val = _to_float(match.group(1))
            if val is not None:
                out[key] = val

    usage_ym = usage_month_for_bill(
        out.get("period_start"),
        out.get("period_end"),
        out.get("date_read"),
    )
    if usage_ym:
        out["usage_month"] = usage_ym

    has_core = bool(out.get("reading_type") or out.get("period_start"))
    out["parse_status"] = "ok" if has_core else "empty"
    return out


def _extract_pdf_text(pdf_bytes: bytes) -> str:
    """Extract concatenated text from all pages of a PDF (runs in executor)."""
    from pypdf import PdfReader  # pylint: disable=import-outside-toplevel

    reader = PdfReader(io.BytesIO(pdf_bytes))
    chunks: list[str] = []
    for page in reader.pages[:4]:
        page_text = page.extract_text() or ""
        if page_text:
            chunks.append(page_text)
    return "\n".join(chunks)


class MyJPSBillParserCache:
    """Manages persistent caching and incremental parsing of JPS bill PDFs."""

    def __init__(self, hass: HomeAssistant, session: aiohttp.ClientSession) -> None:
        self._hass = hass
        self._session = session
        self._store: Store[dict[str, dict[str, dict[str, Any]]]] = Store(
            hass, STORE_VERSION, STORE_KEY
        )
        self._data: dict[str, dict[str, dict[str, Any]]] | None = None

    async def async_load(self) -> dict[str, dict[str, dict[str, Any]]]:
        if self._data is None:
            loaded = await self._store.async_load()
            self._data = loaded if isinstance(loaded, dict) else {}
        return self._data

    async def async_clear(self, account_number: str | None = None) -> int:
        """Clear cached bill metadata (all accounts or a single account)."""
        cache = await self.async_load()
        removed = 0
        if account_number:
            removed = len(cache.pop(account_number, {}))
        else:
            removed = sum(len(v) for v in cache.values() if isinstance(v, dict))
            cache.clear()
        await self._store.async_save(cache)
        return removed

    def get_summary(self) -> dict[str, int]:
        """Return counts of cached parsed bills by status/reading type."""
        data = self._data or {}
        total = actual = estimated = failed = 0
        for acct_map in data.values():
            if not isinstance(acct_map, dict):
                continue
            for entry in acct_map.values():
                if not isinstance(entry, dict):
                    continue
                total += 1
                status = entry.get("parse_status")
                if status == "failed":
                    failed += 1
                elif entry.get("reading_type") == "Estimated":
                    estimated += 1
                elif entry.get("reading_type") == "Actual":
                    actual += 1
        return {
            "total": total,
            "actual": actual,
            "estimated": estimated,
            "failed": failed,
        }

    def _bill_key(self, bill: dict[str, Any]) -> str:
        raw = str(bill.get("billDate") or "").strip()
        return raw[:10] if raw else ""

    def _should_retry_failed(self, entry: dict[str, Any]) -> bool:
        ts = entry.get("last_attempt")
        if not ts:
            return True
        try:
            dt = datetime.fromisoformat(str(ts).replace("Z", "+00:00"))
            return datetime.now(timezone.utc) - dt >= timedelta(hours=FAILED_RETRY_HOURS)
        except ValueError:
            return True

    async def async_enrich_bills(
        self, account_number: str, bills: list[dict[str, Any]]
    ) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
        """Parse up to MAX_NEW_PDFS_PER_SYNC uncached bill PDFs and attach metadata."""
        cache = await self.async_load()
        acct_cache = cache.setdefault(account_number, {})
        parsed_new = 0
        dirty = False

        # Parse newest bills first so the latest bill & current chart are accurate immediately.
        for bill in reversed(bills):
            if parsed_new >= MAX_NEW_PDFS_PER_SYNC:
                break
            bkey = self._bill_key(bill)
            pdf_url = bill.get("billPdfURL")
            if not bkey or not pdf_url:
                continue

            existing = acct_cache.get(bkey)
            if existing:
                if existing.get("parse_status") == "ok":
                    continue
                if not self._should_retry_failed(existing):
                    continue

            parsed_new += 1
            now_iso = datetime.now(timezone.utc).isoformat()
            try:
                async with self._session.get(pdf_url, timeout=PDF_TIMEOUT) as resp:
                    if resp.status != 200:
                        raise RuntimeError(f"HTTP {resp.status}")
                    pdf_bytes = await resp.read()
                text = await self._hass.async_add_executor_job(_extract_pdf_text, pdf_bytes)
                meta = parse_jps_bill_text(text)
                if not meta.get("usage_month"):
                    ym = usage_month_for_bill(
                        meta.get("period_start"),
                        meta.get("period_end"),
                        bkey,
                    )
                    if ym:
                        meta["usage_month"] = ym
                meta["last_attempt"] = now_iso
                acct_cache[bkey] = meta
                dirty = True
            except Exception as exc:  # pylint: disable=broad-except
                _LOGGER.debug(
                    "Could not parse JPS bill PDF %s (%s): %s", account_number, bkey, exc
                )
                acct_cache[bkey] = {
                    "parse_status": "failed",
                    "last_attempt": now_iso,
                }
                dirty = True

        if dirty:
            try:
                await self._store.async_save(cache)
            except Exception as exc:  # pylint: disable=broad-except
                _LOGGER.warning("Failed to save bill metadata cache: %s", exc)

        enriched: list[dict[str, Any]] = []
        by_date: dict[str, dict[str, Any]] = {}
        for bill in bills:
            bkey = self._bill_key(bill)
            meta = acct_cache.get(bkey)
            merged = dict(bill)
            if meta and meta.get("parse_status") == "ok":
                for field in (
                    "reading_type",
                    "period_start",
                    "period_end",
                    "period_days",
                    "date_read",
                    "energy_used_kwh",
                    "rate_class",
                    "usage_month",
                    "fuel_rate",
                    "ipp_rate",
                    "fx_pct",
                    "customer_charge",
                    "tier1_rate",
                    "tier2_rate",
                    "gct_pct",
                ):
                    if field in meta:
                        merged[field] = meta[field]
                by_date[bkey] = meta
            enriched.append(merged)

        return enriched, by_date
