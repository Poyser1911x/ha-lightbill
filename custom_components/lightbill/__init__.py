"""The MyJPS integration."""

from __future__ import annotations

from datetime import date
import json
from pathlib import Path
from typing import Any

from aiohttp import web
import voluptuous as vol

from homeassistant.components.frontend import (
    add_extra_js_url,
    async_register_built_in_panel,
    async_remove_panel,
)
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_PANELS_UPDATED
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_change

from .api import MyJPSClient
from .const import (
    CONF_ACCESS_TOKEN,
    CONF_ENABLE_OUTAGES,
    CONF_MONTHLY_CALC_MODE,
    CONF_REFRESH_TOKEN,
    CONF_SCAN_INTERVAL,
    CONF_SHOW_COMBINED_CARD,
    CONF_SHOW_IN_SIDEBAR,
    CONF_SOLAR_BATTERY_ENTITY,
    CONF_SOLAR_ENERGY_ENTITY,
    CONF_SOLAR_LOAD_ENTITY,
    CONF_TOKEN_EXPIRES_AT,
    CONF_USER_ID,
    DEFAULT_SCAN_INTERVAL_MINUTES,
    DOMAIN,
    MONTHLY_MODE_BILLED_MONTHS,
    MONTHLY_MODE_CALENDAR_MATCH,
    PLATFORMS,
)
from .coordinator import MyJPSCoordinator
from .deye_backfill import (
    async_clear_deye_sync_config,
    async_load_backfill,
    async_load_deye_sync_config,
    async_run_nightly_deye_sync,
    get_deye_sync_public_status,
)

_MANIFEST_PATH = Path(__file__).parent / "manifest.json"
INTEGRATION_VERSION = json.loads(_MANIFEST_PATH.read_text(encoding="utf-8")).get("version", "0")
CARD_URL = f"/lightbill_static/lightbill-card.js?v={INTEGRATION_VERSION}"
CARD_PATH = Path(__file__).parent / "frontend" / "lightbill-card.js"
COMBINED_CARD_PATH = Path(__file__).parent / "frontend" / "lightbill-combined-card.js"
OUTAGE_MAP_PATH = Path(__file__).parent / "frontend" / "lightbill-outage-map.js"
PANEL_URL = f"/lightbill_static/lightbill-panel.js?v={INTEGRATION_VERSION}"
PANEL_PATH = Path(__file__).parent / "frontend" / "lightbill-panel.js"
PDF_VIEWER_PATH = Path(__file__).parent / "frontend" / "pdf-viewer.html"
ICON_PATH = Path(__file__).parent / "brand" / "icon.png"
DARK_ICON_PATH = Path(__file__).parent / "brand" / "dark_icon.png"
OUTAGE_UNPLANNED_ICON_PATH = Path(__file__).parent / "brand" / "outage-unplanned.svg"
OUTAGE_PLANNED_ICON_PATH = Path(__file__).parent / "brand" / "outage-planned.svg"
SERVICE_GET_USAGE_HISTORY = "get_usage_history"
SERVICE_GET_METER_STATUS_DETAILS = "get_meter_status_details"
SERVICE_MARK_NOTIFICATION_READ = "mark_notification_read"
SERVICE_REFRESH = "refresh"
SERVICE_GET_SOLAR_CONFIG = "get_solar_config"
SERVICE_GET_SOLAR_BACKFILL = "get_solar_backfill"
SERVICE_REPARSE_BILLS = "reparse_bills"
SERVICE_SET_MONTHLY_MODE = "set_monthly_mode"
SERVICE_SYNC_DEYE_NOW = "sync_deye_now"
SERVICE_DISABLE_DEYE_SYNC = "disable_deye_sync"

REPARSE_BILLS_SCHEMA = vol.Schema(
    {
        vol.Optional("account_number"): str,
    }
)

SET_MONTHLY_MODE_SCHEMA = vol.Schema(
    {
        vol.Required("mode"): vol.In([MONTHLY_MODE_CALENDAR_MATCH, MONTHLY_MODE_BILLED_MONTHS]),
    }
)

GET_USAGE_SCHEMA = vol.Schema(
    {
        vol.Required("account_number"): str,
        vol.Required("interval_type"): vol.In(["Hourly", "Daily", "Weekly", "Monthly"]),
        vol.Required("start_date"): str,
        vol.Required("end_date"): str,
    }
)

GET_METER_DETAILS_SCHEMA = vol.Schema(
    {
        vol.Required("account_number"): str,
        vol.Required("request_id"): str,
        vol.Optional("request_date"): str,
    }
)

MARK_READ_SCHEMA = vol.Schema(
    {
        vol.Required("notification_key"): str,
    }
)


