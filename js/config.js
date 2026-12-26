/**
 * COMPASS ABACUS — Game Configuration & Static Data
 * Centralizes constants so future phases can extend levels,
 * challenges, chart waypoints, and assets cleanly.
 */
(function (global) {
  "use strict";

  const GAME_CONFIG = Object.freeze({
    name: "COMPASS ABACUS",
    theme: "Nautical Adventure",
    phase: 4,
    phaseLabel: "Phase 4 · Screen Navigation",
    totalLevels: 5,
    challengesPerLevel: 2,
    totalChallenges: 10,
    totalPhases: 20,
    assets: {
      imagesDir: "images/",
      audioDir: "audio/",
      assetsDir: "assets/",
      compassEmblem: "images/compass-rose.svg",
      oceanMap: "images/ocean-map.svg",
      navigationChart: "images/navigation-chart.svg",
      abacusEmblem: "images/abacus-instrument.svg"
    },
    bearings: [
      { label: "N", degrees: 0 },
      { label: "NE", degrees: 45 },
      { label: "E", degrees: 90 },
      { label: "SE", degrees: 135 },
      { label: "S", degrees: 180 },
      { label: "SW", degrees: 225 },
      { label: "W", degrees: 270 },
      { label: "NW", degrees: 315 }
    ],
    levels: [
      { id: 1, name: "Harbor Bearings", difficulty: "Easy", difficultyRank: 1, challenges: 2, status: "Planned", bearing: 45, cardinal: "NE", x: 13.75, y: 69.5 },
      { id: 2, name: "Tradewind Reckoning", difficulty: "Moderate", difficultyRank: 2, challenges: 2, status: "Planned", bearing: 90, cardinal: "E", x: 32.5, y: 33.7 },
      { id: 3, name: "Coral Drift", difficulty: "Challenging", difficultyRank: 3, challenges: 2, status: "Planned", bearing: 135, cardinal: "SE", x: 54.0, y: 64.7 },
      { id: 4, name: "Stormwatch Crossing", difficulty: "Hard", difficultyRank: 4, challenges: 2, status: "Planned", bearing: 45, cardinal: "NE", x: 71.25, y: 37.4 },
      { id: 5, name: "Meridian Vault", difficulty: "Expert", difficultyRank: 5, challenges: 2, status: "Planned", bearing: 180, cardinal: "S", x: 87.25, y: 79.5 }
    ]
  });

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.config = GAME_CONFIG;
})(window);
