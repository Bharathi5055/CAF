/**
 * COMPASS ABACUS — Game Configuration & Static Data
 * Centralizes constants so future phases can extend levels,
 * challenges, and assets without modifying core bootstrap logic.
 */
(function (global) {
  "use strict";

  const GAME_CONFIG = Object.freeze({
    name: "COMPASS ABACUS",
    theme: "Nautical Adventure",
    phase: 1,
    phaseLabel: "Phase 1 · Foundation",
    totalLevels: 5,
    challengesPerLevel: 2,
    totalChallenges: 10,
    totalPhases: 20,
    assets: {
      imagesDir: "images/",
      audioDir: "audio/",
      assetsDir: "assets/",
      compassEmblem: "images/compass-rose.svg"
    },
    levels: [
      { id: 1, name: "Harbor Bearings", challenges: 2, status: "Planned" },
      { id: 2, name: "Tradewind Reckoning", challenges: 2, status: "Planned" },
      { id: 3, name: "Coral Drift", challenges: 2, status: "Planned" },
      { id: 4, name: "Stormwatch Crossing", challenges: 2, status: "Planned" },
      { id: 5, name: "Meridian Vault", challenges: 2, status: "Planned" }
    ]
  });

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.config = GAME_CONFIG;
})(window);
