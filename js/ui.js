/**
 * COMPASS ABACUS — UI Rendering Helpers
 * Responsible for DOM rendering and visual feedback on the foundation screen.
 */
(function (global) {
  "use strict";

  function createElement(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof textContent === "string") {
      el.textContent = textContent;
    }
    return el;
  }

  function renderStats(container, config) {
    if (!container || !config) {
      return;
    }
    container.innerHTML = "";

    const stats = [
      { value: String(config.totalLevels), label: "Levels" },
      { value: String(config.totalChallenges), label: "Challenges" },
      { value: String(config.totalPhases), label: "Phases" },
      { value: `${config.phase}/${config.totalPhases}`, label: "Current" }
    ];

    stats.forEach((stat) => {
      const tile = createElement("div", "stat-tile");
      tile.appendChild(createElement("span", "stat-value", stat.value));
      tile.appendChild(createElement("span", "stat-label", stat.label));
      container.appendChild(tile);
    });
  }

  function renderLevels(container, levels) {
    if (!container || !Array.isArray(levels)) {
      return;
    }
    container.innerHTML = "";

    levels.forEach((level) => {
      const card = createElement("article", "level-card");
      card.appendChild(createElement("span", "level-number", `Level ${level.id}`));
      card.appendChild(createElement("h3", "level-title", level.name));
      card.appendChild(
        createElement("p", "level-meta", `${level.challenges} challenges · ${level.status}`)
      );
      container.appendChild(card);
    });
  }

  function setMessage(element, message) {
    if (element) {
      element.textContent = message;
    }
  }

  function pulseCompass(imageEl) {
    if (!imageEl) {
      return;
    }
    imageEl.classList.remove("spinning");
    // Trigger reflow so the rotation restarts cleanly on repeated clicks.
    void imageEl.offsetWidth;
    imageEl.classList.add("spinning");
  }

  function renderStars(container, earnedCount, totalCount) {
    if (!container) {
      return;
    }
    container.innerHTML = "";
    const total = totalCount || 3;
    for (let i = 1; i <= total; i += 1) {
      const star = createElement(
        "span",
        i <= earnedCount ? "star-icon earned" : "star-icon",
        "★"
      );
      star.setAttribute("aria-hidden", "true");
      container.appendChild(star);
    }
    container.setAttribute("aria-label", `${earnedCount} out of ${total} stars`);
  }

  function renderDifficultyMeter(rank, label) {
    const row = createElement("div", "difficulty-row");
    row.appendChild(createElement("span", "", `Difficulty: ${label}`));

    const pips = createElement("div", "difficulty-pips");
    pips.setAttribute("aria-label", `Difficulty ${rank} of 5`);
    for (let i = 1; i <= 5; i += 1) {
      const pipClass = i <= rank ? `diff-pip filled rank-${rank}` : "diff-pip";
      pips.appendChild(createElement("span", pipClass));
    }
    row.appendChild(pips);
    return row;
  }

  function renderLevelSelect(container, levels, progressState, onSelectLevel) {
    if (!container || !Array.isArray(levels)) {
      return;
    }
    container.innerHTML = "";

    levels.forEach((level) => {
      const entry = (progressState && progressState.levels && progressState.levels[level.id]) || {
        unlocked: level.id === 1,
        completed: false,
        stars: 0,
        bestScore: 0
      };

      const isLocked = !entry.unlocked;
      const isDone = entry.completed;

      let cardClass = "level-select-card";
      if (isLocked) {
        cardClass += " locked";
      } else if (isDone) {
        cardClass += " completed";
      }
      const card = createElement("article", cardClass);

      const top = createElement("div", "level-card-top");
      top.appendChild(createElement("span", "level-number", `Level ${level.id}`));

      let statusText = "Unlocked";
      let statusClass = "level-status-pill";
      if (isLocked) {
        statusText = "🔒 Locked";
        statusClass += " locked";
      } else if (isDone) {
        statusText = "✓ Completed";
        statusClass += " done";
      }
      top.appendChild(createElement("span", statusClass, statusText));
      card.appendChild(top);

      card.appendChild(createElement("h3", "level-title", level.name));
      card.appendChild(renderDifficultyMeter(level.difficultyRank || level.id, level.difficulty || "Standard"));

      const starsRow = createElement("div", "star-row");
      renderStars(starsRow, entry.stars, 3);
      card.appendChild(starsRow);

      card.appendChild(
        createElement(
          "p",
          "level-meta",
          `Bearing ${String(level.bearing).padStart(3, "0")}° ${level.cardinal} · ${level.challenges} Challenges`
        )
      );

      if (isLocked) {
        card.appendChild(
          createElement("p", "level-lock-note", `Complete Level ${level.id - 1} to unlock`)
        );
        const lockedBtn = createElement("button", "btn btn-locked btn-small", "Locked");
        lockedBtn.type = "button";
        lockedBtn.disabled = true;
        card.appendChild(lockedBtn);
      } else {
        const playBtn = createElement(
          "button",
          isDone ? "btn btn-secondary btn-small" : "btn btn-primary btn-small",
          isDone ? "Replay Level" : "Set Sail"
        );
        playBtn.type = "button";
        playBtn.addEventListener("click", () => {
          if (typeof onSelectLevel === "function") {
            onSelectLevel(level);
          }
        });
        card.appendChild(playBtn);
      }

      container.appendChild(card);
    });
  }

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.ui = {
    renderStats,
    renderLevels,
    renderStars,
    renderLevelSelect,
    setMessage,
    pulseCompass
  };
})(window);
