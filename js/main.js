/**
 * COMPASS ABACUS — Application Bootstrap
 * Wires configuration, UI modules, and user interactions on page load.
 */
(function (global) {
  "use strict";

  const state = {
    audioEnabled: false,
    initialized: false
  };

  function bindEvents(elements, config, ui) {
    if (elements.startBtn) {
      elements.startBtn.addEventListener("click", () => {
        ui.pulseCompass(elements.compassHero);
        ui.setMessage(
          elements.systemMessage,
          `${config.name} foundation ready: ${config.totalLevels} levels and ${config.totalChallenges} challenges registered.`
        );
      });
    }

    if (elements.toggleAudioBtn) {
      elements.toggleAudioBtn.addEventListener("click", () => {
        state.audioEnabled = !state.audioEnabled;
        elements.toggleAudioBtn.setAttribute("aria-pressed", String(state.audioEnabled));
        elements.toggleAudioBtn.textContent = state.audioEnabled ? "Audio: Ready" : "Audio: Muted";
        ui.setMessage(
          elements.systemMessage,
          state.audioEnabled
            ? "Audio channel armed (sound effects will be added in a later phase)."
            : "Audio muted."
        );
      });
    }
  }

  function init() {
    if (state.initialized) {
      return;
    }

    const namespace = global.CompassAbacus;
    if (!namespace || !namespace.config || !namespace.ui) {
      console.error("COMPASS ABACUS modules failed to load.");
      return;
    }

    const { config, ui } = namespace;

    const elements = {
      phaseBadge: document.getElementById("phase-badge"),
      statsContainer: document.getElementById("project-stats"),
      levelsGrid: document.getElementById("levels-grid"),
      startBtn: document.getElementById("start-btn"),
      toggleAudioBtn: document.getElementById("toggle-audio-btn"),
      systemMessage: document.getElementById("system-message"),
      compassHero: document.querySelector(".compass-hero"),
      currentYear: document.getElementById("current-year")
    };

    if (elements.phaseBadge) {
      elements.phaseBadge.textContent = config.phaseLabel;
    }
    if (elements.currentYear) {
      elements.currentYear.textContent = String(new Date().getFullYear());
    }

    ui.renderStats(elements.statsContainer, config);
    ui.renderLevels(elements.levelsGrid, config.levels);
    if (namespace.instruments && typeof namespace.instruments.initAll === "function") {
      namespace.instruments.initAll(config);
    }
    bindEvents(elements, config, ui);

    state.initialized = true;
    console.info(`${config.name} (${config.phaseLabel}) initialized successfully.`);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
