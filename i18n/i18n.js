/**
 * Lightweight zero-dependency i18n runtime for Stickerpunk Landing.
 *
 * Adding a new locale later:
 *   1. Add `i18n/<locale>.js` registering `window.STICKERPUNK_I18N["<locale>"] = { _meta: {...}, ... }`
 *   2. Include `<script src="./i18n/<locale>.js"></script>` before `i18n.js` in index.html
 *   The language switcher automatically activates once 2+ locales are loaded.
 */
(function () {
  const STORAGE_KEY = "stickerpunk_lang";
  const DEFAULT_LANG = "en";

  function getRegistry() {
    return window.STICKERPUNK_I18N || {};
  }

  function resolveValue(dict, keyPath) {
    return keyPath.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
  }

  function detectInitialLocale() {
    const registry = getRegistry();
    const available = Object.keys(registry);
    if (available.length <= 1) return available[0] || DEFAULT_LANG;

    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("lang");
    if (fromQuery && registry[fromQuery]) return fromQuery;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && registry[saved]) return saved;
    } catch (_) {}

    const navLangs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || DEFAULT_LANG];
    for (const raw of navLangs) {
      const norm = String(raw).toLowerCase().replace("-", "_");
      if (registry[norm]) return norm;
      const base = norm.split("_")[0];
      if (registry[base]) return base;
    }

    return registry[DEFAULT_LANG] ? DEFAULT_LANG : available[0];
  }

  function applyLocale(langCode, { persist = true } = {}) {
    const registry = getRegistry();
    const dict = registry[langCode] || registry[DEFAULT_LANG];
    if (!dict) return;

    const meta = dict._meta || {};
    document.documentElement.lang = meta.code || langCode;
    document.documentElement.dir = meta.dir || "ltr";

    if (meta.title) document.title = meta.title;
    if (meta.description) {
      const descEl = document.querySelector('meta[name="description"]');
      if (descEl) descEl.setAttribute("content", meta.description);
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = resolveValue(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const val = resolveValue(dict, el.getAttribute("data-i18n-html"));
      if (typeof val === "string") el.innerHTML = val;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = resolveValue(dict, el.getAttribute("data-i18n-aria"));
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, langCode);
      } catch (_) {}
    }

    renderLanguageSwitchers(langCode);
    window.dispatchEvent(new CustomEvent("stickerpunk:localechange", { detail: { lang: langCode, dict } }));
  }

  function renderLanguageSwitchers(activeCode) {
    const registry = getRegistry();
    const codes = Object.keys(registry);
    const activeMeta = (registry[activeCode] && registry[activeCode]._meta) || { shortLabel: "EN", nativeName: "English" };

    document.querySelectorAll("[data-lang-switcher]").forEach((container) => {
      if (codes.length <= 1) {
        container.innerHTML = `<span class="lang-pill lang-pill--static" title="${activeMeta.nativeName}">${activeMeta.shortLabel}</span>`;
        return;
      }

      const options = codes
        .map((code) => {
          const m = (registry[code] && registry[code]._meta) || { nativeName: code.toUpperCase(), shortLabel: code.toUpperCase() };
          const selected = code === activeCode ? "selected" : "";
          return `<option value="${code}" ${selected}>${m.shortLabel} · ${m.nativeName}</option>`;
        })
        .join("");

      container.innerHTML = `<label class="sr-only" for="lang-select">Language</label><select class="lang-select" aria-label="Language">${options}</select>`;
      const select = container.querySelector("select");
      select.addEventListener("change", (e) => {
        const next = e.target.value;
        applyLocale(next, { persist: true });
        try {
          const url = new URL(window.location.href);
          url.searchParams.set("lang", next);
          window.history.replaceState({}, "", url.toString());
        } catch (_) {}
      });
    });
  }

  window.StickerpunkI18n = {
    applyLocale,
    detectInitialLocale,
    getAvailableLocales: () => Object.keys(getRegistry())
  };

  document.addEventListener("DOMContentLoaded", () => {
    const initial = detectInitialLocale();
    if (initial !== DEFAULT_LANG || Object.keys(getRegistry()).length > 1) {
      applyLocale(initial, { persist: false });
    } else {
      renderLanguageSwitchers(DEFAULT_LANG);
    }
  });
})();
