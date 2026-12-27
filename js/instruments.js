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
    const breakdownEl = document.getElementById("abacus-breakdown");
    const resetBtn = document.getElementById("abacus-reset-btn");
    const randomBtn = document.getElementById("abacus-random-btn");
    if (!board || !readout) {
      return;
    }

    const places = [
      { short: "10K", label: "Ten-Th.", multiplier: 10000 },
      { short: "1K", label: "Thous.", multiplier: 1000 },
      { short: "H", label: "Hunds.", multiplier: 100 },
      { short: "T", label: "Tens", multiplier: 10 },
      { short: "O", label: "Ones", multiplier: 1 }
    ];

    const rodsState = places.map(() => ({ heaven: false, earth: 0 }));
    const rodElements = [];

    function notifyChange(total) {
      if (callbacks && typeof callbacks.onAbacusChange === "function") {
        callbacks.onAbacusChange(total);
      }
    }

    function setRodDigit(rodIndex, digit) {
      const clamped = Math.max(0, Math.min(9, digit));
      rodsState[rodIndex].heaven = clamped >= 5;
      rodsState[rodIndex].earth = clamped % 5;
    }

    function updateDisplay() {
      let total = 0;
      const parts = [];

      rodsState.forEach((rod, index) => {
        const value = (rod.heaven ? 5 : 0) + rod.earth;
        total = total * 10 + value;
        if (value > 0) {
          parts.push(`${value}×${places[index].short}`);
        }

        const refs = rodElements[index];
        refs.heavenBead.classList.toggle("active", rod.heaven);
        refs.heavenBead.setAttribute("aria-pressed", String(rod.heaven));

        refs.earthBeads.forEach((bead, beadIdx) => {
          const isActive = beadIdx < rod.earth;
          bead.classList.toggle("active", isActive);
          bead.setAttribute("aria-pressed", String(isActive));
        });

        refs.digitEl.textContent = String(value);
      });

      readout.textContent = String(total).padStart(places.length, "0");
      if (breakdownEl) {
        breakdownEl.textContent =
          parts.length > 0 ? `${parts.join(" + ")} = ${total.toLocaleString()}` : "All beads resting · Value 0";
      }
      return total;
    }

    board.innerHTML = "";

    places.forEach((place, rodIndex) => {
      const rowEl = document.createElement("div");
      rowEl.className = "abacus-row";

      // Left place-value brass plaque
      const badge = document.createElement("div");
      badge.className = "rod-place-badge";
      const badgeMain = document.createElement("span");
      badgeMain.textContent = place.short;
      const badgeSub = document.createElement("span");
      badgeSub.className = "rod-place-sub";
      badgeSub.textContent = place.label;
      badge.appendChild(badgeMain);
      badge.appendChild(badgeSub);

      // Horizontal brass rod track
      const track = document.createElement("div");
      track.className = "rod-track";

      const heavenZone = document.createElement("div");
      heavenZone.className = "rod-zone-heaven";
      const heavenBead = document.createElement("button");
      heavenBead.type = "button";
      heavenBead.className = "abacus-bead bead-heaven";
      heavenBead.setAttribute("aria-label", `${place.label} gold bead (value 5)`);
      heavenBead.addEventListener("click", () => {
        rodsState[rodIndex].heaven = !rodsState[rodIndex].heaven;
        const total = updateDisplay();
        if (audio && typeof audio.playBead === "function") {
          audio.playBead();
        }
        notifyChange(total);
      });
      heavenZone.appendChild(heavenBead);

      const divider = document.createElement("div");
      divider.className = "rod-divider";
      divider.setAttribute("aria-hidden", "true");

      const earthZone = document.createElement("div");
      earthZone.className = "rod-zone-earth";
      const earthBeads = [];
      for (let i = 0; i < 4; i += 1) {
        const bead = document.createElement("button");
        bead.type = "button";
        bead.className = "abacus-bead bead-earth";
        bead.setAttribute("aria-label", `${place.label} teal bead ${i + 1} (value 1)`);
        bead.addEventListener("click", () => {
          const targetCount = i + 1;
          rodsState[rodIndex].earth =
            rodsState[rodIndex].earth === targetCount ? i : targetCount;
          const total = updateDisplay();
          if (audio && typeof audio.playBead === "function") {
            audio.playBead();
          }
          notifyChange(total);
        });
        earthZone.appendChild(bead);
        earthBeads.push(bead);
      }

      track.appendChild(heavenZone);
      track.appendChild(divider);
      track.appendChild(earthZone);

      // Right numeric indicator with stepper buttons
      const valueWrap = document.createElement("div");
      valueWrap.className = "rod-value-wrap";

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "rod-step-btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `Decrease ${place.label}`);
      minusBtn.addEventListener("click", () => {
        const current = (rodsState[rodIndex].heaven ? 5 : 0) + rodsState[rodIndex].earth;
        if (current > 0) {
          setRodDigit(rodIndex, current - 1);
          const total = updateDisplay();
          if (audio && typeof audio.playBead === "function") {
            audio.playBead();
          }
          notifyChange(total);
        }
      });

      const digitEl = document.createElement("span");
      digitEl.className = "rod-digit";
      digitEl.textContent = "0";
      digitEl.setAttribute("aria-label", `${place.label} digit`);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "rod-step-btn";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `Increase ${place.label}`);
      plusBtn.addEventListener("click", () => {
        const current = (rodsState[rodIndex].heaven ? 5 : 0) + rodsState[rodIndex].earth;
        if (current < 9) {
          setRodDigit(rodIndex, current + 1);
          const total = updateDisplay();
          if (audio && typeof audio.playBead === "function") {
            audio.playBead();
          }
          notifyChange(total);
        }
      });

      valueWrap.appendChild(minusBtn);
      valueWrap.appendChild(digitEl);
      valueWrap.appendChild(plusBtn);

      rowEl.appendChild(badge);
      rowEl.appendChild(track);
      rowEl.appendChild(valueWrap);
      board.appendChild(rowEl);
      rodElements.push({ heavenBead, earthBeads, digitEl });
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

    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        rodsState.forEach((_, idx) => {
          setRodDigit(idx, Math.floor(Math.random() * 10));
        });
        const total = updateDisplay();
        if (audio && typeof audio.playCompassTick === "function") {
          audio.playCompassTick();
        }
        notifyChange(total);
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
