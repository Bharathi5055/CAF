/**
 * COMPASS ABACUS — Application Bootstrap
 * Wires configuration, audio, screen navigation, settings, UI, and instruments.
 */
(function (global) {
  "use strict";

  let initialized = false;

  function init() {
    if (initialized) {
      return;
    }

    const ns = global.CompassAbacus;
    if (!ns || !ns.config || !ns.ui || !ns.audio || !ns.navigation) {
      console.error("COMPASS ABACUS core modules failed to load.");
      return;
    }

    const { config, ui, audio, navigation } = ns;
    let settings = navigation.loadSettings();

    const screens = {
      home: document.getElementById("screen-home"),
      play: document.getElementById("screen-play"),
      instructions: document.getElementById("screen-instructions"),
      settings: document.getElementById("screen-settings")
    };

    const els = {
      phaseBadge: document.getElementById("phase-badge"),
      headerHomeBtn: document.getElementById("header-home-btn"),
      headerSoundBtn: document.getElementById("header-sound-btn"),
      homePlayBtn: document.getElementById("home-play-btn"),
      homeInstructionsBtn: document.getElementById("home-instructions-btn"),
      homeSettingsBtn: document.getElementById("home-settings-btn"),
      homeSoundBtn: document.getElementById("home-sound-btn"),
      statsContainer: document.getElementById("project-stats"),
      levelsGrid: document.getElementById("levels-grid"),
      startBtn: document.getElementById("start-btn"),
      toggleAudioBtn: document.getElementById("toggle-audio-btn"),
      systemMessage: document.getElementById("system-message"),
      compassHero: document.querySelector(".compass-hero"),
      currentYear: document.getElementById("current-year"),
      settingSoundToggle: document.getElementById("setting-sound-toggle"),
      settingCompassToggle: document.getElementById("setting-compass-toggle"),
      settingMotionToggle: document.getElementById("setting-motion-toggle"),
      settingDifficulty: document.getElementById("setting-difficulty"),
      settingResetBtn: document.getElementById("setting-reset-btn"),
      settingsMessage: document.getElementById("settings-message")
    };

    function syncSoundUI() {
      const on = Boolean(settings.soundEnabled);
      audio.setEnabled(on);

      const labelShort = on ? "Sound: On" : "Sound: Off";
      if (els.headerSoundBtn) {
        els.headerSoundBtn.textContent = labelShort;
        els.headerSoundBtn.setAttribute("aria-pressed", String(on));
      }
      if (els.homeSoundBtn) {
        els.homeSoundBtn.textContent = labelShort;
        els.homeSoundBtn.setAttribute("aria-pressed", String(on));
      }
      if (els.toggleAudioBtn) {
        els.toggleAudioBtn.textContent = on ? "Audio: Ready" : "Audio: Muted";
        els.toggleAudioBtn.setAttribute("aria-pressed", String(on));
      }
      if (els.settingSoundToggle) {
        els.settingSoundToggle.textContent = on ? "ON" : "OFF";
        els.settingSoundToggle.setAttribute("aria-pressed", String(on));
      }
    }

    function applySettings() {
      document.body.classList.toggle("no-compass-anim", !settings.animateCompass);
      document.body.classList.toggle("reduced-motion", Boolean(settings.reducedMotion));

      if (els.settingCompassToggle) {
        els.settingCompassToggle.textContent = settings.animateCompass ? "ON" : "OFF";
        els.settingCompassToggle.setAttribute("aria-pressed", String(settings.animateCompass));
      }
      if (els.settingMotionToggle) {
        els.settingMotionToggle.textContent = settings.reducedMotion ? "ON" : "OFF";
        els.settingMotionToggle.setAttribute("aria-pressed", String(settings.reducedMotion));
      }
      if (els.settingDifficulty) {
        els.settingDifficulty.value = settings.difficulty;
      }

      syncSoundUI();
      navigation.saveSettings(settings);
    }

    const router = navigation.createRouter({
      screens,
      onScreenChange(screenId) {
        if (els.headerHomeBtn) {
          els.headerHomeBtn.hidden = screenId === "home";
        }
      }
    });

    function navigateTo(screenId, isPlayAction) {
      if (isPlayAction) {
        audio.playSail();
      } else {
        audio.playClick();
      }
      router.go(screenId);
    }

    function toggleSound() {
      settings.soundEnabled = !settings.soundEnabled;
      applySettings();
      ui.setMessage(
        els.systemMessage,
        settings.soundEnabled ? "Nautical sound effects enabled." : "Sound muted."
      );
      ui.setMessage(
        els.settingsMessage,
        settings.soundEnabled ? "Sound effects turned ON." : "Sound effects turned OFF."
      );
    }

    // Header & static labels
    if (els.phaseBadge) {
      els.phaseBadge.textContent = config.phaseLabel;
    }
    if (els.currentYear) {
      els.currentYear.textContent = String(new Date().getFullYear());
    }

    // Render Play Deck modules
    ui.renderStats(els.statsContainer, config);
    ui.renderLevels(els.levelsGrid, config.levels);
    if (ns.instruments && typeof ns.instruments.initAll === "function") {
      ns.instruments.initAll(config, audio);
    }

    // Bind Home & Header navigation buttons
    if (els.headerHomeBtn) {
      els.headerHomeBtn.addEventListener("click", () => navigateTo("home", false));
    }
    if (els.homePlayBtn) {
      els.homePlayBtn.addEventListener("click", () => navigateTo("play", true));
    }
    if (els.homeInstructionsBtn) {
      els.homeInstructionsBtn.addEventListener("click", () => navigateTo("instructions", false));
    }
    if (els.homeSettingsBtn) {
      els.homeSettingsBtn.addEventListener("click", () => navigateTo("settings", false));
    }

    // Generic data-nav buttons across sub-screens
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        navigateTo(target, target === "play");
      });
    });

    // Sound toggle buttons stay synchronized everywhere
    [els.headerSoundBtn, els.homeSoundBtn, els.toggleAudioBtn, els.settingSoundToggle].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", toggleSound);
      }
    });

    // Play Deck actions
    if (els.startBtn) {
      els.startBtn.addEventListener("click", () => {
        audio.playSail();
        ui.pulseCompass(els.compassHero);
        ui.setMessage(
          els.systemMessage,
          `${config.name} systems ready: ${config.totalLevels} levels, ${config.totalChallenges} challenges, compass, chart & abacus online.`
        );
      });
    }

    // Settings controls
    if (els.settingCompassToggle) {
      els.settingCompassToggle.addEventListener("click", () => {
        settings.animateCompass = !settings.animateCompass;
        applySettings();
        audio.playClick();
        ui.setMessage(
          els.settingsMessage,
          settings.animateCompass ? "Home compass animation enabled." : "Home compass animation paused."
        );
      });
    }
    if (els.settingMotionToggle) {
      els.settingMotionToggle.addEventListener("click", () => {
        settings.reducedMotion = !settings.reducedMotion;
        applySettings();
        audio.playClick();
        ui.setMessage(
          els.settingsMessage,
          settings.reducedMotion ? "Reduced motion mode enabled." : "Full motion restored."
        );
      });
    }
    if (els.settingDifficulty) {
      els.settingDifficulty.addEventListener("change", (event) => {
        settings.difficulty = event.target.value;
        applySettings();
        audio.playClick();
        ui.setMessage(els.settingsMessage, `Difficulty saved: ${event.target.value}.`);
      });
    }
    if (els.settingResetBtn) {
      els.settingResetBtn.addEventListener("click", () => {
        settings = Object.assign({}, navigation.DEFAULT_SETTINGS);
        applySettings();
        audio.playClick();
        ui.setMessage(els.settingsMessage, "Settings reset to defaults.");
      });
    }

    // Escape returns Home from any sub-screen
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && router.getCurrent() !== "home") {
        navigateTo("home", false);
      }
    });

    // Apply initial persisted settings (without autoplaying sound on load)
    const initialSound = Boolean(settings.soundEnabled);
    settings.soundEnabled = false;
    applySettings();
    if (initialSound) {
      settings.soundEnabled = true;
      audio.setEnabled(true);
      const onLabel = "Sound: On";
      if (els.headerSoundBtn) {
        els.headerSoundBtn.textContent = onLabel;
        els.headerSoundBtn.setAttribute("aria-pressed", "true");
      }
      if (els.homeSoundBtn) {
        els.homeSoundBtn.textContent = onLabel;
        els.homeSoundBtn.setAttribute("aria-pressed", "true");
      }
      if (els.toggleAudioBtn) {
        els.toggleAudioBtn.textContent = "Audio: Ready";
        els.toggleAudioBtn.setAttribute("aria-pressed", "true");
      }
      if (els.settingSoundToggle) {
        els.settingSoundToggle.textContent = "ON";
        els.settingSoundToggle.setAttribute("aria-pressed", "true");
      }
      navigation.saveSettings(settings);
    }

    router.go("home");
    initialized = true;
    console.info(`${config.name} (${config.phaseLabel}) initialized successfully.`);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
