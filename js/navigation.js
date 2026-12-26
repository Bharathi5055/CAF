/**
 * COMPASS ABACUS — Screen Navigation, History Stack & Settings Persistence
 * Smoothly routes between:
 *   Home, Instructions, Level Selection, Gameplay, Pause, Victory, and Settings.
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
      return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (err) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(settings) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (err) {
      // Ignore storage errors cleanly in restricted browsing modes.
    }
  }

  function createRouter(options) {
    const { screens, onScreenChange } = options;
    let currentScreen = "home";
    const historyStack = [];
    let isTransitioning = false;

    function finishSwitch(screenId) {
      Object.keys(screens).forEach((key) => {
        const el = screens[key];
        const isActive = key === screenId;
        el.hidden = !isActive;
        el.classList.remove("screen-exiting");
        el.classList.toggle("screen-active", isActive);
      });

      currentScreen = screenId;
      document.body.dataset.screen = screenId;
      isTransitioning = false;

      if (typeof onScreenChange === "function") {
        onScreenChange(screenId, historyStack.slice());
      }

      const heading = screens[screenId].querySelector("h1, h2");
      if (heading) {
        if (!heading.hasAttribute("tabindex")) {
          heading.setAttribute("tabindex", "-1");
        }
        heading.focus({ preventScroll: true });
      }
      global.scrollTo({ top: 0, behavior: "smooth" });
    }

    function go(screenId, opts) {
      const config = opts || {};
      if (!screens[screenId] || isTransitioning) {
        return;
      }

      if (screenId === currentScreen && !config.force) {
        return;
      }

      if (config.clearHistory) {
        historyStack.length = 0;
      } else if (!config.replace && currentScreen && screens[currentScreen]) {
        historyStack.push(currentScreen);
      }

      const outgoing = screens[currentScreen];
      const reduced = document.body.classList.contains("reduced-motion");

      if (outgoing && !outgoing.hidden && outgoing !== screens[screenId] && !reduced) {
        isTransitioning = true;
        outgoing.classList.add("screen-exiting");
        outgoing.classList.remove("screen-active");
        setTimeout(() => finishSwitch(screenId), 150);
      } else {
        finishSwitch(screenId);
      }
    }

    function back(fallbackScreen) {
      const target = historyStack.length > 0 ? historyStack.pop() : (fallbackScreen || "home");
      go(target, { replace: true });
    }

    function goHome() {
      go("home", { clearHistory: true });
    }

    function getCurrent() {
      return currentScreen;
    }

    function canGoBack() {
      return historyStack.length > 0;
    }

    return { go, back, goHome, getCurrent, canGoBack };
  }

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.navigation = {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    createRouter
  };
})(window);
