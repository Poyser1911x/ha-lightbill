"""Shared lightweight stubs & module loader for running unit tests without Home Assistant."""

from __future__ import annotations

import importlib.util
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PKG_DIR = ROOT / "custom_components" / "lightbill"


class FakeStore:
    """In-memory replacement for Home Assistant's persistent Store."""

    def __init__(self, _hass=None, _version=1, key="default"):
        self.key = key
        self.saved = None

    async def async_load(self):
        return self.saved

    async def async_save(self, data):
        self.saved = data


def install_ha_stubs() -> None:
    """Register minimal aiohttp and homeassistant module stubs."""
    names = (
        "aiohttp",
        "homeassistant",
        "homeassistant.config_entries",
        "homeassistant.core",
        "homeassistant.exceptions",
        "homeassistant.helpers",
        "homeassistant.helpers.aiohttp_client",
        "homeassistant.helpers.storage",
        "homeassistant.helpers.update_coordinator",
    )
    for name in names:
        if name not in sys.modules:
            sys.modules[name] = types.ModuleType(name)

    sys.modules["aiohttp"].ClientTimeout = lambda **kw: kw
    sys.modules["aiohttp"].ClientSession = object
    sys.modules["homeassistant.config_entries"].ConfigEntry = object
    sys.modules["homeassistant.core"].HomeAssistant = object
    sys.modules["homeassistant.exceptions"].ConfigEntryAuthFailed = Exception
    sys.modules["homeassistant.exceptions"].HomeAssistantError = Exception
    sys.modules["homeassistant.helpers.aiohttp_client"].async_get_clientsession = lambda _h: None
    sys.modules["homeassistant.helpers.storage"].Store = FakeStore
    sys.modules["homeassistant.helpers.update_coordinator"].DataUpdateCoordinator = type(
        "DataUpdateCoordinator",
        (),
        {"__class_getitem__": classmethod(lambda cls, _item: cls)},
    )
    sys.modules["homeassistant.helpers.update_coordinator"].UpdateFailed = Exception

    # Ensure relative imports inside loaded modules resolve without running __init__.py
    pkg_name = "custom_components.lightbill"
    if "custom_components" not in sys.modules:
        cc = types.ModuleType("custom_components")
        cc.__path__ = [str(ROOT / "custom_components")]
        sys.modules["custom_components"] = cc
    if pkg_name not in sys.modules:
        pkg = types.ModuleType(pkg_name)
        pkg.__path__ = [str(PKG_DIR)]
        sys.modules[pkg_name] = pkg


def load_module(mod_name: str):
    """Load custom_components.lightbill.<mod_name> without executing package __init__.py."""
    install_ha_stubs()
    full_name = f"custom_components.lightbill.{mod_name}"
    if full_name in sys.modules:
        return sys.modules[full_name]
    path = PKG_DIR / f"{mod_name}.py"
    spec = importlib.util.spec_from_file_location(full_name, path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[full_name] = module
    assert spec and spec.loader
    spec.loader.exec_module(module)
    return module