class MyJPSBillPdfView(HomeAssistantView):
    """Same-origin proxy for JPS bill PDFs so iframes bypass X-Frame-Options."""

    url = "/api/lightbill/bill_pdf"
    name = "api:myjps:bill_pdf"
    requires_auth = False

    async def get(self, request: web.Request) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        target_url = request.query.get("url", "").strip()
        if not target_url.startswith("https://uapi.myjps.net/"):
            return web.Response(status=400, text="Invalid bill URL")

        allowed_urls: set[str] = set()
        for coord in (hass.data.get(DOMAIN) or {}).values():
            for acct in (coord.data or {}).get("accounts", {}).values():
                for bill in acct.get("bill_locations") or []:
                    if bill.get("billPdfURL"):
                        allowed_urls.add(str(bill["billPdfURL"]))

        if target_url not in allowed_urls:
            return web.Response(status=403, text="Bill URL not recognized")

        session = async_get_clientsession(hass)
        async with session.get(target_url, headers={"User-Agent": "okhttp/5.1.0"}) as resp:
            if resp.status != 200:
                return web.Response(status=resp.status, text="Failed to fetch bill PDF")
            body = await resp.read()
        return web.Response(
            body=body,
            content_type="application/pdf",
            headers={
                "Content-Disposition": "inline; filename=\"myjps-bill.pdf\"",
                "Cache-Control": "private, max-age=300",
            },
        )


