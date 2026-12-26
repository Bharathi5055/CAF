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

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.ui = {
    renderStats,
    renderLevels,
    setMessage,
    pulseCompass
  };
})(window);
