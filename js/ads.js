/* MarketPulse India — Minimal Optional Adsterra Loader */
(function () {
  "use strict";
  var cfg = window.ADSTERRA_CONFIG;
  if (!cfg || !cfg.enabled) return;

  var loaded = {};

  function loadScriptOnce(url, parent, attrs) {
    if (!url || loaded[url]) return;
    loaded[url] = true;
    var s = document.createElement("script");
    s.src = url;
    s.async = true;
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          s.setAttribute(k, attrs[k]);
        }
      }
    }
    s.onerror = function () { /* Keep site usable if ad-blocked */ };
    (parent || document.body).appendChild(s);
  }

  function observeSlot(el, onVisible) {
    if (!("IntersectionObserver" in window)) {
      onVisible(el);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          io.disconnect();
          onVisible(el);
          break;
        }
      }
    }, { rootMargin: "200px 0px" });
    io.observe(el);
  }

  function init() {
    if (cfg.socialBar && cfg.socialBar.enabled && cfg.socialBar.scriptUrl) {
      loadScriptOnce(cfg.socialBar.scriptUrl, document.body);
    }

    if (cfg.popunder && cfg.popunder.enabled && cfg.popunder.scriptUrl) {
      loadScriptOnce(cfg.popunder.scriptUrl, document.head);
    }

    if (cfg.displayBanner && cfg.displayBanner.enabled && cfg.displayBanner.key && cfg.displayBanner.scriptUrl) {
      var bannerSlot = document.querySelector('[data-ad-slot="display-banner"]');
      if (bannerSlot) {
        bannerSlot.classList.add("is-enabled");
        observeSlot(bannerSlot, function (el) {
          window.atOptions = {
            key: cfg.displayBanner.key,
            format: cfg.displayBanner.format || "iframe",
            height: cfg.displayBanner.height || 90,
            width: cfg.displayBanner.width || 728,
            params: {}
          };
          loadScriptOnce(cfg.displayBanner.scriptUrl, el);
        });
      }
    }

    if (cfg.nativeBanner && cfg.nativeBanner.enabled && cfg.nativeBanner.containerId && cfg.nativeBanner.scriptUrl) {
      var nativeSlot = document.querySelector('[data-ad-slot="native-banner"]');
      if (nativeSlot) {
        nativeSlot.classList.add("is-enabled");
        observeSlot(nativeSlot, function (el) {
          var inner = document.createElement("div");
          inner.id = cfg.nativeBanner.containerId;
          el.appendChild(inner);
          loadScriptOnce(cfg.nativeBanner.scriptUrl, el, { "data-cfasync": "false" });
        });
      }
    }

    if (cfg.smartlink && cfg.smartlink.enabled && cfg.smartlink.url) {
      var links = document.querySelectorAll("[data-ad-smartlink]");
      for (var j = 0; j < links.length; j++) {
        links[j].href = cfg.smartlink.url;
        links[j].rel = "noopener noreferrer sponsored";
        links[j].target = "_blank";
        links[j].hidden = false;
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
