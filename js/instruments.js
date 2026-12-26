/**
 * COMPASS ABACUS — Interactive Nautical Instruments
 * Powers the live compass needle, parchment navigation chart waypoints,
 * and the four-rod shipboard abacus.
 */
(function (global) {
  "use strict";

  function formatDegrees(deg) {
    return `${String(((deg % 360) + 360) % 360).padStart(3, "0")}°`;
  }

  function cardinalFromDegrees(deg) {
    const labels = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
    return labels[index];
  }

  function initCompass(config, audio, callbacks) {
    const needle = document.getElementById("compass-needle");
    const headingEl = document.getElementById("compass-heading");
    const cardinalEl = document.getElementById("compass-cardinal");
    const controlsEl = document.getElementById("compass-controls");

    if (!needle || !headingEl || !cardinalEl || !controlsEl) {
      return { setBearing: function () {} };
    }

    const buttons = [];

    function setBearing(degrees, silent) {
      const normalized = ((degrees % 360) + 360) % 360;
      const cardinal = cardinalFromDegrees(normalized);
      needle.style.transform = `rotate(${normalized}deg)`;
      headingEl.textContent = formatDegrees(normalized);
      cardinalEl.textContent = cardinal;

      buttons.forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.degrees) === normalized);
      });

      if (!silent) {
        if (audio && typeof audio.playCompassTick === "function") {
          audio.playCompassTick();
        }
        if (callbacks && typeof callbacks.onCompassChange === "function") {
          callbacks.onCompassChange(normalized, cardinal);
        }
      }
    }

    controlsEl.innerHTML = "";
    config.bearings.forEach((entry) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bearing-btn";
      btn.textContent = entry.label;
      btn.dataset.degrees = String(entry.degrees);
      btn.setAttribute("aria-label", `Set compass heading to ${entry.label} (${entry.degrees} degrees)`);
      btn.addEventListener("click", () => setBearing(entry.degrees, false));
      controlsEl.appendChild(btn);
      buttons.push(btn);
    });

    setBearing(0, true);
    return { setBearing };
  }

  function initNavigationChart(config, compass) {
    const chartFrame = document.getElementById("chart-frame");
    const infoEl = document.getElementById("chart-info");
    if (!chartFrame || !infoEl) {
      return;
    }

    const pins = [];

    function selectWaypoint(level, silent) {
      pins.forEach((pin) => {
        pin.classList.toggle("active", Number(pin.dataset.levelId) === level.id);
      });

      infoEl.innerHTML = "";
      const title = document.createElement("strong");
      title.textContent = `Waypoint ${level.id}: ${level.name}`;
      const meta = document.createElement("span");
      meta.className = "chart-info-meta";
      meta.textContent = `Bearing ${formatDegrees(level.bearing)} ${level.cardinal} · ${level.challenges} Challenges`;
      infoEl.appendChild(title);
      infoEl.appendChild(meta);

      if (compass && typeof compass.setBearing === "function") {
        compass.setBearing(level.bearing, silent);
      }
    }

    config.levels.forEach((level) => {
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "chart-waypoint";
      pin.textContent = String(level.id);
      pin.dataset.levelId = String(level.id);
      pin.style.left = `${level.x}%`;
      pin.style.top = `${level.y}%`;
      pin.setAttribute("aria-label", `Waypoint ${level.id}: ${level.name}`);
      pin.addEventListener("click", () => selectWaypoint(level, false));
      chartFrame.appendChild(pin);
      pins.push(pin);
    });

    if (config.levels.length > 0) {
      selectWaypoint(config.levels[0], true);
    }
  }

  function initAbacus(audio, callbacks) {
    const board = document.getElementById("abacus-board");
    const readout = document.getElementById("abacus-readout");
    const resetBtn = document.getElementById("abacus-reset-btn");
    if (!board || !readout) {
      return;
    }

    const placeNames = ["Thousands", "Hundreds", "Tens", "Ones"];
    const rodsState = [
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 },
      { heaven: false, earth: 0 }
    ];

    const rodElements = [];

    function updateDisplay() {
      let total = 0;
      rodsState.forEach((rod, index) => {
        const value = (rod.heaven ? 5 : 0) + rod.earth;
        total = total * 10 + value;

        const refs = rodElements[index];
        refs.heavenBead.classList.toggle("active", rod.heaven);
        refs.heavenBead.setAttribute("aria-pressed", String(rod.heaven));

        refs.earthBeads.forEach((bead, beadIdx) => {
          const isActive = beadIdx < rod.earth;
          bead.classList.toggle("active", isActive);
          bead.setAttribute("aria-pressed", String(isActive));
        });
      });

      readout.textContent = String(total).padStart(4, "0");
    }

    rodsState.forEach((_, rodIndex) => {
      const rodEl = document.createElement("div");
      rodEl.className = "abacus-rod";

      const upper = document.createElement("div");
      upper.className = "rod-upper";
      const heavenBead = document.createElement("button");
      heavenBead.type = "button";
      heavenBead.className = "abacus-bead bead-heaven";
      heavenBead.setAttribute("aria-label", `${placeNames[rodIndex]} heaven bead (value 5)`);
      heavenBead.addEventListener("click", () => {
        rodsState[rodIndex].heaven = !rodsState[rodIndex].heaven;
        updateDisplay();
        if (audio && typeof audio.playBead === "function") {
          audio.playBead();
        }
        if (callbacks && typeof callbacks.onAbacusChange === "function") {
          callbacks.onAbacusChange(readout.textContent);
        }
      });
      upper.appendChild(heavenBead);

      const lower = document.createElement("div");
      lower.className = "rod-lower";
      const earthBeads = [];
      for (let i = 0; i < 4; i += 1) {
        const bead = document.createElement("button");
        bead.type = "button";
        bead.className = "abacus-bead bead-earth";
        bead.setAttribute("aria-label", `${placeNames[rodIndex]} earth bead ${i + 1} (value 1)`);
        bead.addEventListener("click", () => {
          const targetCount = i + 1;
          rodsState[rodIndex].earth =
            rodsState[rodIndex].earth === targetCount ? i : targetCount;
          updateDisplay();
          if (audio && typeof audio.playBead === "function") {
            audio.playBead();
          }
          if (callbacks && typeof callbacks.onAbacusChange === "function") {
            callbacks.onAbacusChange(readout.textContent);
          }
        });
        lower.appendChild(bead);
        earthBeads.push(bead);
      }

      rodEl.appendChild(upper);
      rodEl.appendChild(lower);
      board.appendChild(rodEl);
      rodElements.push({ heavenBead, earthBeads });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        rodsState.forEach((rod) => {
          rod.heaven = false;
          rod.earth = 0;
        });
        updateDisplay();
        if (audio && typeof audio.playClick === "function") {
          audio.playClick();
        }
      });
    }

    updateDisplay();
  }

  function initAll(config, audio, callbacks) {
    const compass = initCompass(config, audio, callbacks);
    initNavigationChart(config, compass);
    initAbacus(audio, callbacks);
  }

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.instruments = {
    initAll
  };
})(window);
