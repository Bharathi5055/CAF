/**
 * COMPASS ABACUS — Progressive Level Unlock & Star Rating Store
 * Persists unlocked states, completion status, best stars (0-3),
 * and best score for all 5 levels in localStorage.
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "compass_abacus_progress_v1";

  function createDefaultProgress(levels) {
    const state = { levels: {} };
    levels.forEach((level, idx) => {
      state.levels[level.id] = {
        unlocked: idx === 0,
        completed: false,
        stars: 0,
        bestScore: 0
      };
    });
    return state;
  }

  function loadProgress(levels) {
    const fallback = createDefaultProgress(levels);
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.levels !== "object") {
        return fallback;
      }

      levels.forEach((level, idx) => {
        const saved = parsed.levels[level.id];
        if (saved) {
          fallback.levels[level.id] = {
            unlocked: idx === 0 ? true : Boolean(saved.unlocked),
            completed: Boolean(saved.completed),
            stars: Math.max(0, Math.min(3, Number(saved.stars) || 0)),
            bestScore: Math.max(0, Number(saved.bestScore) || 0)
          };
        }
      });

      // Guarantee progressive consistency: completing level N unlocks N+1.
      for (let i = 0; i < levels.length - 1; i += 1) {
        const current = fallback.levels[levels[i].id];
        const next = fallback.levels[levels[i + 1].id];
        if (current && current.completed && next) {
          next.unlocked = true;
        }
      }

      return fallback;
    } catch (err) {
      return fallback;
    }
  }

  function saveProgress(progress) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (err) {
      // Ignore storage quota or private browsing errors cleanly.
    }
  }

  function recordCompletion(progress, levels, levelId, starsEarned, score) {
    const entry = progress.levels[levelId];
    if (!entry) {
      return { unlockedNext: null };
    }

    const clampedStars = Math.max(1, Math.min(3, Number(starsEarned) || 1));
    entry.unlocked = true;
    entry.completed = true;
    entry.stars = Math.max(entry.stars, clampedStars);
    entry.bestScore = Math.max(entry.bestScore, Number(score) || 0);

    let unlockedNext = null;
    const currentIndex = levels.findIndex((lvl) => lvl.id === levelId);
    if (currentIndex >= 0 && currentIndex + 1 < levels.length) {
      const nextLevel = levels[currentIndex + 1];
      const nextEntry = progress.levels[nextLevel.id];
      if (nextEntry && !nextEntry.unlocked) {
        nextEntry.unlocked = true;
        unlockedNext = nextLevel;
      }
    }

    saveProgress(progress);
    return { unlockedNext };
  }

  function getSummary(progress, levels) {
    let unlocked = 0;
    let completed = 0;
    let stars = 0;
    const maxStars = levels.length * 3;

    levels.forEach((level) => {
      const entry = progress.levels[level.id];
      if (!entry) {
        return;
      }
      if (entry.unlocked) {
        unlocked += 1;
      }
      if (entry.completed) {
        completed += 1;
      }
      stars += entry.stars;
    });

    return { unlocked, completed, total: levels.length, stars, maxStars };
  }

  function resetProgress(levels) {
    const fresh = createDefaultProgress(levels);
    saveProgress(fresh);
    return fresh;
  }

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.progress = {
    loadProgress,
    saveProgress,
    recordCompletion,
    getSummary,
    resetProgress
  };
})(window);
