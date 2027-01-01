/**
 * Built-in LightBill Sidebar Panel for Home Assistant (v3.1.0)
 *
 * Automatically discovers every MyJPS account from `hass.states` and renders
 * a responsive dashboard grid of <lightbill-card> components with the official
 * JPS default theme plus curated color schemes in a hover-friendly `>` menu.
 */

import "./lightbill-card.js?v=3.1.0";
import "./lightbill-combined-card.js?v=3.1.0";
import "./lightbill-outage-map.js?v=3.1.0";

const THEME_GROUPS = [
  {
    id: "jps-official",
    label: "Default",
    themes: ["jps", "jpsDark"],
  },
  {
    id: "dark-sig",
    label: "Dark Signature",
    themes: ["midnight", "tokyoNight", "catppuccin", "dracula"],
  },
  {
    id: "light-airy",
    label: "Light & Airy",
    themes: ["light", "solarizedLight", "rosePetal", "nordSnow"],
  },
  {
    id: "bold",
    label: "Bold & Saturated",
    themes: ["emeraldMatrix", "royalCobalt", "sunsetEmber", "synthwave"],
  },
  {
    id: "minimal",
    label: "Minimal & Editorial",
    themes: ["espresso", "graphiteGold", "slatePaper", "paperInk"],
  },
];

const THEMES = {
  jps: {
    label: "Light",
    bg: "#f2f6fb", header: "#ffffff", card: "#ffffff", text: "#1b2845", muted: "#5a6d85",
    border: "rgba(27, 40, 69, 0.12)", accent1: "#ffd100", accent2: "#00aeef",
    ok: "#0284c7", okBg: "rgba(0, 174, 239, 0.12)", okBd: "rgba(0, 174, 239, 0.32)",
    btnBg: "rgba(255, 209, 0, 0.22)", btnBd: "rgba(234, 179, 8, 0.55)",
  },
  jpsDark: {
    label: "Dark",
    bg: "#0e172a", header: "#16233d", card: "#1b2845", text: "#f8fafc", muted: "#94a9c9",
    border: "rgba(255, 209, 0, 0.22)", accent1: "#ffd100", accent2: "#00aeef",
    ok: "#00aeef", okBg: "rgba(0, 174, 239, 0.15)", okBd: "rgba(0, 174, 239, 0.38)",
    btnBg: "rgba(255, 209, 0, 0.18)", btnBd: "rgba(255, 209, 0, 0.5)",
  },
  midnight: {
    label: "Midnight Teal",
    bg: "#0d1117", header: "#161b22", card: "#161d26", text: "#e6edf3", muted: "#8b9bb0",
    border: "rgba(148, 163, 184, 0.16)", accent1: "#3cd2a5", accent2: "#4e9cff",
    ok: "#3cd2a5", okBg: "rgba(60, 210, 165, 0.14)", okBd: "rgba(60, 210, 165, 0.32)",
    btnBg: "rgba(78, 156, 255, 0.14)", btnBd: "rgba(78, 156, 255, 0.4)",
  },
  tokyoNight: {
    label: "Tokyo Night",
    bg: "#16161e", header: "#1a1b26", card: "#1f2335", text: "#c0caf5", muted: "#7982a9",
    border: "rgba(122, 162, 247, 0.22)", accent1: "#7aa2f7", accent2: "#bb9af7",
    ok: "#9ece6a", okBg: "rgba(158, 206, 106, 0.14)", okBd: "rgba(158, 206, 106, 0.35)",
    btnBg: "rgba(122, 162, 247, 0.16)", btnBd: "rgba(122, 162, 247, 0.42)",
  },
  catppuccin: {
    label: "Catppuccin Mocha",
    bg: "#181825", header: "#1e1e2e", card: "#242437", text: "#cdd6f4", muted: "#9399b2",
    border: "rgba(203, 166, 247, 0.2)", accent1: "#cba6f7", accent2: "#fab387",
    ok: "#a6e3a1", okBg: "rgba(166, 227, 161, 0.14)", okBd: "rgba(166, 227, 161, 0.34)",
    btnBg: "rgba(250, 179, 135, 0.15)", btnBd: "rgba(250, 179, 135, 0.42)",
  },
  dracula: {
    label: "Dracula",
    bg: "#1e1f29", header: "#282a36", card: "#2d303e", text: "#f8f8f2", muted: "#9ea5c2",
    border: "rgba(189, 147, 249, 0.24)", accent1: "#ff79c6", accent2: "#8be9fd",
    ok: "#50fa7b", okBg: "rgba(80, 250, 123, 0.14)", okBd: "rgba(80, 250, 123, 0.34)",
    btnBg: "rgba(189, 147, 249, 0.18)", btnBd: "rgba(189, 147, 249, 0.45)",
  },
  light: {
    label: "Clean Light",
    bg: "#f1f5f9", header: "#ffffff", card: "#ffffff", text: "#0f172a", muted: "#64748b",
    border: "rgba(15, 23, 42, 0.12)", accent1: "#10b981", accent2: "#0284c7",
    ok: "#059669", okBg: "rgba(16, 185, 129, 0.12)", okBd: "rgba(16, 185, 129, 0.32)",
    btnBg: "rgba(2, 132, 199, 0.1)", btnBd: "rgba(2, 132, 199, 0.35)",
  },
  solarizedLight: {
    label: "Solarized Light",
    bg: "#eee8d5", header: "#fdf6e3", card: "#fdf6e3", text: "#073642", muted: "#657b83",
    border: "rgba(7, 54, 66, 0.14)", accent1: "#2aa198", accent2: "#cb4b16",
    ok: "#859900", okBg: "rgba(133, 153, 0, 0.12)", okBd: "rgba(133, 153, 0, 0.32)",
    btnBg: "rgba(38, 139, 210, 0.12)", btnBd: "rgba(38, 139, 210, 0.38)",
  },
  rosePetal: {
    label: "Rose Petal",
    bg: "#fbe9ee", header: "#fff6f8", card: "#ffffff", text: "#3f1d28", muted: "#8c5c6c",
    border: "rgba(190, 24, 93, 0.15)", accent1: "#e11d48", accent2: "#f59e0b",
    ok: "#0d9488", okBg: "rgba(13, 148, 136, 0.12)", okBd: "rgba(13, 148, 136, 0.3)",
    btnBg: "rgba(225, 29, 72, 0.1)", btnBd: "rgba(225, 29, 72, 0.34)",
  },
  nordSnow: {
    label: "Nord Snow",
    bg: "#e5e9f0", header: "#eceff4", card: "#f7f9fc", text: "#2e3440", muted: "#4c566a",
    border: "rgba(46, 52, 64, 0.14)", accent1: "#5e81ac", accent2: "#88c0d0",
    ok: "#4f8a5b", okBg: "rgba(79, 138, 91, 0.12)", okBd: "rgba(79, 138, 91, 0.3)",
    btnBg: "rgba(94, 129, 172, 0.14)", btnBd: "rgba(94, 129, 172, 0.38)",
  },
  emeraldMatrix: {
    label: "Emerald Matrix",
    bg: "#04120d", header: "#061b14", card: "#09261c", text: "#dcffe9", muted: "#6cb893",
    border: "rgba(16, 185, 129, 0.28)", accent1: "#10b981", accent2: "#a3e635",
    ok: "#34d399", okBg: "rgba(52, 211, 153, 0.16)", okBd: "rgba(52, 211, 153, 0.38)",
    btnBg: "rgba(16, 185, 129, 0.2)", btnBd: "rgba(16, 185, 129, 0.48)",
  },
  royalCobalt: {
    label: "Royal Cobalt",
    bg: "#08142e", header: "#0c1e45", card: "#102759", text: "#edf4ff", muted: "#8fb0e8",
    border: "rgba(56, 189, 248, 0.26)", accent1: "#38bdf8", accent2: "#fbbf24",
    ok: "#34d399", okBg: "rgba(52, 211, 153, 0.15)", okBd: "rgba(52, 211, 153, 0.36)",
    btnBg: "rgba(251, 191, 36, 0.18)", btnBd: "rgba(251, 191, 36, 0.46)",
  },
  sunsetEmber: {
    label: "Sunset Ember",
    bg: "#1b0c0a", header: "#26110e", card: "#331713", text: "#fff1ec", muted: "#d19c8e",
    border: "rgba(249, 115, 22, 0.26)", accent1: "#fb923c", accent2: "#ef4444",
    ok: "#fbbf24", okBg: "rgba(251, 191, 36, 0.15)", okBd: "rgba(251, 191, 36, 0.36)",
    btnBg: "rgba(249, 115, 22, 0.2)", btnBd: "rgba(249, 115, 22, 0.46)",
  },
  synthwave: {
    label: "Synthwave 84",
    bg: "#160926", header: "#1f0d36", card: "#2a1247", text: "#fdeeff", muted: "#c294d6",
    border: "rgba(244, 114, 182, 0.28)", accent1: "#f472b6", accent2: "#22d3ee",
    ok: "#22d3ee", okBg: "rgba(34, 211, 238, 0.16)", okBd: "rgba(34, 211, 238, 0.38)",
    btnBg: "rgba(244, 114, 182, 0.2)", btnBd: "rgba(244, 114, 182, 0.48)",
  },
  espresso: {
    label: "Warm Espresso",
    bg: "#1a120f", header: "#241915", card: "#2e201b", text: "#f7ede6", muted: "#bfa596",
    border: "rgba(217, 119, 6, 0.24)", accent1: "#d97706", accent2: "#f5e1c8",
    ok: "#84cc16", okBg: "rgba(132, 204, 22, 0.14)", okBd: "rgba(132, 204, 22, 0.34)",
    btnBg: "rgba(217, 119, 6, 0.18)", btnBd: "rgba(217, 119, 6, 0.44)",
  },
  graphiteGold: {
    label: "Graphite Gold",
    bg: "#0e0e0e", header: "#161616", card: "#1d1d1d", text: "#f5f3ef", muted: "#a6a095",
    border: "rgba(212, 175, 55, 0.26)", accent1: "#d4af37", accent2: "#f3e5ab",
    ok: "#d4af37", okBg: "rgba(212, 175, 55, 0.14)", okBd: "rgba(212, 175, 55, 0.36)",
    btnBg: "rgba(212, 175, 55, 0.16)", btnBd: "rgba(212, 175, 55, 0.42)",
  },
  slatePaper: {
    label: "Slate Paper",
    bg: "#dde3ea", header: "#edf1f5", card: "#f8fafc", text: "#1e293b", muted: "#475569",
    border: "rgba(30, 41, 59, 0.14)", accent1: "#4f46e5", accent2: "#0ea5e9",
    ok: "#059669", okBg: "rgba(5, 150, 105, 0.12)", okBd: "rgba(5, 150, 105, 0.3)",
    btnBg: "rgba(79, 70, 229, 0.11)", btnBd: "rgba(79, 70, 229, 0.36)",
  },
  paperInk: {
    label: "Paper Ink",
    bg: "#f4f1ea", header: "#faf9f6", card: "#ffffff", text: "#1c1917", muted: "#57534e",
    border: "rgba(28, 25, 23, 0.14)", accent1: "#c2410c", accent2: "#1c1917",
    ok: "#15803d", okBg: "rgba(21, 128, 61, 0.12)", okBd: "rgba(21, 128, 61, 0.3)",
    btnBg: "rgba(194, 65, 12, 0.1)", btnBd: "rgba(194, 65, 12, 0.36)",
  },
};

class MyJPSPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._cards = new Map();
    this._solarConfig = null;
    this._solarConfigLoaded = false;
    this._solarConfigLoading = false;
    this._retryTimer = null;
    this._retryAttempts = 0;
    this._autoRefreshedOnce = false;
    this._initialized = false;
    this._lastChipsHtml = "";
    this._alertsOpen = false;
    this._themeMenuOpen = false;
    this._activeGroup = null;
    try {
      const saved = localStorage.getItem("lightbill_theme");
      this._themeId = saved && THEMES[saved] ? saved : "jps";
    } catch (_e) {
      this._themeId = "jps";
    }
  }

  _icon(name, size = 15) {
    const paths = {
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      shieldCheck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/>',
      alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
      palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
      check: '<polyline points="20 6 9 17 4 12"/>',
      chevRight: '<polyline points="9 18 15 12 9 6"/>',
      menu: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>',
      refresh: '<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/>',
      info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    };
    return `<svg class="lucide" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
  }

  _applyTheme(id) {
    const t = THEMES[id] || THEMES.jps;
    this._themeId = THEMES[id] ? id : "jps";
    try {
      localStorage.setItem("lightbill_theme", this._themeId);
    } catch (_e) {
      // ignore storage errors
    }
    const vars = {
      "--primary-background-color": t.bg,
      "--app-header-background-color": t.header,
      "--card-background-color": t.card,
      "--ha-card-background": t.card,
      "--primary-text-color": t.text,
      "--secondary-text-color": t.muted,
      "--divider-color": t.border,
      "--mj-accent-1": t.accent1,
      "--mj-accent-2": t.accent2,
      "--mj-ok": t.ok,
      "--mj-ok-bg": t.okBg,
      "--mj-ok-bd": t.okBd,
      "--mj-btn-bg": t.btnBg,
      "--mj-btn-bd": t.btnBd,
    };
    for (const [k, v] of Object.entries(vars)) {
      this.style.setProperty(k, v);
    }
    this.shadowRoot.querySelectorAll(".theme-opt").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === this._themeId);
    });
    const activeLabel = this.shadowRoot.getElementById("activeThemeLabel");
    if (activeLabel) activeLabel.textContent = t.label;
    const bgHex = String(t.bg || "").replace("#", "");
    const isDark =
      bgHex.length === 6 &&
      (parseInt(bgHex.slice(0, 2), 16) * 299 +
        parseInt(bgHex.slice(2, 4), 16) * 587 +
        parseInt(bgHex.slice(4, 6), 16) * 114) /
        1000 <
        128;
    const brandLogo = this.shadowRoot.getElementById("brandLogo");
    if (brandLogo) {
      brandLogo.src = isDark
        ? "/lightbill_static/dark_icon.png?v=3.1.0"
        : "/lightbill_static/icon.png?v=3.1.0";
    }
    this.style.setProperty("--mj-warn-fg", isDark ? "#fbbf24" : "#b45309");
    this.style.setProperty("--mj-warn-bg", isDark ? "rgba(255,176,32,0.14)" : "rgba(245,158,11,0.14)");
    this.style.setProperty("--mj-warn-bd", isDark ? "rgba(255,176,32,0.35)" : "rgba(217,119,6,0.42)");
    const outageMap = this.shadowRoot.getElementById("outageMap");
    if (outageMap && bgHex.length === 6) {
      outageMap.isDark = isDark;
    }
  }

  disconnectedCallback() {
    if (this._retryTimer) {
      clearTimeout(this._retryTimer);
      this._retryTimer = null;
    }
  }

  _scheduleStartupRetry() {
    if (this._retryTimer || this._retryAttempts >= 12) return;
    this._retryTimer = setTimeout(async () => {
      this._retryTimer = null;
      this._retryAttempts += 1;
      // After 2 failed checks (~5s), trigger one automatic backend refresh
      if (this._retryAttempts === 2 && !this._autoRefreshedOnce && this._hass?.callService) {
        this._autoRefreshedOnce = true;
        try {
          await this._hass.callService("lightbill", "refresh", {});
        } catch (_err) {
          // Integration may still be finishing startup; keep retrying
        }
      }
      this._updateSummary();
      this._syncCards();
    }, 2500);
  }

  _clearStartupRetry() {
    if (this._retryTimer) {
      clearTimeout(this._retryTimer);
      this._retryTimer = null;
    }
    this._retryAttempts = 0;
  }

  _isValidNumberState(ent) {
    if (!ent) return false;
    const raw = String(ent.state ?? "").trim().toLowerCase();
    if (!raw || raw === "unknown" || raw === "unavailable") return false;
    return Number.isFinite(Number(raw));
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._initialized) {
      this._initLayout();
      this._applyTheme(this._themeId);
      this._initialized = true;
    }
    this._updateSummary();
    this._syncCards();
  }

  set narrow(narrow) {
    this._narrow = Boolean(narrow);
    this.toggleAttribute("narrow", this._narrow);
  }

  _discoverAccounts() {
    const found = [];
    const states = this._hass?.states || {};
    for (const [eid, st] of Object.entries(states)) {
      if (
        eid.startsWith("sensor.") &&
        eid.endsWith("_service_status") &&
        st?.attributes?.account_number
      ) {
        const prefix = eid.replace(/_service_status$/, "");
        const acctNum = String(st.attributes.account_number);
        const meterNum = st.attributes.meter_number ? `Meter ${st.attributes.meter_number}` : "";
        const friendly = (st.attributes.friendly_name || "").replace(/\s*Service Status$/i, "").trim();
        found.push({
          prefix,
          accountNumber: acctNum,
          title: friendly || `JPS Account ${acctNum}`,
          subtitle: meterNum,
        });
      }
    }
    found.sort((a, b) => a.accountNumber.localeCompare(b.accountNumber));
    return found;
  }

  _initLayout() {
    const groupsHtml = THEME_GROUPS.map((g) => {
      const sample = THEMES[g.themes[0]];
      const sample2 = THEMES[g.themes[1]] || sample;
      const itemsHtml = g.themes
        .map((id) => {
          const t = THEMES[id];
          return `
            <button class="theme-opt ${id === this._themeId ? "active" : ""}" data-theme="${id}">
              <span class="swatch" style="background:linear-gradient(135deg, ${t.accent1}, ${t.accent2})"></span>
              <span class="theme-name">${t.label}</span>
              <span class="theme-check">${this._icon("check", 13)}</span>
            </button>`;
        })
        .join("");
      return `
        <div class="group-row" data-group="${g.id}">
          <span class="group-dots">
            <span class="dot-sm" style="background:${sample.accent1}"></span>
            <span class="dot-sm" style="background:${sample2.accent2}"></span>
          </span>
          <span class="group-label">${g.label}</span>
          ${this._icon("chevRight", 13)}
          <div class="submenu"><div class="submenu-inner">${itemsHtml}</div></div>
        </div>
      `;
    }).join("");

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          min-height: 100vh;
          background: var(--primary-background-color, #0d1117);
          color: var(--primary-text-color, #e6edf3);
          font-family: var(--paper-font-body1_-_font-family, system-ui, sans-serif);
          transition: background 0.25s ease, color 0.25s ease;
        }
        @supports (background: color-mix(in srgb, red 50%, blue)) {
          :host {
            background:
              radial-gradient(ellipse 80% 45% at 15% 0%, color-mix(in srgb, var(--mj-accent-1, #3cd2a5) 14%, transparent), transparent 65%),
              radial-gradient(ellipse 70% 40% at 88% 0%, color-mix(in srgb, var(--mj-accent-2, #4e9cff) 14%, transparent), transparent 65%),
              var(--primary-background-color, #0d1117);
          }
        }
        .lucide { flex-shrink: 0; vertical-align: middle; }
        @keyframes modalFadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modalPop {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .topbar {
          position: sticky; top: 0; z-index: 65;
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
          gap: 12px;
          padding: 16px 36px;
          background: var(--app-header-background-color, #161b22);
          backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--divider-color, rgba(148,163,184,0.16));
          transition: background 0.25s ease;
        }
        @supports (background: color-mix(in srgb, red 50%, blue)) {
          .topbar {
            background: color-mix(in srgb, var(--app-header-background-color, #161b22) 84%, transparent);
          }
        }
        .brand { display: flex; align-items: center; gap: 12px; }
        .menu-btn {
          display: none;
          align-items: center; justify-content: center;
          width: 38px; height: 38px; border-radius: 10px;
          background: rgba(148,163,184,0.1);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.2));
          color: var(--primary-text-color);
          cursor: pointer; flex-shrink: 0;
          transition: background 0.14s ease, transform 0.1s ease;
        }
        .menu-btn:hover { background: rgba(148,163,184,0.2); }
        .menu-btn:active { transform: scale(0.94); }
        :host([narrow]) .menu-btn { display: inline-flex; }
        @media (max-width: 1024px) {
          .menu-btn { display: inline-flex; }
        }
        .brand-logo {
          width: 52px; height: 52px;
          object-fit: contain; flex-shrink: 0;
          border-radius: 0;
          box-shadow: none;
          background: transparent;
        }
        .brand h1 { margin: 0; font-size: 1.32rem; font-weight: 700; letter-spacing: -0.02em; color: var(--primary-text-color); }
        .brand .sub { font-size: 0.82rem; color: var(--secondary-text-color); }
        .right-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
        .chips { display: flex; flex-wrap: wrap; gap: 10px; }
        .chip {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 7px 14px; border-radius: 999px;
          background: rgba(148,163,184,0.1);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.2));
          font-size: 0.8rem; font-weight: 600;
          color: var(--primary-text-color);
        }
        button.chip { cursor: pointer; font-family: inherit; transition: filter 0.14s ease, transform 0.1s ease; }
        button.chip:hover { filter: brightness(1.16); }
        button.chip:active { transform: scale(0.96); }
        button.chip:disabled { opacity: 0.65; cursor: wait; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinning svg { animation: spin 0.8s linear infinite; }
        .chip strong { color: var(--primary-text-color); }
        .chip.warn { background: var(--mj-warn-bg, rgba(245,158,11,0.14)); border-color: var(--mj-warn-bd, rgba(217,119,6,0.42)); color: var(--mj-warn-fg, #b45309); }
        .chip.ok { background: var(--mj-ok-bg, rgba(60,210,165,0.14)); border-color: var(--mj-ok-bd, rgba(60,210,165,0.35)); color: var(--mj-ok, #3cd2a5); }

        [data-tip] { position: relative; }
        [data-tip]::after {
          content: attr(data-tip);
          position: absolute;
          top: calc(100% + 9px);
          left: 50%;
          transform: translateX(-50%) translateY(-4px);
          background: rgba(15, 23, 42, 0.96);
          color: #f8fafc;
          border: 1px solid rgba(148, 163, 184, 0.24);
          border-radius: 10px;
          padding: 6px 11px;
          font-size: 0.72rem;
          font-weight: 600;
          line-height: 1.3;
          white-space: nowrap;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.34);
          pointer-events: none;
          opacity: 0;
          z-index: 80;
          transition: opacity 0.16s ease, transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
        }
        [data-tip]::before {
          content: "";
          position: absolute;
          top: calc(100% + 4px);
          left: 50%;
          transform: translateX(-50%) translateY(-4px) rotate(45deg);
          width: 9px;
          height: 9px;
          background: rgba(15, 23, 42, 0.96);
          border-left: 1px solid rgba(148, 163, 184, 0.24);
          border-top: 1px solid rgba(148, 163, 184, 0.24);
          pointer-events: none;
          opacity: 0;
          z-index: 81;
          transition: opacity 0.16s ease, transform 0.16s cubic-bezier(0.22, 1, 0.36, 1);
        }
        [data-tip]:hover::after,
        [data-tip]:hover::before,
        [data-tip]:focus-visible::after,
        [data-tip]:focus-visible::before {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }
        [data-tip]:hover::before,
        [data-tip]:focus-visible::before {
          transform: translateX(-50%) translateY(0) rotate(45deg);
        }
        [data-tip].tip-right::after { left: auto; right: 0; transform: translateY(-4px); }
        [data-tip].tip-right::before { left: auto; right: 16px; transform: translateY(-4px) rotate(45deg); }
        [data-tip].tip-right:hover::after,
        [data-tip].tip-right:focus-visible::after { transform: translateY(0); }
        [data-tip].tip-right:hover::before,
        [data-tip].tip-right:focus-visible::before { transform: translateY(0) rotate(45deg); }
        [data-tip].tip-left::after { left: 0; transform: translateY(-4px); }
        [data-tip].tip-left::before { left: 14px; transform: translateY(-4px) rotate(45deg); }
        [data-tip].tip-left:hover::after,
        [data-tip].tip-left:focus-visible::after { transform: translateY(0); }
        [data-tip].tip-left:hover::before,
        [data-tip].tip-left:focus-visible::before { transform: translateY(0) rotate(45deg); }
        @media (hover: none), (max-width: 768px) {
          [data-tip]::after,
          [data-tip]::before { display: none !important; }
        }

        .theme-wrap { position: relative; }
        .theme-menu {
          position: absolute; right: 0; top: calc(100% + 8px); z-index: 50;
          width: 224px; padding: 6px;
          background: var(--card-background-color, #161d26);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.22));
          border-radius: 14px;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.35);
          animation: modalPop 0.16s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .theme-menu.flip-right { right: auto; left: 0; }
        .theme-menu[hidden] { display: none; }
        .theme-menu-head {
          padding: 6px 10px 8px; font-size: 0.7rem; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.05em;
          color: var(--secondary-text-color);
          border-bottom: 1px solid var(--divider-color, rgba(148,163,184,0.14));
          margin-bottom: 4px;
          display: flex; justify-content: space-between;
        }
        .group-row {
          position: relative; display: flex; align-items: center; gap: 9px;
          padding: 9px 10px; border-radius: 9px; cursor: pointer;
          font-size: 0.82rem; font-weight: 600;
          color: var(--primary-text-color);
          transition: background 0.12s ease;
        }
        .group-row:hover, .group-row.open { background: rgba(148,163,184,0.14); }
        .group-dots { display: inline-flex; align-items: center; }
        .dot-sm { width: 10px; height: 10px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.25); }
        .dot-sm + .dot-sm { margin-left: -4px; }
        .group-label { flex: 1; }
        .submenu {
          display: none; position: absolute; right: 100%; top: -6px;
          padding-right: 10px;
          background: transparent;
          z-index: 60;
        }
        .submenu.flip-right { right: auto; left: 100%; padding-right: 0; padding-left: 10px; }
        .submenu.inline-sub { position: static; width: 100%; padding: 0; margin-top: 6px; }
        .submenu.inline-sub .submenu-inner { width: 100%; box-shadow: none; }
        .group-row.has-inline-sub { flex-wrap: wrap; }
        .submenu-inner {
          width: 214px; padding: 6px;
          background: var(--card-background-color, #161d26);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.22));
          border-radius: 14px;
          box-shadow: 0 18px 42px rgba(0, 0, 0, 0.4);
          animation: modalPop 0.14s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .group-row:hover > .submenu, .group-row.open > .submenu { display: block; }
        @media (max-width: 768px) {
          .submenu { position: static; width: 100%; padding: 0; margin-top: 6px; }
          .submenu-inner { width: 100%; box-shadow: none; }
          .group-row { flex-wrap: wrap; }
        }
        .theme-opt {
          width: 100%; display: flex; align-items: center; gap: 10px;
          padding: 8px 10px; border: none; border-radius: 9px;
          background: transparent; color: var(--primary-text-color);
          font-size: 0.8rem; font-weight: 600; font-family: inherit;
          cursor: pointer; text-align: left;
          transition: background 0.12s ease;
        }
        .theme-opt:hover { background: rgba(148,163,184,0.12); }
        .theme-opt.active { background: rgba(148,163,184,0.16); }
        .swatch { width: 16px; height: 16px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.22); }
        .theme-name { flex: 1; }
        .theme-check { opacity: 0; color: var(--mj-accent-1, #3cd2a5); display: inline-flex; }
        .theme-opt.active .theme-check { opacity: 1; }

        .alerts-backdrop {
          position: fixed; inset: 0; z-index: 100;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);
          display: flex; align-items: flex-start; justify-content: center;
          padding: 72px 16px 24px;
          animation: modalFadeIn 0.18s ease both;
        }
        .alerts-backdrop[hidden] { display: none; }
        .alerts-modal {
          width: 100%; max-width: 560px; max-height: 75vh;
          display: flex; flex-direction: column;
          background: var(--card-background-color, #161d26);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.22));
          border-radius: 16px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
          overflow: hidden;
          animation: modalPop 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .alerts-head {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 18px;
          border-bottom: 1px solid var(--divider-color, rgba(148,163,184,0.16));
        }
        .alerts-head h2 { display: inline-flex; align-items: center; gap: 8px; margin: 0; font-size: 1rem; font-weight: 700; }
        .alerts-close {
          display: inline-flex; align-items: center; gap: 4px;
          background: rgba(148,163,184,0.12); color: var(--primary-text-color);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.2));
          border-radius: 8px; padding: 5px 10px; font-size: 0.78rem; font-weight: 600;
          cursor: pointer;
        }
        .alerts-close:hover { background: rgba(148,163,184,0.22); }
        .alerts-list { overflow-y: auto; padding: 8px 18px 16px; }
        .alert-item {
          padding: 11px 12px; margin-top: 8px; border-radius: 12px;
          background: rgba(148,163,184,0.06);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.14));
        }
        .alert-item.unread {
          background: rgba(255,176,32,0.08);
          border-color: rgba(255,176,32,0.35);
          cursor: pointer;
        }
        .alert-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .alert-title { font-size: 0.84rem; font-weight: 700; }
        .alert-badge {
          font-size: 0.66rem; font-weight: 700; padding: 2px 7px; border-radius: 999px;
          background: rgba(255,176,32,0.18); color: #ffb020; white-space: nowrap;
        }
        .alert-msg { font-size: 0.79rem; color: var(--secondary-text-color); margin-top: 4px; line-height: 1.4; }
        .alert-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 7px; }
        .alert-date { font-size: 0.7rem; color: var(--secondary-text-color); opacity: 0.8; font-variant-numeric: tabular-nums; }
        .mark-read-btn {
          display: inline-flex; align-items: center; gap: 4px;
          background: rgba(255,176,32,0.14); color: #ffb020;
          border: 1px solid rgba(255,176,32,0.38);
          border-radius: 999px; padding: 3px 10px;
          font-size: 0.7rem; font-weight: 600; cursor: pointer;
          transition: background 0.14s ease, transform 0.1s ease;
        }
        .mark-read-btn:hover { background: rgba(255,176,32,0.24); }
        .mark-read-btn:active { transform: scale(0.95); }
        .mark-read-btn:disabled { opacity: 0.55; cursor: wait; }

        .wrap { max-width: 1840px; margin: 0 auto; padding: 28px 36px; }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(460px, 1fr));
          gap: 28px;
          align-items: start;
        }
        @media (max-width: 900px) {
          .topbar { padding: 14px 18px; }
          .wrap { padding: 18px; }
          .grid { grid-template-columns: 1fr; gap: 18px; }
        }
        .empty {
          padding: 40px 20px; text-align: center;
          color: var(--secondary-text-color);
          background: var(--card-background-color, #161d26);
          border: 1px solid var(--divider-color, rgba(148,163,184,0.16));
          border-radius: 14px;
        }
        .info-section { padding: 12px 14px; border-radius: 12px; background: rgba(148,163,184,0.07); border: 1px solid var(--divider-color, rgba(148,163,184,0.16)); }
        .info-section h3 { margin: 0 0 6px; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 6px; }
        .info-section p, .info-section li { margin: 0; font-size: 0.79rem; color: var(--secondary-text-color); line-height: 1.48; }
        .info-section ul { margin: 4px 0 0; padding-left: 16px; display: flex; flex-direction: column; gap: 4px; }
        .info-mode-pill { display: inline-flex; align-items: center; gap: 5px; font-size: 0.72rem; font-weight: 700; padding: 2px 9px; border-radius: 999px; background: rgba(16,185,129,0.14); color: #059669; border: 1px solid rgba(16,185,129,0.3); }
        .info-legend { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
        .info-tag { font-size: 0.7rem; font-weight: 600; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--divider-color, rgba(148,163,184,0.25)); background: rgba(148,163,184,0.1); color: var(--primary-text-color); }
        .info-tag.ok { background: rgba(16,185,129,0.14); color: #059669; border-color: rgba(16,185,129,0.3); }
        .info-tag.warn { background: var(--mj-warn-bg, rgba(245,158,11,0.14)); color: var(--mj-warn-fg, #b45309); border-color: var(--mj-warn-bd, rgba(217,119,6,0.42)); }
        .help-modal { max-width: 760px; }
        .help-shell { display: grid; grid-template-columns: 196px 1fr; min-height: 360px; max-height: 70vh; }
        .help-nav { display: flex; flex-direction: column; gap: 4px; padding: 14px 10px; border-right: 1px solid var(--divider-color, rgba(148,163,184,0.16)); background: rgba(148,163,184,0.04); }
        .help-tab { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border: 1px solid transparent; border-radius: 10px; background: transparent; color: var(--secondary-text-color); font-family: inherit; font-size: 0.8rem; font-weight: 600; cursor: pointer; text-align: left; transition: all 0.14s ease; }
        .help-tab:hover { background: rgba(148,163,184,0.1); color: var(--primary-text-color); }
        .help-tab.active { background: var(--card-background-color, #1e293b); color: var(--primary-text-color); border-color: var(--divider-color, rgba(148,163,184,0.22)); box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
        .help-content { padding: 20px 22px; overflow-y: auto; display: flex; flex-direction: column; gap: 14px; }
        .help-h { margin: 0; font-size: 1rem; font-weight: 700; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .help-p { margin: 0; font-size: 0.82rem; color: var(--secondary-text-color); line-height: 1.55; }
        .help-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .help-card { padding: 14px; border-radius: 12px; border: 1px solid var(--divider-color, rgba(148,163,184,0.18)); background: rgba(148,163,184,0.05); display: flex; flex-direction: column; gap: 6px; }
        .help-card.active { border-color: rgba(16,185,129,0.45); background: rgba(16,185,129,0.06); }
        .help-card-title { font-size: 0.84rem; font-weight: 700; color: var(--primary-text-color); display: flex; align-items: center; justify-content: space-between; gap: 6px; }
        .help-badge-list { display: flex; flex-direction: column; gap: 8px; }
        .help-badge-row { display: grid; grid-template-columns: 148px 1fr; gap: 12px; align-items: center; padding: 9px 12px; border-radius: 10px; border: 1px solid var(--divider-color, rgba(148,163,184,0.14)); background: rgba(148,163,184,0.04); font-size: 0.8rem; color: var(--secondary-text-color); line-height: 1.42; }
        .help-badge-row > .info-tag { justify-self: start; white-space: nowrap; }
        .help-note { padding: 12px 14px; border-radius: 11px; border: 1px solid var(--divider-color, rgba(148,163,184,0.16)); background: rgba(148,163,184,0.06); font-size: 0.79rem; color: var(--secondary-text-color); line-height: 1.5; }
        @media (max-width: 640px) {
          .help-shell { grid-template-columns: 1fr; min-height: 0; }
          .help-nav { flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid var(--divider-color, rgba(148,163,184,0.16)); padding: 10px; }
          .help-tab { white-space: nowrap; flex-shrink: 0; }
          .help-grid-2 { grid-template-columns: 1fr; }
          .help-badge-row { grid-template-columns: 1fr; gap: 5px; }
        }
        .settings-modal { max-width: 580px; }
        .set-card { padding: 13px 15px; border-radius: 13px; background: rgba(148,163,184,0.07); border: 1px solid var(--divider-color, rgba(148,163,184,0.16)); display: flex; flex-direction: column; gap: 10px; }
        .set-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
        .set-title { margin: 0; font-size: 0.87rem; font-weight: 700; color: var(--primary-text-color); }
        .set-desc { margin: 2px 0 0; font-size: 0.76rem; color: var(--secondary-text-color); line-height: 1.42; }
        .seg-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: rgba(148,163,184,0.1); padding: 4px; border-radius: 11px; border: 1px solid var(--divider-color, rgba(148,163,184,0.18)); }
        .seg-btn { border: none; border-radius: 8px; padding: 9px 10px; background: transparent; color: var(--secondary-text-color); font-family: inherit; font-size: 0.78rem; font-weight: 700; cursor: pointer; text-align: center; transition: all 0.15s ease; display: flex; flex-direction: column; gap: 2px; align-items: center; }
        .seg-btn .seg-sub { font-size: 0.67rem; font-weight: 500; opacity: 0.78; }
        .seg-btn.active { background: var(--card-background-color, #1e293b); color: var(--primary-text-color); box-shadow: 0 2px 6px rgba(0,0,0,0.16); }
        .seg-btn:disabled { opacity: 0.55; cursor: wait; }
        .set-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .set-stat { padding: 8px 6px; border-radius: 10px; background: rgba(148,163,184,0.09); text-align: center; border: 1px solid var(--divider-color, rgba(148,163,184,0.14)); }
        .set-stat .num { font-size: 0.96rem; font-weight: 800; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
        .set-stat .lbl { font-size: 0.66rem; color: var(--secondary-text-color); margin-top: 1px; text-transform: uppercase; letter-spacing: 0.04em; }
        .set-stat.ok .num { color: #059669; }
        .set-stat.warn .num { color: #d97706; }
        .set-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        .set-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 999px; border: 1px solid var(--mj-btn-bd, rgba(148,163,184,0.28)); background: var(--mj-btn-bg, rgba(148,163,184,0.12)); color: var(--primary-text-color); font-family: inherit; font-size: 0.76rem; font-weight: 600; cursor: pointer; text-decoration: none; transition: transform 0.1s ease, background 0.15s ease; }
        .set-btn:hover { background: rgba(148,163,184,0.22); }
        .set-btn:active { transform: scale(0.97); }
        .set-btn:disabled { opacity: 0.55; cursor: wait; }
        .set-btn.primary { background: rgba(16,185,129,0.15); border-color: rgba(16,185,129,0.4); color: #059669; }
        .set-btn.primary:hover { background: rgba(16,185,129,0.24); }
        .set-kv { font-size: 0.76rem; color: var(--secondary-text-color); display: flex; flex-wrap: wrap; gap: 6px 16px; }
        .set-kv strong { color: var(--primary-text-color); }
        .set-status { font-size: 0.75rem; font-weight: 600; color: #059669; min-height: 16px; }
        .set-status.err { color: #ef4444; }
        .panel-footer {
          text-align: center;
          margin: 8px 36px 0;
          padding: 18px 20px 28px;
          border-top: 1px solid var(--divider-color, rgba(148,163,184,0.14));
          font-size: 0.78rem;
          color: var(--secondary-text-color);
          opacity: 0.85;
        }
        .panel-footer a {
          color: var(--mj-accent-2, #4e9cff);
          text-decoration: none;
          font-weight: 600;
        }
        .panel-footer a:hover { text-decoration: underline; }
      </style>
      <div class="topbar">
        <div class="brand">
          <button class="menu-btn tip-left" id="btnMenu" aria-label="Open menu" data-tip="Toggle sidebar">
            ${this._icon("menu", 20)}
          </button>
          <img class="brand-logo" id="brandLogo" src="/lightbill_static/icon.png?v=3.1.0" alt="LightBill" />
          <div>
            <h1>LightBill Energy Dashboard</h1>
            <div class="sub">Auto-discovered accounts, live usage, billing &amp; meter checks</div>
          </div>
        </div>
        <div class="right-bar">
          <div class="chips" id="chips"></div>
          <button class="chip" id="btnInfo" data-tip="How numbers, bills &amp; savings work">${this._icon("info", 14)}<span>Help</span></button>
          <button class="chip" id="btnSettings" data-tip="Customize charts, bills &amp; updates">${this._icon("settings", 14)}<span>Settings</span></button>
          <button class="chip" id="btnRefresh" data-tip="Refresh all LightBill sensors now">${this._icon("refresh", 14)}<span>Refresh</span></button>
          <div class="theme-wrap">
            <button class="chip tip-right" id="btnTheme" data-tip="Switch theme">${this._icon("palette", 14)}<span id="activeThemeLabel">Theme</span></button>
            <div class="theme-menu" id="themeMenu" hidden>
              <div class="theme-menu-head"><span>Themes</span></div>
              ${groupsHtml}
            </div>
          </div>
        </div>
      </div>
      <div class="wrap">
        <lightbill-combined-card id="combinedCard" hidden></lightbill-combined-card>
        <div class="grid" id="grid"></div>
        <lightbill-outage-map id="outageMap" hidden></lightbill-outage-map>
      </div>
      <footer class="panel-footer">
        Made by <strong>D. Poyser</strong> &middot; <a href="https://poyser.me" target="_blank" rel="noopener">poyser.me</a>
      </footer>
      <div class="alerts-backdrop" id="alertsBackdrop" hidden>
        <div class="alerts-modal" role="dialog" aria-label="LightBill Alerts">
          <div class="alerts-head">
            <h2>${this._icon("bell", 16)}LightBill Alerts</h2>
            <button class="alerts-close" id="alertsClose">${this._icon("x", 13)}Close</button>
          </div>
          <div class="alerts-list" id="alertsList"></div>
        </div>
      </div>
      <div class="alerts-backdrop" id="infoBackdrop" hidden>
        <div class="alerts-modal help-modal" role="dialog" aria-label="Help & How It Works">
          <div class="alerts-head">
            <h2>${this._icon("info", 16)}Help &amp; How It Works</h2>
            <button class="alerts-close" id="infoClose">${this._icon("x", 13)}Close</button>
          </div>
          <div class="help-shell" id="infoBody"></div>
        </div>
      </div>
      <div class="alerts-backdrop" id="settingsBackdrop" hidden>
        <div class="alerts-modal settings-modal" role="dialog" aria-label="LightBill Settings">
          <div class="alerts-head">
            <h2>${this._icon("settings", 16)}Settings</h2>
            <button class="alerts-close" id="settingsClose">${this._icon("x", 13)}Close</button>
          </div>
          <div class="alerts-list" id="settingsBody"></div>
        </div>
      </div>
    `;

    const btnMenu = this.shadowRoot.getElementById("btnMenu");
    if (btnMenu) {
      btnMenu.addEventListener("click", () => {
        this.dispatchEvent(
          new CustomEvent("hass-toggle-menu", {
            bubbles: true,
            composed: true,
          })
        );
      });
    }

    const btnRefresh = this.shadowRoot.getElementById("btnRefresh");
    if (btnRefresh) {
      btnRefresh.addEventListener("click", async () => {
        if (btnRefresh.disabled || !this._hass) return;
        btnRefresh.disabled = true;
        btnRefresh.classList.add("spinning");
        const label = btnRefresh.querySelector("span");
        if (label) label.textContent = "Refreshing…";
        try {
          await this._hass.callService("lightbill", "refresh", {});
          this._solarConfigLoaded = false;
          await this._loadSolarConfig();
          const combined = this.shadowRoot.getElementById("combinedCard");
          if (combined && !combined.hidden && typeof combined._refreshData === "function") {
            combined._backfillLoaded = false;
            combined._lastFetchKey = "";
            combined._refreshData();
          }
          for (const card of this._cards.values()) {
            if (typeof card._refreshLiveChart === "function") {
              card._refreshLiveChart();
            }
          }
        } catch (_err) {
          // ignore transient refresh errors
        } finally {
          btnRefresh.disabled = false;
          btnRefresh.classList.remove("spinning");
          if (label) label.textContent = "Refresh";
        }
      });
    }

    const btnTheme = this.shadowRoot.getElementById("btnTheme");
    const themeMenu = this.shadowRoot.getElementById("themeMenu");
    if (btnTheme && themeMenu) {
      const positionThemeMenu = () => {
        themeMenu.classList.remove("flip-right");
        const btnRect = btnTheme.getBoundingClientRect();
        if (btnRect.right < 236 && window.innerWidth - btnRect.left > btnRect.right) {
          themeMenu.classList.add("flip-right");
        }
      };
      const positionSubmenu = (row) => {
        const sub = row.querySelector(".submenu");
        if (!sub) return;
        sub.classList.remove("flip-right", "inline-sub");
        row.classList.remove("has-inline-sub");
        if (window.innerWidth <= 768) {
          sub.classList.add("inline-sub");
          row.classList.add("has-inline-sub");
          return;
        }
        const rect = row.getBoundingClientRect();
        const spaceLeft = rect.left;
        const spaceRight = window.innerWidth - rect.right;
        if (spaceLeft < 228 && spaceRight >= 228) {
          sub.classList.add("flip-right");
        } else if (spaceLeft < 228 && spaceRight < 228) {
          sub.classList.add("inline-sub");
          row.classList.add("has-inline-sub");
        }
      };
      btnTheme.addEventListener("click", (e) => {
        e.stopPropagation();
        this._themeMenuOpen = !this._themeMenuOpen;
        themeMenu.hidden = !this._themeMenuOpen;
        if (this._themeMenuOpen) {
          positionThemeMenu();
        }
      });
      themeMenu.querySelectorAll(".group-row").forEach((row) => {
        row.addEventListener("mouseenter", () => positionSubmenu(row));
        row.addEventListener("click", (e) => {
          if (e.target.closest(".theme-opt")) return;
          e.stopPropagation();
          const wasOpen = row.classList.contains("open");
          themeMenu.querySelectorAll(".group-row").forEach((r) => r.classList.remove("open"));
          if (!wasOpen) {
            row.classList.add("open");
            positionSubmenu(row);
          }
        });
      });
      themeMenu.querySelectorAll(".theme-opt").forEach((opt) => {
        opt.addEventListener("click", (e) => {
          e.stopPropagation();
          this._applyTheme(opt.dataset.theme);
          this._themeMenuOpen = false;
          themeMenu.hidden = true;
          themeMenu.querySelectorAll(".group-row").forEach((r) => r.classList.remove("open"));
        });
      });
      this.shadowRoot.addEventListener("click", () => {
        if (this._themeMenuOpen) {
          this._themeMenuOpen = false;
          themeMenu.hidden = true;
          themeMenu.querySelectorAll(".group-row").forEach((r) => r.classList.remove("open"));
        }
      });
    }

    const backdrop = this.shadowRoot.getElementById("alertsBackdrop");
    const closeBtn = this.shadowRoot.getElementById("alertsClose");
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) this._toggleAlerts(false);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => this._toggleAlerts(false));
    }

    const btnInfo = this.shadowRoot.getElementById("btnInfo");
    const infoBackdrop = this.shadowRoot.getElementById("infoBackdrop");
    const infoClose = this.shadowRoot.getElementById("infoClose");
    if (btnInfo) {
      btnInfo.addEventListener("click", () => this._toggleInfo(true));
    }
    if (infoBackdrop) {
      infoBackdrop.addEventListener("click", (e) => {
        if (e.target === infoBackdrop) this._toggleInfo(false);
      });
    }
    if (infoClose) {
      infoClose.addEventListener("click", () => this._toggleInfo(false));
    }

    const btnSettings = this.shadowRoot.getElementById("btnSettings");
    const settingsBackdrop = this.shadowRoot.getElementById("settingsBackdrop");
    const settingsClose = this.shadowRoot.getElementById("settingsClose");
    if (btnSettings) {
      btnSettings.addEventListener("click", () => this._toggleSettings(true));
    }
    if (settingsBackdrop) {
      settingsBackdrop.addEventListener("click", (e) => {
        if (e.target === settingsBackdrop) this._toggleSettings(false);
      });
    }
    if (settingsClose) {
      settingsClose.addEventListener("click", () => this._toggleSettings(false));
    }
  }

  async _toggleSettings(open) {
    const backdrop = this.shadowRoot.getElementById("settingsBackdrop");
    const body = this.shadowRoot.getElementById("settingsBody");
    if (!backdrop || !body) return;
    if (!open) {
      backdrop.hidden = true;
      return;
    }
    backdrop.hidden = false;
    this._renderSettingsBody("Loading current stats…");
    // Refresh latest config + bill cache summary + backfill counts
    this._solarConfigLoaded = false;
    await this._loadSolarConfig();
    let bfDaily = 0;
    let bfMonthly = 0;
    if (this._solarConfig?.solar_energy_entity) {
      try {
        const bfResp = await this._hass.callWS({
          type: "call_service",
          domain: "lightbill",
          service: "get_solar_backfill",
          service_data: {},
          return_response: true,
        });
        const bf = bfResp?.response || {};
        bfDaily = Object.keys(bf.daily || {}).length;
        bfMonthly = Object.keys(bf.monthly || {}).length;
      } catch (_err) {
        // Optional backfill service unavailable
      }
    }
    this._backfillCounts = { daily: bfDaily, monthly: bfMonthly };
    this._renderSettingsBody("");
  }

  _renderSettingsBody(statusMsg = "", isErr = false) {
    const body = this.shadowRoot.getElementById("settingsBody");
    if (!body) return;
    const sc = this._solarConfig || {};
    const mode = sc.monthly_calc_mode || "calendar_match";
    const bs = sc.bill_cache_summary || { total: 0, actual: 0, estimated: 0, failed: 0 };
    const bf = this._backfillCounts || { daily: 0, monthly: 0 };
    const scanMin = sc.scan_interval || 60;
    const outagesOn = sc.enable_outages !== false;
    const solarEnt = sc.solar_energy_entity || "";

    const hasSolar = Boolean(solarEnt);
    const solarFriendly = hasSolar
      ? this._hass?.states?.[solarEnt]?.attributes?.friendly_name || solarEnt
      : "";
    const ds = sc.deye_sync || {};
    const syncEnabled = Boolean(ds.enabled);
    const syncStatusText = syncEnabled
      ? `On · 12:15 AM${ds.last_sync_status ? ` (${this._esc(ds.last_sync_status)})` : ""}`
      : "Off";
    const solarCardHtml = hasSolar
      ? `
      <div class="set-card">
        <div class="set-head">
          <div>
            <h3 class="set-title">Solar Data &amp; Past History</h3>
            <p class="set-desc">Combined solar tracking pulls from your Home Assistant energy sensor plus any past history you imported.</p>
          </div>
        </div>
        <div class="set-kv">
          <span>Solar sensor: <strong>${this._esc(solarFriendly)}</strong></span>
          <span>Saved history: <strong>${bf.daily} days · ${bf.monthly} months</strong></span>
          <span>Nightly auto-sync: <strong>${syncStatusText}</strong></span>
        </div>
        <div class="set-actions">
          ${syncEnabled ? `<button type="button" class="set-btn primary" id="btnSyncDeyeNow">${this._icon("refresh", 13)}Sync Solar Now</button>` : ""}
          <button type="button" class="set-btn" id="btnReloadSolar">${this._icon("refresh", 13)}Reload Solar Data</button>
          <a class="set-btn" href="/config/integrations/integration/lightbill" target="_self">${syncEnabled ? "Update Deye Sync →" : "Set Up Nightly Sync →"}</a>
          ${syncEnabled ? `<button type="button" class="set-btn" id="btnDisableDeyeSync">Disable Auto-Sync</button>` : ""}
        </div>
      </div>`
      : `
      <div class="set-card">
        <div class="set-head">
          <div>
            <h3 class="set-title">Solar Integration (Optional)</h3>
            <p class="set-desc">Have a solar inverter in Home Assistant? Connect it to view combined grid + solar usage and estimated savings.</p>
          </div>
        </div>
        <div class="set-actions">
          <a class="set-btn" href="/config/integrations/integration/lightbill" target="_self">Set Up Solar →</a>
        </div>
      </div>`;

    body.innerHTML = `
      <div class="set-card">
        <div class="set-head">
          <div>
            <h3 class="set-title">Monthly Chart Style</h3>
            <p class="set-desc">Pick how monthly bars are grouped. Changes update your charts right away and save automatically.</p>
          </div>
        </div>
        <div class="seg-toggle">
          <button type="button" class="seg-btn ${mode === "calendar_match" ? "active" : ""}" data-set-mode="calendar_match">
            <span>Calendar Match</span>
            <span class="seg-sub">${hasSolar ? "Matches solar dates (1st–31st)" : "Real daily reads (1st–31st)"}</span>
          </button>
          <button type="button" class="seg-btn ${mode === "billed_months" ? "active" : ""}" data-set-mode="billed_months">
            <span>Billed Months</span>
            <span class="seg-sub">Matches your JPS bills</span>
          </button>
        </div>
      </div>

      <div class="set-card">
        <div class="set-head">
          <div>
            <h3 class="set-title">Bill History &amp; Estimates</h3>
            <p class="set-desc">We automatically read your JPS bill PDFs once to label which bills were real readings vs. estimates.</p>
          </div>
        </div>
        <div class="set-stats">
          <div class="set-stat"><div class="num">${bs.total}</div><div class="lbl">Read</div></div>
          <div class="set-stat ok"><div class="num">${bs.actual}</div><div class="lbl">Actual</div></div>
          <div class="set-stat warn"><div class="num">${bs.estimated}</div><div class="lbl">Estimated</div></div>
          <div class="set-stat"><div class="num">${bs.failed}</div><div class="lbl">Skipped</div></div>
        </div>
        <div class="set-actions">
          <button type="button" class="set-btn primary" id="btnReparseBills">${this._icon("refresh", 13)}Re-check All Bills</button>
        </div>
      </div>

      ${solarCardHtml}

      <div class="set-card">
        <div class="set-head">
          <div>
            <h3 class="set-title">Updates &amp; Troubleshooting</h3>
            <p class="set-desc">Get the latest JPS readings right away, or reload charts if something looks out of date.</p>
          </div>
        </div>
        <div class="set-kv">
          <span>Auto-checks every: <strong>${scanMin} min</strong></span>
          <span>Outage map: <strong>${outagesOn ? "On" : "Off"}</strong></span>
        </div>
        <div class="set-actions">
          <button type="button" class="set-btn" id="btnSetRefresh">${this._icon("refresh", 13)}Update Now</button>
          <button type="button" class="set-btn" id="btnClearChartCache">Reload Charts</button>
          <a class="set-btn" href="/config/integrations/integration/lightbill" target="_self">More Settings in HA →</a>
        </div>
      </div>

      <div class="set-status ${isErr ? "err" : ""}" id="setStatus">${this._esc(statusMsg)}</div>
    `;

    const setStatus = (msg, err = false) => {
      const el = this.shadowRoot.getElementById("setStatus");
      if (el) {
        el.textContent = msg;
        el.className = `set-status ${err ? "err" : ""}`;
      }
    };

    body.querySelectorAll("[data-set-mode]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const nextMode = btn.dataset.setMode;
        if (!nextMode || nextMode === mode || !this._hass) return;
        body.querySelectorAll("[data-set-mode]").forEach((b) => { b.disabled = true; });
        setStatus("Saving monthly calculation mode…");
        try {
          await this._hass.callService("lightbill", "set_monthly_mode", { mode: nextMode });
          if (!this._solarConfig) this._solarConfig = {};
          this._solarConfig.monthly_calc_mode = nextMode;
          this._syncCards();
          const combined = this.shadowRoot.getElementById("combinedCard");
          if (combined && !combined.hidden && typeof combined._refreshData === "function") {
            combined.solarConfig = { ...this._solarConfig };
            combined._lastFetchKey = "";
            combined._refreshData();
          }
          this._renderSettingsBody(`Switched to ${nextMode === "calendar_match" ? "Calendar Match" : "Billed Months"}.`);
        } catch (_err) {
          body.querySelectorAll("[data-set-mode]").forEach((b) => { b.disabled = false; });
          setStatus("Could not save mode. Check Home Assistant logs.", true);
        }
      });
    });

    const btnReparse = this.shadowRoot.getElementById("btnReparseBills");
    if (btnReparse) {
      btnReparse.addEventListener("click", async () => {
        btnReparse.disabled = true;
        setStatus("Clearing bill cache and starting re-parse (up to 3 PDFs per poll)…");
        try {
          await this._hass.callService("lightbill", "reparse_bills", {});
          this._solarConfigLoaded = false;
          await this._loadSolarConfig();
          this._renderSettingsBody("Bill metadata cleared and re-parse started.");
        } catch (_err) {
          btnReparse.disabled = false;
          setStatus("Failed to trigger bill re-parse.", true);
        }
      });
    }

    const btnSyncDeyeNow = this.shadowRoot.getElementById("btnSyncDeyeNow");
    if (btnSyncDeyeNow) {
      btnSyncDeyeNow.addEventListener("click", async () => {
        btnSyncDeyeNow.disabled = true;
        setStatus("Syncing latest solar totals from Deye Cloud…");
        try {
          const resp = await this._hass.callWS({
            type: "call_service",
            domain: "lightbill",
            service: "sync_deye_now",
            service_data: {},
            return_response: true,
          });
          const cnt = resp?.response?.daily_count ?? 0;
          const combined = this.shadowRoot.getElementById("combinedCard");
          if (combined) {
            combined._backfillLoaded = false;
            combined._lastFetchKey = "";
            if (!combined.hidden && typeof combined._refreshData === "function") {
              await combined._refreshData();
            }
          }
          this._solarConfigLoaded = false;
          await this._loadSolarConfig();
          this._renderSettingsBody(`Synced ${cnt} days from Deye Cloud.`);
        } catch (_err) {
          btnSyncDeyeNow.disabled = false;
          setStatus("Deye sync failed. Check Home Assistant logs.", true);
        }
      });
    }

    const btnDisableDeyeSync = this.shadowRoot.getElementById("btnDisableDeyeSync");
    if (btnDisableDeyeSync) {
      btnDisableDeyeSync.addEventListener("click", async () => {
        btnDisableDeyeSync.disabled = true;
        setStatus("Disabling nightly Deye auto-sync…");
        try {
          await this._hass.callService("lightbill", "disable_deye_sync", {});
          this._solarConfigLoaded = false;
          await this._loadSolarConfig();
          this._renderSettingsBody("Nightly auto-sync disabled and saved credentials cleared.");
        } catch (_err) {
          btnDisableDeyeSync.disabled = false;
          setStatus("Could not disable auto-sync.", true);
        }
      });
    }

    const btnReloadSolar = this.shadowRoot.getElementById("btnReloadSolar");
    if (btnReloadSolar) {
      btnReloadSolar.addEventListener("click", async () => {
        btnReloadSolar.disabled = true;
        setStatus("Reloading solar backfill & chart cache…");
        try {
          const combined = this.shadowRoot.getElementById("combinedCard");
          if (combined) {
            combined._backfillLoaded = false;
            combined._dailyYearCache = {};
            combined._lastFetchKey = "";
            if (!combined.hidden && typeof combined._refreshData === "function") {
              await combined._refreshData();
            }
          }
          this._renderSettingsBody("Solar cache reloaded.");
        } catch (_err) {
          btnReloadSolar.disabled = false;
          setStatus("Could not reload solar cache.", true);
        }
      });
    }

    const btnSetRefresh = this.shadowRoot.getElementById("btnSetRefresh");
    if (btnSetRefresh) {
      btnSetRefresh.addEventListener("click", async () => {
        btnSetRefresh.disabled = true;
        setStatus("Refreshing all LightBill sensors…");
        try {
          await this._hass.callService("lightbill", "refresh", {});
          this._solarConfigLoaded = false;
          await this._loadSolarConfig();
          this._renderSettingsBody("All LightBill sensors refreshed.");
        } catch (_err) {
          btnSetRefresh.disabled = false;
          setStatus("Refresh failed.", true);
        }
      });
    }

    const btnClearCache = this.shadowRoot.getElementById("btnClearChartCache");
    if (btnClearCache) {
      btnClearCache.addEventListener("click", () => {
        const combined = this.shadowRoot.getElementById("combinedCard");
        if (combined) {
          combined._dailyYearCache = {};
          combined._backfillLoaded = false;
          combined._lastFetchKey = "";
          if (!combined.hidden && typeof combined._refreshData === "function") {
            combined._refreshData();
          }
        }
        for (const card of this._cards.values()) {
          if (typeof card._refreshLiveChart === "function") card._refreshLiveChart();
        }
        setStatus("In-browser chart cache cleared and reloaded.");
      });
    }
  }

  _toggleInfo(open, activeTab = this._helpTab || "modes") {
    const backdrop = this.shadowRoot.getElementById("infoBackdrop");
    const body = this.shadowRoot.getElementById("infoBody");
    if (!backdrop || !body) return;
    if (!open) {
      backdrop.hidden = true;
      return;
    }
    this._helpTab = activeTab;
    const mode = this._solarConfig?.monthly_calc_mode || "calendar_match";
    const isCalendar = mode !== "billed_months";
    const hasSolar = Boolean(this._solarConfig?.solar_energy_entity);

    const tabs = [
      { id: "modes", label: "Chart Modes", icon: "zap" },
      { id: "badges", label: "Badges & Status", icon: "shieldCheck" },
      { id: "cost", label: hasSolar ? "Cost & Savings" : "Cost Estimates", icon: "alertTriangle" },
      { id: "privacy", label: "Privacy & Data", icon: "settings" },
    ];

    let panelHtml = "";
    if (activeTab === "modes") {
      panelHtml = `
        <h3 class="help-h">Monthly Chart Modes <span class="info-mode-pill">Active: ${isCalendar ? "Calendar Match" : "Billed Months"}</span></h3>
        <p class="help-p">Choose how monthly bars are grouped. You can switch anytime inside <strong>Settings</strong> with zero reload.</p>
        <div class="help-grid-2">
          <div class="help-card ${isCalendar ? "active" : ""}">
            <div class="help-card-title"><span>Calendar Match</span>${isCalendar ? '<span class="info-tag ok">Active</span>' : ""}</div>
            <p class="help-p">Counts real daily JPS meter readings from the <strong>1st to the last day</strong> of each month${hasSolar ? ", lining up exactly with your Solar dates" : ""}.</p>
            <p class="help-p">If a month is missing daily reads (&lt; 80%), it automatically falls back to that month's JPS bill.</p>
          </div>
          <div class="help-card ${!isCalendar ? "active" : ""}">
            <div class="help-card-title"><span>Billed Months</span>${!isCalendar ? '<span class="info-tag ok">Active</span>' : ""}</div>
            <p class="help-p">Shows the exact total printed on each JPS bill, placed in the month containing most of that bill's days.</p>
            <p class="help-p">Example: a bill covering <em>Nov 3 – Dec 4</em> appears under <strong>Nov</strong> so it doesn't distort Dec.</p>
          </div>
        </div>
        <div class="help-note"><strong>Tip:</strong> Want to compare a single bill day-by-day? Pick <strong>Cycle</strong> from any account card's chart dropdown to view your exact billing window with a <em>Days | Weeks</em> toggle.</div>
      `;
    } else if (activeTab === "badges") {
      panelHtml = `
        <h3 class="help-h">Badges &amp; Status Legend</h3>
        <p class="help-p">Every new JPS bill PDF is checked once automatically so you always know where a number came from.</p>
        <div class="help-badge-list">
          <div class="help-badge-row"><span class="info-tag ok">Actual</span><span>Real meter reading taken by JPS for that invoice.</span></div>
          <div class="help-badge-row"><span class="info-tag warn">Estimated</span><span>JPS couldn't read the meter on time and estimated your usage for that bill.</span></div>
          <div class="help-badge-row"><span class="info-tag">Daily 31/31d</span><span>Sum of daily smart-meter readings recorded for that calendar month.</span></div>
          <div class="help-badge-row"><span class="info-tag">Live cycle</span><span>What you've used so far this month before JPS issues the next invoice.</span></div>
          <div class="help-badge-row"><span class="info-tag warn">⚠ Bill differs</span><span>Flags when a bill total is more than 15% off from actual daily meter readings.</span></div>
          <div class="help-badge-row"><span class="info-tag ok">Power OK</span><span>No active outage is reported on your account.</span></div>
          <div class="help-badge-row"><span class="info-tag warn">Unreachable</span><span>The last remote check timed out — your power is still on and your meter keeps measuring.</span></div>
        </div>
      `;
    } else if (activeTab === "cost") {
      panelHtml = `
        <h3 class="help-h">${hasSolar ? "How Cost &amp; Solar Savings Work" : "How Cost Estimates Work"}</h3>
        <p class="help-p">Dollar figures are estimated using a kWh-weighted average rate calculated from your latest JPS bill (total billed charges ÷ billed kWh).</p>
        <div class="help-note"><strong>Why early-cycle bills can look slightly lower:</strong> On RT10 residential accounts, the first 100 kWh has a lower base rate, plus a fixed monthly Customer Charge. Once you pass 100 kWh, the blended rate matches the true marginal cost closely.</div>
        ${hasSolar ? '<div class="help-note"><strong>Solar Savings:</strong> Savings are calculated using the actual load served by solar/battery (not raw excess PV generation), valued at your blended JPS rate.</div>' : ""}
      `;
    } else {
      panelHtml = `
        <h3 class="help-h">Your Privacy</h3>
        <p class="help-p"><strong>Nothing leaves your Home Assistant.</strong> LightBill has no external servers, no tracking, and no analytics — it talks directly to JPS from your own home.</p>
        <div class="help-badge-list">
          <div class="help-badge-row"><span class="info-tag ok">Kept on your HA</span><span>Only basic bill labels (Actual or Estimated, billing dates, day count, and per-kWh rates) so charts stay fast and accurate.</span></div>
          <div class="help-badge-row"><span class="info-tag">Never Saved</span><span>Your name, home address, TRN, invoice number, or plaintext Deye password.</span></div>
        </div>
        <div class="help-note">${hasSolar ? "Optional nightly Deye Cloud sync runs at <strong>12:15 AM</strong> (~2 API calls/night) using only your password's SHA-256 hash. You can disable it anytime in Settings." : "Have a solar inverter in Home Assistant? You can optionally connect it anytime under <strong>Settings → Set Up Solar</strong>."}</div>
      `;
    }

    body.innerHTML = `
      <nav class="help-nav" role="tablist" aria-label="Help sections">
        ${tabs
          .map(
            (t) => `<button type="button" class="help-tab ${t.id === activeTab ? "active" : ""}" role="tab" aria-selected="${t.id === activeTab}" data-help-tab="${t.id}">${this._icon(t.icon, 15)}<span>${t.label}</span></button>`
          )
          .join("")}
      </nav>
      <div class="help-content">${panelHtml}</div>
    `;
    body.querySelectorAll("[data-help-tab]").forEach((btn) => {
      btn.addEventListener("click", () => this._toggleInfo(true, btn.dataset.helpTab));
    });
    backdrop.hidden = false;
  }

  _esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  _fmtAlertDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return `${d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })} · ${d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    })}`;
  }

  _toggleAlerts(open) {
    this._alertsOpen = open;
    const backdrop = this.shadowRoot.getElementById("alertsBackdrop");
    if (!backdrop) return;
    if (open) {
      this._renderAlertsList();
      backdrop.hidden = false;
    } else {
      backdrop.hidden = true;
    }
  }

  _renderAlertsList() {
    const listEl = this.shadowRoot.getElementById("alertsList");
    if (!listEl) return;
    const unreadEntity = this._hass?.states?.["sensor.jps_notifications_unread_notifications"];
    const items = unreadEntity?.attributes?.notifications || [];
    if (!items.length) {
      listEl.innerHTML = `<div class="alert-msg" style="padding:18px 0;text-align:center;">No notifications found.</div>`;
      return;
    }
    listEl.innerHTML = items
      .map((n) => {
        const isUnread = String(n.state || "").toLowerCase() === "unread";
        const key = n.notificationKey || "";
        return `
          <div class="alert-item ${isUnread ? "unread" : ""}" ${isUnread && key ? `data-notif-key="${this._esc(key)}" title="Click to mark as read"` : ""}>
            <div class="alert-top">
              <span class="alert-title">${this._esc(n.title || "Notification")}</span>
              ${isUnread ? `<span class="alert-badge">Unread</span>` : ""}
            </div>
            <div class="alert-msg">${this._esc(n.message || "")}</div>
            <div class="alert-foot">
              <span class="alert-date">${this._fmtAlertDate(n.dateSent)}</span>
              ${isUnread && key ? `<button class="mark-read-btn" data-mark-key="${this._esc(key)}">${this._icon("check", 12)}Mark as read</button>` : ""}
            </div>
          </div>
        `;
      })
      .join("");

    const markRead = async (key, btn) => {
      if (!key || !this._hass) return;
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Marking…";
      }
      try {
        await this._hass.callService("lightbill", "mark_notification_read", {
          notification_key: key,
        });
        const card = listEl.querySelector(`[data-notif-key="${key}"]`);
        if (card) {
          card.classList.remove("unread");
          card.removeAttribute("data-notif-key");
          card.removeAttribute("title");
          card.querySelector(".alert-badge")?.remove();
          card.querySelector(".mark-read-btn")?.remove();
        }
      } catch (_err) {
        if (btn) {
          btn.disabled = false;
          btn.textContent = "Retry";
        }
      }
    };

    listEl.querySelectorAll(".mark-read-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        markRead(btn.getAttribute("data-mark-key"), btn);
      });
    });
    listEl.querySelectorAll(".alert-item.unread[data-notif-key]").forEach((row) => {
      row.addEventListener("click", () => {
        const key = row.getAttribute("data-notif-key");
        const btn = row.querySelector(".mark-read-btn");
        markRead(key, btn);
      });
    });
  }

  _updateSummary() {
    const chipsEl = this.shadowRoot.getElementById("chips");
    if (!chipsEl) return;
    const states = this._hass?.states || {};
    const outages = states["sensor.jps_grid_outages_active_outages"];
    const affected = states["sensor.jps_grid_outages_customers_affected"];
    const unread = states["sensor.jps_notifications_unread_notifications"];

    const parts = [];
    if (this._isValidNumberState(outages)) {
      const cnt = Number(outages.state);
      const affText = this._isValidNumberState(affected)
        ? ` (${Number(affected.state).toLocaleString()} affected)`
        : "";
      parts.push(
        `<button class="chip ${cnt > 0 ? "warn" : "ok"}" id="btnOutages" data-tip="View outage history">${this._icon(cnt > 0 ? "alertTriangle" : "shieldCheck", 14)}Total Island Grid Outages: <strong>${cnt}</strong>${affText}</button>`
      );
    }
    if (this._isValidNumberState(unread)) {
      const u = Number(unread.state);
      parts.push(
        `<button class="chip ${u > 0 ? "warn" : ""}" id="btnAlerts" data-tip="View notifications">${this._icon("bell", 14)}Unread Alerts: <strong>${u}</strong></button>`
      );
    }
    const html = parts.join("");
    if (html === this._lastChipsHtml) return;
    this._lastChipsHtml = html;
    chipsEl.innerHTML = html;
    const btnOutages = this.shadowRoot.getElementById("btnOutages");
    if (btnOutages) {
      btnOutages.addEventListener("click", () => {
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            detail: { entityId: "sensor.jps_grid_outages_active_outages" },
            bubbles: true,
            composed: true,
          })
        );
      });
    }
    const btnAlerts = this.shadowRoot.getElementById("btnAlerts");
    if (btnAlerts) {
      btnAlerts.addEventListener("click", () => this._toggleAlerts(true));
    }
    if (this._alertsOpen) this._renderAlertsList();
  }

  _syncCards() {
    const grid = this.shadowRoot.getElementById("grid");
    if (!grid) return;
    const accounts = this._discoverAccounts();

    if (!accounts.length) {
      // Clear cached card references so elements are cleanly recreated & attached
      // once hass.states finishes loading after a Home Assistant restart.
      this._cards.clear();
      const stillRetrying = this._retryAttempts < 12;
      grid.innerHTML = stillRetrying
        ? `<div class="empty">Waiting for LightBill sensors to finish loading…</div>`
        : `<div class="empty">No LightBill accounts found yet. Make sure the integration is configured under <strong>Settings → Devices &amp; Services</strong>.</div>`;
      const combined = this.shadowRoot.getElementById("combinedCard");
      if (combined) combined.hidden = true;
      if (stillRetrying) this._scheduleStartupRetry();
      return;
    }

    this._clearStartupRetry();
    this._autoRefreshedOnce = false;

    const activeKeys = new Set(accounts.map((a) => a.prefix));
    for (const [k, el] of this._cards.entries()) {
      if (!activeKeys.has(k)) {
        el.remove();
        this._cards.delete(k);
      }
    }

    if (grid.querySelector(".empty")) {
      grid.innerHTML = "";
    }

    if (!this._solarConfigLoaded && this._hass?.callWS) {
      this._loadSolarConfig();
    }
    const combined = this.shadowRoot.getElementById("combinedCard");
    if (combined) {
      const showComb = Boolean(
        this._solarConfig?.show_combined_card &&
        this._solarConfig?.solar_energy_entity &&
        accounts.length
      );
      combined.hidden = !showComb;
      if (showComb) {
        combined.accounts = accounts;
        combined.solarConfig = this._solarConfig;
        combined.hass = this._hass;
      }
    }

    for (const acct of accounts) {
      let card = this._cards.get(acct.prefix);
      if (!card) {
        card = document.createElement("lightbill-card");
        card.setConfig({
          title: acct.title,
          account_prefix: acct.prefix,
          account_number: acct.accountNumber,
          show_bills: true,
        });
        this._cards.set(acct.prefix, card);
        grid.appendChild(card);
      } else if (!grid.contains(card)) {
        grid.appendChild(card);
      }
      card.monthlyCalcMode = this._solarConfig?.monthly_calc_mode || "calendar_match";
      card.hass = this._hass;
    }

    const outageMap = this.shadowRoot.getElementById("outageMap");
    if (outageMap) {
      const hasOutageSensor = Object.entries(this._hass?.states || {}).some(
        ([eid, ent]) => eid.startsWith("sensor.") && eid.includes("outage") && Array.isArray(ent?.attributes?.outages)
      );
      outageMap.hidden = !hasOutageSensor;
      if (hasOutageSensor) {
        outageMap.hass = this._hass;
      }
    }
  }

  async _loadSolarConfig() {
    if (!this._hass?.callWS || this._solarConfigLoading) return;
    this._solarConfigLoading = true;
    this._solarConfigLoaded = true;
    try {
      const resp = await this._hass.callWS({
        type: "call_service",
        domain: "lightbill",
        service: "get_solar_config",
        service_data: {},
        return_response: true,
      });
      this._solarConfig = resp?.response || null;
      this._syncCards();
    } catch (_err) {
      // Allow retry later if HA was still finishing startup when first called.
      this._solarConfigLoaded = false;
    } finally {
      this._solarConfigLoading = false;
    }
  }
}

if (!customElements.get("lightbill-panel")) {
  customElements.define("lightbill-panel", MyJPSPanel);
}
