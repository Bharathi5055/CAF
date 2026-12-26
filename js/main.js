/**
 * COMPASS ABACUS — Application Bootstrap
 * Wires configuration, audio, screen navigation (Home, Instructions,
 * Level Selection, Gameplay, Pause, Victory, Settings), and instruments.
 */
(function (global) {
  "use strict";

  let initialized = false;

  function init() {
    if (initialized) {
      return;
    }

    const ns = global.CompassAbacus;
    if (!ns || !ns.config || !ns.progress || !ns.ui || !ns.audio || !ns.navigation) {
      console.error("COMPASS ABACUS core modules failed to load.");
      return;
    }

    const { config, progress, ui, audio, navigation } = ns;
    let settings = navigation.loadSettings();
    let progressState = progress.loadProgress(config.levels);

    const voyageState = {
      activeLevel: config.levels[0],
      challengeIndex: 1,
      score: 0,
      usedCompass: false,
      usedAbacus: false
    };

    const screens = {
      home: document.getElementById("screen-home"),
      instructions: document.getElementById("screen-instructions"),
      levels: document.getElementById("screen-levels"),
      gameplay: document.getElementById("screen-gameplay"),
      pause: document.getElementById("screen-pause"),
      victory: document.getElementById("screen-victory"),
      settings: document.getElementById("screen-settings")
    };

    const els = {
      phaseBadge: document.getElementById("phase-badge"),
      headerBackBtn: document.getElementById("header-back-btn"),
      headerHomeBtn: document.getElementById("header-home-btn"),
      headerSoundBtn: document.getElementById("header-sound-btn"),
      homePlayBtn: document.getElementById("home-play-btn"),
      homeInstructionsBtn: document.getElementById("home-instructions-btn"),
      homeSettingsBtn: document.getElementById("home-settings-btn"),
      homeSoundBtn: document.getElementById("home-sound-btn"),
      levelSelectGrid: document.getElementById("level-select-grid"),
      levelsProgressCaption: document.getElementById("levels-progress-caption"),
      summaryUnlocked: document.getElementById("summary-unlocked"),
      summaryCompleted: document.getElementById("summary-completed"),
      summaryStars: document.getElementById("summary-stars"),
      levelsResetProgressBtn: document.getElementById("levels-reset-progress-btn"),
      gameplayPauseBtn: document.getElementById("gameplay-pause-btn"),
      hudLevel: document.getElementById("hud-level"),
      hudChallenge: document.getElementById("hud-challenge"),
      hudBearing: document.getElementById("hud-bearing"),
      hudScore: document.getElementById("hud-score"),
      challengeTitle: document.getElementById("challenge-title"),
      challengePrompt: document.getElementById("challenge-prompt"),
      completeChallengeBtn: document.getElementById("complete-challenge-btn"),
      pauseLevelLabel: document.getElementById("pause-level-label"),
      pauseResumeBtn: document.getElementById("pause-resume-btn"),
      pauseRestartBtn: document.getElementById("pause-restart-btn"),
      victoryLevelLabel: document.getElementById("victory-level-label"),
      victoryStars: document.getElementById("victory-stars"),
      victoryMessage: document.getElementById("victory-message"),
      victoryScore: document.getElementById("victory-score"),
      victoryChallenges: document.getElementById("victory-challenges"),
      victoryCompleted: document.getElementById("victory-completed"),
      victoryNextBtn: document.getElementById("victory-next-btn"),
      victoryReplayBtn: document.getElementById("victory-replay-btn"),
      statsContainer: document.getElementById("project-stats"),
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

    function syncSoundUI(silent) {
      const on = Boolean(settings.soundEnabled);
      if (silent) {
        audio.setEnabled(false);
        if (on) {
          // Activate context-ready state without triggering an auto-chime.
          audio.setEnabled(true);
        }
      } else {
        audio.setEnabled(on);
      }

      const labelShort = on ? "Sound: On" : "Sound: Off";
      [els.headerSoundBtn, els.homeSoundBtn].forEach((btn) => {
        if (btn) {
          btn.textContent = labelShort;
          btn.setAttribute("aria-pressed", String(on));
        }
      });
      if (els.toggleAudioBtn) {
        els.toggleAudioBtn.textContent = on ? "Audio: Ready" : "Audio: Muted";
        els.toggleAudioBtn.setAttribute("aria-pressed", String(on));
      }
      if (els.settingSoundToggle) {
        els.settingSoundToggle.textContent = on ? "ON" : "OFF";
        els.settingSoundToggle.setAttribute("aria-pressed", String(on));
      }
    }

    function applySettings(silentSound) {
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

      syncSoundUI(silentSound);
      navigation.saveSettings(settings);
    }

    function renderGameplayHUD() {
      const lvl = voyageState.activeLevel;
      const deg = `${String(lvl.bearing).padStart(3, "0")}° ${lvl.cardinal}`;
      if (els.hudLevel) {
        els.hudLevel.textContent = `${lvl.id} · ${lvl.name}`;
      }
      if (els.hudChallenge) {
        els.hudChallenge.textContent = `${voyageState.challengeIndex} of ${lvl.challenges}`;
      }
      if (els.hudBearing) {
        els.hudBearing.textContent = deg;
      }
      if (els.hudScore) {
        els.hudScore.textContent = String(voyageState.score);
      }
      if (els.challengeTitle) {
        els.challengeTitle.textContent = `Challenge ${voyageState.challengeIndex}: ${lvl.name}`;
      }
      if (els.challengePrompt) {
        els.challengePrompt.textContent =
          voyageState.challengeIndex === 1
            ? `Plot bearing ${deg} on the compass and test the abacus, then advance to Challenge 2.`
            : `Complete the final calculation for ${lvl.name} to reach Victory!`;
      }
      if (els.completeChallengeBtn) {
        els.completeChallengeBtn.textContent =
          voyageState.challengeIndex < lvl.challenges
            ? "Complete Challenge 1 →"
            : "Finish Level & Victory →";
      }
      if (els.pauseLevelLabel) {
        els.pauseLevelLabel.textContent = `Paused · Level ${lvl.id}: ${lvl.name}`;
      }
    }

    function renderLevelsScreen() {
      const summary = progress.getSummary(progressState, config.levels);
      if (els.levelsProgressCaption) {
        els.levelsProgressCaption.textContent =
          summary.completed === summary.total
            ? "All 5 voyages completed! Replay any level to improve your stars."
            : "Complete each level to progressively unlock the next voyage.";
      }
      if (els.summaryUnlocked) {
        els.summaryUnlocked.textContent = `${summary.unlocked}/${summary.total}`;
      }
      if (els.summaryCompleted) {
        els.summaryCompleted.textContent = `${summary.completed}/${summary.total}`;
      }
      if (els.summaryStars) {
        els.summaryStars.textContent = `${summary.stars}/${summary.maxStars}`;
      }

      ui.renderLevelSelect(
        els.levelSelectGrid,
        config.levels,
        progressState,
        (level) => startLevel(level)
      );
    }

    function renderVictoryScreen(starsEarned, unlockedNext) {
      const lvl = voyageState.activeLevel;
      const summary = progress.getSummary(progressState, config.levels);
      const nextLevel = config.levels.find((item) => item.id === lvl.id + 1);

      if (els.victoryLevelLabel) {
        els.victoryLevelLabel.textContent = `Level ${lvl.id} Complete: ${lvl.name}`;
      }
      if (els.victoryStars) {
        ui.renderStars(els.victoryStars, starsEarned, 3);
      }
      if (els.victoryMessage) {
        if (unlockedNext) {
          els.victoryMessage.textContent =
            `Unlocked Level ${unlockedNext.id}: ${unlockedNext.name}! Earned ${starsEarned}/3 stars.`;
        } else if (nextLevel) {
          els.victoryMessage.textContent =
            `Well charted, Captain! Earned ${starsEarned}/3 stars. Ready for Level ${nextLevel.id}: ${nextLevel.name}.`;
        } else {
          els.victoryMessage.textContent =
            `All 5 levels cleared (${summary.stars}/${summary.maxStars} stars)! You mastered the Meridian Expedition.`;
        }
      }
      if (els.victoryScore) {
        els.victoryScore.textContent = String(voyageState.score);
      }
      if (els.victoryChallenges) {
        els.victoryChallenges.textContent = `${lvl.challenges}/${lvl.challenges}`;
      }
      if (els.victoryCompleted) {
        els.victoryCompleted.textContent = `${summary.completed}/${summary.total}`;
      }
      if (els.victoryNextBtn) {
        els.victoryNextBtn.hidden = !nextLevel;
        if (nextLevel) {
          els.victoryNextBtn.textContent = `Next: Level ${nextLevel.id} →`;
        }
      }
    }

    const router = navigation.createRouter({
      screens,
      onScreenChange(screenId, history) {
        const isHome = screenId === "home";
        if (els.headerHomeBtn) {
          els.headerHomeBtn.hidden = isHome;
        }
        if (els.headerBackBtn) {
          els.headerBackBtn.hidden = isHome || history.length === 0;
        }
        if (screenId === "levels") {
          renderLevelsScreen();
        }
      }
    });

    function startLevel(level) {
      const entry = progressState.levels[level.id];
      if (!entry || !entry.unlocked) {
        return;
      }
      voyageState.activeLevel = level;
      voyageState.challengeIndex = 1;
      voyageState.usedCompass = false;
      voyageState.usedAbacus = false;
      renderGameplayHUD();
      audio.playSail();
      router.go("gameplay");
    }

    function navigateTo(screenId, playSailTone) {
      if (playSailTone) {
        audio.playSail();
      } else {
        audio.playClick();
      }
      router.go(screenId);
    }

    function goBack() {
      audio.playClick();
      router.back("home");
    }

    function goHome() {
      audio.playClick();
      router.goHome();
    }

    function toggleSound() {
      settings.soundEnabled = !settings.soundEnabled;
      applySettings(false);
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

    // Initialize shared widgets & instruments
    ui.renderStats(els.statsContainer, config);
    if (ns.instruments && typeof ns.instruments.initAll === "function") {
      ns.instruments.initAll(config, audio, {
        onCompassChange() {
          voyageState.usedCompass = true;
        },
        onAbacusChange() {
          voyageState.usedAbacus = true;
        }
      });
    }
    renderLevelsScreen();
    renderGameplayHUD();

    if (els.levelsResetProgressBtn) {
      els.levelsResetProgressBtn.addEventListener("click", () => {
        progressState = progress.resetProgress(config.levels);
        voyageState.score = 0;
        renderLevelsScreen();
        renderGameplayHUD();
        audio.playClick();
      });
    }

    // Header & Home navigation
    if (els.headerBackBtn) {
      els.headerBackBtn.addEventListener("click", goBack);
    }
    if (els.headerHomeBtn) {
      els.headerHomeBtn.addEventListener("click", goHome);
    }
    if (els.homePlayBtn) {
      els.homePlayBtn.addEventListener("click", () => navigateTo("levels", true));
    }
    if (els.homeInstructionsBtn) {
      els.homeInstructionsBtn.addEventListener("click", () => navigateTo("instructions", false));
    }
    if (els.homeSettingsBtn) {
      els.homeSettingsBtn.addEventListener("click", () => navigateTo("settings", false));
    }

    // Declarative navigation & Back/Home buttons
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-nav");
        navigateTo(target, target === "levels" || target === "gameplay");
      });
    });
    document.querySelectorAll("[data-action='back']").forEach((btn) => {
      btn.addEventListener("click", goBack);
    });
    document.querySelectorAll("[data-action='home']").forEach((btn) => {
      btn.addEventListener("click", goHome);
    });

    // Gameplay actions (Pause & Challenge Completion -> Victory)
    if (els.gameplayPauseBtn) {
      els.gameplayPauseBtn.addEventListener("click", () => {
        renderGameplayHUD();
        navigateTo("pause", false);
      });
    }
    if (els.completeChallengeBtn) {
      els.completeChallengeBtn.addEventListener("click", () => {
        voyageState.score += 50;
        if (voyageState.challengeIndex < voyageState.activeLevel.challenges) {
          voyageState.challengeIndex += 1;
          renderGameplayHUD();
          audio.playSail();
        } else {
          // Award 1-3 stars based on instrument engagement during the level.
          let starsEarned = 1;
          if (voyageState.usedCompass) {
            starsEarned += 1;
          }
          if (voyageState.usedAbacus) {
            starsEarned += 1;
          }

          const result = progress.recordCompletion(
            progressState,
            config.levels,
            voyageState.activeLevel.id,
            starsEarned,
            voyageState.score
          );

          renderGameplayHUD();
          renderLevelsScreen();
          renderVictoryScreen(starsEarned, result.unlockedNext);
          audio.playVictory();
          router.go("victory");
        }
      });
    }

    // Pause actions
    if (els.pauseResumeBtn) {
      els.pauseResumeBtn.addEventListener("click", () => navigateTo("gameplay", true));
    }
    if (els.pauseRestartBtn) {
      els.pauseRestartBtn.addEventListener("click", () => startLevel(voyageState.activeLevel));
    }

    // Victory actions
    if (els.victoryNextBtn) {
      els.victoryNextBtn.addEventListener("click", () => {
        const nextLevel = config.levels.find((item) => item.id === voyageState.activeLevel.id + 1);
        if (nextLevel) {
          startLevel(nextLevel);
        } else {
          navigateTo("levels", false);
        }
      });
    }
    if (els.victoryReplayBtn) {
      els.victoryReplayBtn.addEventListener("click", () => startLevel(voyageState.activeLevel));
    }

    // Sound buttons synchronized across all screens
    [els.headerSoundBtn, els.homeSoundBtn, els.toggleAudioBtn, els.settingSoundToggle].forEach((btn) => {
      if (btn) {
        btn.addEventListener("click", toggleSound);
      }
    });

    // System check button on Gameplay compass card
    if (els.startBtn) {
      els.startBtn.addEventListener("click", () => {
        audio.playSail();
        ui.pulseCompass(els.compassHero);
        ui.setMessage(
          els.systemMessage,
          `${config.name} systems ready: all 6 screens, compass, chart & abacus online.`
        );
      });
    }

    // Settings controls
    if (els.settingCompassToggle) {
      els.settingCompassToggle.addEventListener("click", () => {
        settings.animateCompass = !settings.animateCompass;
        applySettings(true);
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
        applySettings(true);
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
        applySettings(true);
        audio.playClick();
        ui.setMessage(els.settingsMessage, `Difficulty saved: ${event.target.value}.`);
      });
    }
    if (els.settingResetBtn) {
      els.settingResetBtn.addEventListener("click", () => {
        settings = Object.assign({}, navigation.DEFAULT_SETTINGS);
        applySettings(true);
        audio.playClick();
        ui.setMessage(els.settingsMessage, "Settings reset to defaults.");
      });
    }

    // Escape key: Gameplay -> Pause, Pause -> Gameplay, elsewhere -> Back
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") {
        return;
      }
      const current = router.getCurrent();
      if (current === "gameplay") {
        renderGameplayHUD();
        navigateTo("pause", false);
      } else if (current === "pause") {
        navigateTo("gameplay", true);
      } else if (current !== "home") {
        goBack();
      }
    });

    // Apply initial persisted settings quietly on load
    applySettings(true);
    router.go("home", { clearHistory: true, force: true });
    initialized = true;
    console.info(`${config.name} (${config.phaseLabel}) initialized successfully.`);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
