/**
 * MarketPulse India — Adsterra Configuration
 * ------------------------------------------------------------
 * Paste your official Adsterra publisher codes/URLs below.
 * Keep `enabled: false` to disable all advertising scripts.
 * Only formats with `enabled: true` and a valid URL/key will load.
 */
window.ADSTERRA_CONFIG = {
  enabled: false,

  // 1. Social Bar (global script, loaded once per page)
  socialBar: {
    enabled: false,
    scriptUrl: "" // e.g. "https://plXXXXXXXX.effectivegatecpm.com/xx/xx/xx/xxxxxxxx.js"
  },

  // 2. Popunder (global script, loaded once per page)
  popunder: {
    enabled: false,
    scriptUrl: "" // e.g. "https://plXXXXXXXX.effectivegatecpm.com/xx/xx/xx/xxxxxxxx.js"
  },

  // 3. Display Banner (lazy-loaded into [data-ad-slot="display-banner"])
  displayBanner: {
    enabled: false,
    key: "",      // Your Adsterra 32-char atOptions key
    format: "iframe",
    width: 728,
    height: 90,
    scriptUrl: "" // e.g. "https://www.highperformanceformat.com/<key>/invoke.js"
  },

  // 4. Native Banner (lazy-loaded into [data-ad-slot="native-banner"])
  nativeBanner: {
    enabled: false,
    containerId: "", // e.g. "container-xxxxxxxxxxxxxxxx"
    scriptUrl: ""    // e.g. "https://plXXXXXXXX.effectivegatecpm.com/xxxx/invoke.js"
  },

  // 5. Smartlink (optional CTA link target on [data-ad-smartlink])
  smartlink: {
    enabled: false,
    url: "" // e.g. "https://www.effectivegatecpm.com/xxxxxxxx"
  }
};
