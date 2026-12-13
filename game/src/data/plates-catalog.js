// Complete hand-authored data tables: 48 Print Plates, 4 Editions, 4 Maze Generators, 4 Ink Conditions, 4 Play Modes, 144 Seals.
(function (root) {
  'use strict';

  const INK_CONDITIONS = {
    crisp: {
      id: 'crisp',
      name: 'Crisp Proof',
      shortName: 'CRISP INK',
      misprintPenaltySec: 8,
      moveDuration: 0.112,
      deadlineBonusSec: 55,
      scoreMult: 1.0,
      summary: 'Backtracker Folio · +8s Misprint tax'
    },
    wet: {
      id: 'wet',
      name: 'Wet Ink',
      shortName: 'WET INK',
      misprintPenaltySec: 10,
      moveDuration: 0.106,
      deadlineBonusSec: 46,
      scoreMult: 1.15,
      summary: 'Scored Galley · Brayer Rollers · +10s tax'
    },
    heavy: {
      id: 'heavy',
      name: 'Heavy Impression',
      shortName: 'HEAVY INK',
      misprintPenaltySec: 12,
      moveDuration: 0.103,
      deadlineBonusSec: 42,
      scoreMult: 1.25,
      summary: 'Prim Turntable Chase · 3 Seals · +12s tax'
    },
    fastdry: {
      id: 'fastdry',
      name: 'Fast-Dry Rush',
      shortName: 'FAST-DRY',
      misprintPenaltySec: 14,
      moveDuration: 0.097,
      deadlineBonusSec: 36,
      scoreMult: 1.4,
      summary: 'Spiral Press-Bed · Strict clock · +14s tax'
    }
  };

  const MAZE_GENERATORS = {
    backtracker: { id: 'backtracker', name: 'Backtracker Folio', shortName: 'BACKTRACKER' },
    galley: { id: 'galley', name: 'Braided Galley', shortName: 'BRAIDED GALLEY' },
    prim: { id: 'prim', name: 'Prim Chamber Tree', shortName: 'PRIM CHASE' },
    spiral: { id: 'spiral', name: 'Spiral Press-Bed', shortName: 'SPIRAL BED' }
  };

  const PLAY_MODES = [
    {
      id: 'campaign',
      name: 'Edition Campaign',
      shortName: 'CAMPAIGN',
      description: 'Master 48 Plates across 4 Generators & beat Par Ghost.',
      zeroMisprintFail: false,
      timeMult: 1.0
    },
    {
      id: 'speed',
      name: 'Speed Proof',
      shortName: 'SPEED PROOF',
      description: 'Tighter press clock (-20% limit) for 1.35× Proof Score.',
      zeroMisprintFail: false,
      timeMult: 0.8
    },
    {
      id: 'flawless',
      name: 'Zero-Misprint',
      shortName: 'ZERO-MISPRINT',
      description: 'One dead-end Misprint or Brayer smear rejects the sheet.',
      zeroMisprintFail: true,
      timeMult: 1.05
    },
    {
      id: 'daily',
      name: 'Daily Press Seed',
      shortName: 'DAILY SEED',
      description: 'Deterministic daily seeded labyrinth (#2026-12-13) + Ghost.',
      zeroMisprintFail: false,
      timeMult: 0.95
    }
  ];

  const EDITIONS = [
    { id: 1, numeral: 'I', name: 'Broadsheet Folio', inkId: 'crisp', generatorId: 'backtracker', startPlate: 1, endPlate: 12 },
    { id: 2, numeral: 'II', name: 'Scored Galley', inkId: 'wet', generatorId: 'galley', startPlate: 13, endPlate: 24 },
    { id: 3, numeral: 'III', name: 'Turntable Chase', inkId: 'heavy', generatorId: 'prim', startPlate: 25, endPlate: 36 },
    { id: 4, numeral: 'IV', name: 'Master Quarto', inkId: 'fastdry', generatorId: 'spiral', startPlate: 37, endPlate: 48 }
  ];

  const PLATES = [
    // Edition I — Broadsheet Folio (Plates 01-12, Recursive Backtracker, Crisp Ink)
    { id: 1, editionId: 1, title: 'First Proof', inkId: 'crisp', generatorId: 'backtracker', seed: 1011, loops: 5, scoredWalls: 2, troughs: 0, turntables: 0, brayers: 0, proofs: 1, knife: 2, bridge: 0, recall: 1, parSeconds: 56 },
    { id: 2, editionId: 1, title: 'Margin Fold', inkId: 'crisp', generatorId: 'backtracker', seed: 1024, loops: 4, scoredWalls: 2, troughs: 1, turntables: 0, brayers: 0, proofs: 1, knife: 2, bridge: 1, recall: 1, parSeconds: 60 },
    { id: 3, editionId: 1, title: 'Deckle Alley', inkId: 'crisp', generatorId: 'backtracker', seed: 1039, loops: 4, scoredWalls: 2, troughs: 1, turntables: 1, brayers: 0, proofs: 2, knife: 2, bridge: 1, recall: 1, parSeconds: 64 },
    { id: 4, editionId: 1, title: 'Lead Furniture', inkId: 'crisp', generatorId: 'backtracker', seed: 1052, loops: 4, scoredWalls: 3, troughs: 1, turntables: 1, brayers: 0, proofs: 2, knife: 2, bridge: 1, recall: 1, parSeconds: 66 },
    { id: 5, editionId: 1, title: 'Roller Track', inkId: 'crisp', generatorId: 'backtracker', seed: 1067, loops: 3, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 70 },
    { id: 6, editionId: 1, title: 'Folio Proof', inkId: 'crisp', generatorId: 'backtracker', seed: 1083, loops: 3, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 72 },
    { id: 7, editionId: 1, title: 'Scored Galley', inkId: 'wet', generatorId: 'galley', seed: 2077, loops: 4, scoredWalls: 2, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 75, curatedHero: true },
    { id: 8, editionId: 1, title: 'Kerning Bend', inkId: 'crisp', generatorId: 'backtracker', seed: 1111, loops: 3, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 73 },
    { id: 9, editionId: 1, title: 'Rag Gutter', inkId: 'crisp', generatorId: 'backtracker', seed: 1129, loops: 3, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 74 },
    { id: 10, editionId: 1, title: 'Type Case', inkId: 'crisp', generatorId: 'backtracker', seed: 1147, loops: 3, scoredWalls: 3, troughs: 2, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 75 },
    { id: 11, editionId: 1, title: 'Galley Proof', inkId: 'crisp', generatorId: 'backtracker', seed: 1163, loops: 3, scoredWalls: 3, troughs: 2, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 76 },
    { id: 12, editionId: 1, title: 'Folio Finale', inkId: 'crisp', generatorId: 'backtracker', seed: 1181, loops: 3, scoredWalls: 4, troughs: 2, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 78 },

    // Edition II — Scored Galley (Plates 13-24, Braided Galley Generator, Wet Ink)
    { id: 13, editionId: 2, title: 'Cutter Seam', inkId: 'wet', generatorId: 'galley', seed: 2089, loops: 5, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 76 },
    { id: 14, editionId: 2, title: 'Vermilion Cut', inkId: 'wet', generatorId: 'galley', seed: 2103, loops: 4, scoredWalls: 3, troughs: 2, turntables: 1, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 78 },
    { id: 15, editionId: 2, title: 'Double Rule', inkId: 'wet', generatorId: 'galley', seed: 2117, loops: 4, scoredWalls: 4, troughs: 2, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 80 },
    { id: 16, editionId: 2, title: 'Offset Proof', inkId: 'wet', generatorId: 'galley', seed: 2131, loops: 4, scoredWalls: 4, troughs: 3, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 81 },
    { id: 17, editionId: 2, title: 'Brayer Rail', inkId: 'wet', generatorId: 'galley', seed: 2149, loops: 4, scoredWalls: 4, troughs: 2, turntables: 2, brayers: 2, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 82 },
    { id: 18, editionId: 2, title: 'Slit Corridor', inkId: 'wet', generatorId: 'galley', seed: 2167, loops: 4, scoredWalls: 4, troughs: 3, turntables: 2, brayers: 2, proofs: 2, knife: 4, bridge: 2, recall: 2, parSeconds: 83 },
    { id: 19, editionId: 2, title: 'Ink Trough', inkId: 'wet', generatorId: 'galley', seed: 2183, loops: 3, scoredWalls: 4, troughs: 3, turntables: 2, brayers: 2, proofs: 2, knife: 4, bridge: 3, recall: 2, parSeconds: 84 },
    { id: 20, editionId: 2, title: 'Knife Run', inkId: 'wet', generatorId: 'galley', seed: 2201, loops: 3, scoredWalls: 5, troughs: 3, turntables: 2, brayers: 2, proofs: 2, knife: 4, bridge: 3, recall: 2, parSeconds: 85 },
    { id: 21, editionId: 2, title: 'Wet Margin', inkId: 'wet', generatorId: 'galley', seed: 2219, loops: 3, scoredWalls: 5, troughs: 3, turntables: 2, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 86 },
    { id: 22, editionId: 2, title: 'Chatter Cut', inkId: 'wet', generatorId: 'galley', seed: 2237, loops: 3, scoredWalls: 5, troughs: 3, turntables: 2, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 87 },
    { id: 23, editionId: 2, title: 'Galley Twin', inkId: 'wet', generatorId: 'galley', seed: 2251, loops: 3, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 88 },
    { id: 24, editionId: 2, title: 'Galley Climax', inkId: 'wet', generatorId: 'galley', seed: 2269, loops: 3, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 90 },

    // Edition III — Turntable Chase (Plates 25-36, Prim Chamber Generator, Heavy Impression)
    { id: 25, editionId: 3, title: 'Quoin Lock', inkId: 'heavy', generatorId: 'prim', seed: 3163, loops: 3, scoredWalls: 4, troughs: 2, turntables: 2, brayers: 1, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 82 },
    { id: 26, editionId: 3, title: 'Woodcut Spine', inkId: 'heavy', generatorId: 'prim', seed: 3181, loops: 3, scoredWalls: 4, troughs: 3, turntables: 2, brayers: 2, proofs: 3, knife: 3, bridge: 2, recall: 2, parSeconds: 86 },
    { id: 27, editionId: 3, title: 'Chisel Fork', inkId: 'heavy', generatorId: 'prim', seed: 3199, loops: 3, scoredWalls: 4, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 3, bridge: 2, recall: 2, parSeconds: 88 },
    { id: 28, editionId: 3, title: 'Blind Stamp', inkId: 'heavy', generatorId: 'prim', seed: 3217, loops: 2, scoredWalls: 4, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 3, bridge: 3, recall: 2, parSeconds: 90 },
    { id: 29, editionId: 3, title: 'Halftone Weir', inkId: 'heavy', generatorId: 'prim', seed: 3233, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 91 },
    { id: 30, editionId: 3, title: 'Iron Chase', inkId: 'heavy', generatorId: 'prim', seed: 3251, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 92 },
    { id: 31, editionId: 3, title: 'Brass Pivot', inkId: 'heavy', generatorId: 'prim', seed: 3271, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 93 },
    { id: 32, editionId: 3, title: 'Ratchet Lock', inkId: 'heavy', generatorId: 'prim', seed: 3299, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 94 },
    { id: 33, editionId: 3, title: 'Deep Relief', inkId: 'heavy', generatorId: 'prim', seed: 3313, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 95 },
    { id: 34, editionId: 3, title: 'Twin Roller', inkId: 'heavy', generatorId: 'prim', seed: 3331, loops: 2, scoredWalls: 5, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 96 },
    { id: 35, editionId: 3, title: 'Quoin Vault', inkId: 'heavy', generatorId: 'prim', seed: 3347, loops: 2, scoredWalls: 5, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 97 },
    { id: 36, editionId: 3, title: 'Chase Crown', inkId: 'heavy', generatorId: 'prim', seed: 3361, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 98 },

    // Edition IV — Master Quarto (Plates 37-48, Spiral Press-Bed Generator, Fast-Dry Rush)
    { id: 37, editionId: 4, title: 'Hot Metal Run', inkId: 'fastdry', generatorId: 'spiral', seed: 4271, loops: 3, scoredWalls: 5, troughs: 3, turntables: 2, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 86 },
    { id: 38, editionId: 4, title: 'Gutter Sprint', inkId: 'fastdry', generatorId: 'spiral', seed: 4289, loops: 3, scoredWalls: 5, troughs: 3, turntables: 2, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 87 },
    { id: 39, editionId: 4, title: 'Reglet Maze', inkId: 'fastdry', generatorId: 'spiral', seed: 4307, loops: 2, scoredWalls: 5, troughs: 3, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 88 },
    { id: 40, editionId: 4, title: 'Proofreader', inkId: 'fastdry', generatorId: 'spiral', seed: 4327, loops: 2, scoredWalls: 5, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 90 },
    { id: 41, editionId: 4, title: 'Colophon Trap', inkId: 'fastdry', generatorId: 'spiral', seed: 4349, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 91 },
    { id: 42, editionId: 4, title: 'Spiral Folio', inkId: 'fastdry', generatorId: 'spiral', seed: 4373, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 92 },
    { id: 43, editionId: 4, title: 'Dry Press', inkId: 'fastdry', generatorId: 'spiral', seed: 4391, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 93 },
    { id: 44, editionId: 4, title: 'Razor Galley', inkId: 'fastdry', generatorId: 'spiral', seed: 4409, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 94 },
    { id: 45, editionId: 4, title: 'Quarto Lock', inkId: 'fastdry', generatorId: 'spiral', seed: 4423, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 95 },
    { id: 46, editionId: 4, title: 'Press Rush', inkId: 'fastdry', generatorId: 'spiral', seed: 4447, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 96 },
    { id: 47, editionId: 4, title: 'Final Galley', inkId: 'fastdry', generatorId: 'spiral', seed: 4463, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 97 },
    { id: 48, editionId: 4, title: 'Master Quarto', inkId: 'fastdry', generatorId: 'spiral', seed: 4481, loops: 2, scoredWalls: 6, troughs: 4, turntables: 3, brayers: 2, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 99 }
  ];

  function getPlateSpec(plateId) {
    const idx = Math.max(1, Math.min(PLATES.length, plateId || 1)) - 1;
    const plate = PLATES[idx];
    const edition = EDITIONS[plate.editionId - 1];
    const ink = INK_CONDITIONS[plate.inkId];
    const generator = MAZE_GENERATORS[plate.generatorId];
    return {
      plate: plate,
      edition: edition,
      ink: ink,
      generator: generator
    };
  }

  function getDailySeedSpec(dateTag) {
    const label = dateTag || '2026-12-13';
    const numeric = parseInt(label.replace(/[^0-9]/g, ''), 10) || 20261213;
    return {
      plate: {
        id: 0,
        editionId: 2,
        title: 'Daily #' + label,
        inkId: 'wet',
        generatorId: 'galley',
        seed: numeric,
        loops: 4,
        scoredWalls: 4,
        troughs: 2,
        turntables: 2,
        brayers: 1,
        proofs: 2,
        knife: 3,
        bridge: 2,
        recall: 2,
        parSeconds: 78,
        isDaily: true
      },
      edition: EDITIONS[1],
      ink: INK_CONDITIONS.wet,
      generator: MAZE_GENERATORS.galley
    };
  }

  function getModeSpec(modeId) {
    for (let i = 0; i < PLAY_MODES.length; i++) {
      if (PLAY_MODES[i].id === modeId) return PLAY_MODES[i];
    }
    return PLAY_MODES[0];
  }

  function evaluateSealTier(elapsedSeconds, parSeconds, misprints) {
    if (elapsedSeconds <= parSeconds && misprints === 0) return { tier: 3, name: 'MASTER PRINTER', short: '★★★' };
    if (elapsedSeconds <= parSeconds * 1.15) return { tier: 2, name: 'SILVER PROOF', short: '★★☆' };
    return { tier: 1, name: 'BRONZE PROOF', short: '★☆☆' };
  }

  root.PlatesCatalog = {
    INK_CONDITIONS: INK_CONDITIONS,
    MAZE_GENERATORS: MAZE_GENERATORS,
    PLAY_MODES: PLAY_MODES,
    EDITIONS: EDITIONS,
    PLATES: PLATES,
    getPlateSpec: getPlateSpec,
    getDailySeedSpec: getDailySeedSpec,
    getModeSpec: getModeSpec,
    evaluateSealTier: evaluateSealTier
  };
})(window);
