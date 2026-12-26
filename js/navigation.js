/**
 * COMPASS ABACUS — Phase 4: Screen Navigation & Settings Persistence
 * Manages transitions between Home, Play (Voyage Hub), Instructions, and Settings.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "compass_abacus_settings_v1";

  const DEFAULT_SETTINGS = Object.freeze({
    soundEnabled: false,
    animateCompass: true,
    reducedMotion: false,
    difficulty: "navigator"
  });

  function loadSettings() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return Object.assign({}, DEFAULT_SETTINGS);
      }
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULT_SETTINGS, parsed);
    } catch (err) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(settings) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      // Ignore storage quota or privacy-mode errors cleanly.
    }
  }

  function createRouter(options) {
    const { screens, onScreenChange } = options;
    let currentScreen = "home";

    function go(screenId) {
      if (!screens[screenId]) {
        return;
      }

      Object.keys(screens).forEach((key) => {
        const el = screens[key];
        const isActive = key === screenId;
        el.hidden = !isActive;
        el.classList.toggle("screen-active", isActive);
      });

      currentScreen = screenId;
      document.body.dataset.screen = screenId;

      if (typeof onScreenChange === "function") {
        onScreenChange(screenId);
      }

      // Move focus gently to the newly visible screen heading for accessibility.
      const heading = screens[screenId].querySelector("h1, h2");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) {
          heading.setAttribute("tabindex", "-1");
        }
        heading.focus({ preventScroll: true });
      }
      global.scrollTo({ top: 0, behavior: "smooth" });
    }

    function getCurrent() {
      return currentScreen;
    }

    return { go, getCurrent };
  }

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.navigation = {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    createRouter
  };
})(window);