async def _async_register_card(hass: HomeAssistant) -> None:
    """Serve the bundled MyJPS Lovelace card and panel assets."""
    if hass.data.get(f"{DOMAIN}_card_registered"):
        return
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig("/lightbill_static/lightbill-card.js", str(CARD_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/lightbill-combined-card.js", str(COMBINED_CARD_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/lightbill-outage-map.js", str(OUTAGE_MAP_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/lightbill-panel.js", str(PANEL_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/pdf-viewer.html", str(PDF_VIEWER_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/icon.png", str(ICON_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/dark_icon.png", str(DARK_ICON_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/outage-unplanned.svg", str(OUTAGE_UNPLANNED_ICON_PATH), cache_headers=False),
            StaticPathConfig("/lightbill_static/outage-planned.svg", str(OUTAGE_PLANNED_ICON_PATH), cache_headers=False),
        ]
    )
    hass.http.register_view(MyJPSBillPdfView())
    add_extra_js_url(hass, CARD_URL)
    hass.data[f"{DOMAIN}_card_registered"] = True


def _sync_sidebar_panel(hass: HomeAssistant, show_in_sidebar: bool) -> None:
    """Register or remove the built-in MyJPS sidebar panel based on user preference."""
    if show_in_sidebar:
        async_register_built_in_panel(
            hass,
            component_name="custom",
            sidebar_title="LightBill",
            sidebar_icon="mdi:lightning-bolt",
            frontend_url_path="lightbill",
            config={
                "_panel_custom": {
                    "name": "lightbill-panel",
                    "embed_iframe": False,
                    "trust_external": False,
                    "module_url": PANEL_URL,
                }
            },
            require_admin=False,
            update=True,
        )
        hass.bus.async_fire(EVENT_PANELS_UPDATED)
    else:
        async_remove_panel(hass, "myjps", warn_if_unknown=False)
        hass.bus.async_fire(EVENT_PANELS_UPDATED)


def _async_register_services(hass: HomeAssistant) -> None:
    """Register services for the MyJPS card and panel."""
    if not hass.services.has_service(DOMAIN, SERVICE_GET_USAGE_HISTORY):

        async def handle_get_usage_history(call: ServiceCall) -> ServiceResponse:
            account_number: str = call.data["account_number"]
            interval_type: str = call.data["interval_type"]
            start_d = date.fromisoformat(call.data["start_date"][:10])
            end_d = date.fromisoformat(call.data["end_date"][:10])

            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            target_coord: MyJPSCoordinator | None = None
            for coord in coordinators.values():
                if account_number in (coord.data or {}).get("accounts", {}):
                    target_coord = coord
                    break
            if target_coord is None:
                raise HomeAssistantError(f"Unknown JPS account: {account_number}")

            items: list[dict[str, Any]] = await target_coord.client.async_get_usage_history(
                account_number, start_d, end_d, interval_type=interval_type
            )
            return {"account_number": account_number, "interval_type": interval_type, "usage": items}

        hass.services.async_register(
            DOMAIN,
            SERVICE_GET_USAGE_HISTORY,
            handle_get_usage_history,
            schema=GET_USAGE_SCHEMA,
            supports_response=SupportsResponse.ONLY,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_GET_METER_STATUS_DETAILS):

        async def handle_get_meter_status_details(call: ServiceCall) -> ServiceResponse:
            account_number: str = call.data["account_number"]
            request_id: str = call.data["request_id"]
            request_date: str | None = call.data.get("request_date")

            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            target_coord: MyJPSCoordinator | None = None
            for coord in coordinators.values():
                if account_number in (coord.data or {}).get("accounts", {}):
                    target_coord = coord
                    break
            if target_coord is None:
                raise HomeAssistantError(f"Unknown JPS account: {account_number}")

            details = await target_coord.client.async_get_meter_status_request_details(
                request_id, request_date
            )
            return {"details": details}

        hass.services.async_register(
            DOMAIN,
            SERVICE_GET_METER_STATUS_DETAILS,
            handle_get_meter_status_details,
            schema=GET_METER_DETAILS_SCHEMA,
            supports_response=SupportsResponse.ONLY,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_MARK_NOTIFICATION_READ):

        async def handle_mark_notification_read(call: ServiceCall) -> None:
            notification_key: str = call.data["notification_key"]
            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            if not coordinators:
                raise HomeAssistantError("LightBill integration is not loaded.")
            target_coord = next(iter(coordinators.values()))
            await target_coord.client.async_mark_notification_read(notification_key)
            await target_coord.async_request_refresh()

        hass.services.async_register(
            DOMAIN,
            SERVICE_MARK_NOTIFICATION_READ,
            handle_mark_notification_read,
            schema=MARK_READ_SCHEMA,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_REFRESH):

        async def handle_refresh(_call: ServiceCall) -> None:
            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            if not coordinators:
                raise HomeAssistantError("LightBill integration is not loaded.")
            for coord in list(coordinators.values()):
                await coord.async_request_refresh()

        hass.services.async_register(
            DOMAIN,
            SERVICE_REFRESH,
            handle_refresh,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_GET_SOLAR_CONFIG):

        async def handle_get_solar_config(_call: ServiceCall) -> ServiceResponse:
            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            monthly_mode = MONTHLY_MODE_CALENDAR_MATCH
            scan_interval = DEFAULT_SCAN_INTERVAL_MINUTES
            enable_outages = True
            bill_summary = {"total": 0, "actual": 0, "estimated": 0, "failed": 0}
            deye_sync = get_deye_sync_public_status(await async_load_deye_sync_config(hass))
            for coord in coordinators.values():
                opts = coord.entry.options or {}
                data = coord.entry.data or {}
                if opts.get(CONF_MONTHLY_CALC_MODE):
                    monthly_mode = str(opts[CONF_MONTHLY_CALC_MODE])
                scan_interval = int(opts.get(CONF_SCAN_INTERVAL, data.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL_MINUTES)))
                enable_outages = bool(opts.get(CONF_ENABLE_OUTAGES, data.get(CONF_ENABLE_OUTAGES, True)))
                s = coord.get_bill_cache_summary()
                for k in bill_summary:
                    bill_summary[k] += int(s.get(k, 0))
                energy = opts.get(CONF_SOLAR_ENERGY_ENTITY) or ""
                if energy:
                    return {
                        "show_combined_card": bool(opts.get(CONF_SHOW_COMBINED_CARD, True)),
                        "solar_energy_entity": energy,
                        "solar_battery_entity": opts.get(CONF_SOLAR_BATTERY_ENTITY) or "",
                        "solar_load_entity": opts.get(CONF_SOLAR_LOAD_ENTITY) or "",
                        "monthly_calc_mode": monthly_mode,
                        "scan_interval": scan_interval,
                        "enable_outages": enable_outages,
                        "bill_cache_summary": bill_summary,
                        "deye_sync": deye_sync,
                    }
            return {
                "show_combined_card": False,
                "solar_energy_entity": "",
                "solar_battery_entity": "",
                "solar_load_entity": "",
                "monthly_calc_mode": monthly_mode,
                "scan_interval": scan_interval,
                "enable_outages": enable_outages,
                "bill_cache_summary": bill_summary,
                "deye_sync": deye_sync,
            }

        hass.services.async_register(
            DOMAIN,
            SERVICE_GET_SOLAR_CONFIG,
            handle_get_solar_config,
            supports_response=SupportsResponse.ONLY,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_GET_SOLAR_BACKFILL):

        async def handle_get_solar_backfill(_call: ServiceCall) -> ServiceResponse:
            return await async_load_backfill(hass)

        hass.services.async_register(
            DOMAIN,
            SERVICE_GET_SOLAR_BACKFILL,
            handle_get_solar_backfill,
            supports_response=SupportsResponse.ONLY,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_REPARSE_BILLS):

        async def handle_reparse_bills(call: ServiceCall) -> None:
            account_number: str | None = call.data.get("account_number")
            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            if not coordinators:
                raise HomeAssistantError("LightBill integration is not loaded.")
            for coord in list(coordinators.values()):
                await coord.async_reparse_bills(account_number)

        hass.services.async_register(
            DOMAIN,
            SERVICE_REPARSE_BILLS,
            handle_reparse_bills,
            schema=REPARSE_BILLS_SCHEMA,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_SET_MONTHLY_MODE):

        async def handle_set_monthly_mode(call: ServiceCall) -> None:
            mode: str = call.data["mode"]
            coordinators: dict[str, MyJPSCoordinator] = hass.data.get(DOMAIN, {})
            if not coordinators:
                raise HomeAssistantError("LightBill integration is not loaded.")
            skip_reload = hass.data.setdefault(f"{DOMAIN}_skip_reload", set())
            for coord in list(coordinators.values()):
                updated_opts = {**(coord.entry.options or {}), CONF_MONTHLY_CALC_MODE: mode}
                # Avoid tearing down & reloading the entire integration for a pure UI calc-mode toggle.
                skip_reload.add(coord.entry.entry_id)
                hass.config_entries.async_update_entry(coord.entry, options=updated_opts)

        hass.services.async_register(
            DOMAIN,
            SERVICE_SET_MONTHLY_MODE,
            handle_set_monthly_mode,
            schema=SET_MONTHLY_MODE_SCHEMA,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_SYNC_DEYE_NOW):

        async def handle_sync_deye_now(_call: ServiceCall) -> ServiceResponse:
            session = async_get_clientsession(hass)
            try:
                return await async_run_nightly_deye_sync(hass, session)
            except Exception as err:
                raise HomeAssistantError(f"Deye sync failed: {err}") from err

        hass.services.async_register(
            DOMAIN,
            SERVICE_SYNC_DEYE_NOW,
            handle_sync_deye_now,
            supports_response=SupportsResponse.ONLY,
        )

    if not hass.services.has_service(DOMAIN, SERVICE_DISABLE_DEYE_SYNC):

        async def handle_disable_deye_sync(_call: ServiceCall) -> None:
            await async_clear_deye_sync_config(hass)

        hass.services.async_register(
            DOMAIN,
            SERVICE_DISABLE_DEYE_SYNC,
            handle_disable_deye_sync,
        )


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up MyJPS from a config entry."""
    await _async_register_card(hass)
    _async_register_services(hass)
    show_sidebar = entry.options.get(
        CONF_SHOW_IN_SIDEBAR, entry.data.get(CONF_SHOW_IN_SIDEBAR, True)
    )
    _sync_sidebar_panel(hass, bool(show_sidebar))
    session = async_get_clientsession(hass)
    client = MyJPSClient(
        session,
        access_token=entry.data.get(CONF_ACCESS_TOKEN),
        refresh_token=entry.data.get(CONF_REFRESH_TOKEN),
        user_id=entry.data.get(CONF_USER_ID),
        token_expires_at=entry.data.get(CONF_TOKEN_EXPIRES_AT),
    )

    coordinator = MyJPSCoordinator(hass, client, entry)
    await coordinator.async_config_entry_first_refresh()

    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload_entry))

    # Schedule optional nightly Deye Cloud sync at 12:15 AM local HA time (only once globally).
    if f"{DOMAIN}_nightly_deye_unsub" not in hass.data:
        async def _run_nightly_sync(_now: Any) -> None:
            try:
                await async_run_nightly_deye_sync(hass, async_get_clientsession(hass))
            except Exception:  # pylint: disable=broad-except
                pass

        hass.data[f"{DOMAIN}_nightly_deye_unsub"] = async_track_time_change(
            hass, _run_nightly_sync, hour=0, minute=15, second=0
        )
    return True


async def _async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Reload entry when options are updated (skip for live UI-only mode switches)."""
    skip_reload: set[str] | None = hass.data.get(f"{DOMAIN}_skip_reload")
    if skip_reload and entry.entry_id in skip_reload:
        skip_reload.discard(entry.entry_id)
        return
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a config entry and clean up shared assets when none remain."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        domain_data = hass.data.get(DOMAIN)
        if domain_data is not None:
            domain_data.pop(entry.entry_id, None)
            if not domain_data:
                unsub = hass.data.pop(f"{DOMAIN}_nightly_deye_unsub", None)
                if callable(unsub):
                    unsub()
                for svc in (
                    SERVICE_GET_USAGE_HISTORY,
                    SERVICE_GET_METER_STATUS_DETAILS,
                    SERVICE_MARK_NOTIFICATION_READ,
                    SERVICE_REFRESH,
                    SERVICE_GET_SOLAR_CONFIG,
                    SERVICE_GET_SOLAR_BACKFILL,
                    SERVICE_REPARSE_BILLS,
                    SERVICE_SET_MONTHLY_MODE,
                    SERVICE_SYNC_DEYE_NOW,
                    SERVICE_DISABLE_DEYE_SYNC,
                ):
                    if hass.services.has_service(DOMAIN, svc):
                        hass.services.async_remove(DOMAIN, svc)
                _sync_sidebar_panel(hass, False)
    return unload_ok
