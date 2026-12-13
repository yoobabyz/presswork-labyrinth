// Complete hand-authored content tables: 24 Print Plates, 4 Editions, 4 Ink Conditions, 3 Modes, 3 Tools, and 72 Printer Seals.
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
      summary: 'Standard drying time · +8s Misprint tax'
    },
    wet: {
      id: 'wet',
      name: 'Wet Ink',
      shortName: 'WET INK',
      misprintPenaltySec: 10,
      moveDuration: 0.108,
      deadlineBonusSec: 45,
      scoreMult: 1.15,
      summary: 'Faster express pace · +10s Misprint tax'
    },
    heavy: {
      id: 'heavy',
      name: 'Heavy Impression',
      shortName: 'HEAVY INK',
      misprintPenaltySec: 12,
      moveDuration: 0.105,
      deadlineBonusSec: 42,
      scoreMult: 1.25,
      summary: 'Deep chases · 3 Proof Seals · +12s tax'
    },
    fastdry: {
      id: 'fastdry',
      name: 'Fast-Dry Rush',
      shortName: 'FAST-DRY',
      misprintPenaltySec: 14,
      moveDuration: 0.098,
      deadlineBonusSec: 34,
      scoreMult: 1.4,
      summary: 'Strict press deadline · +14s Misprint tax'
    }
  };

  const PLAY_MODES = [
    {
      id: 'campaign',
      name: 'Edition Campaign',
      shortName: 'CAMPAIGN',
      description: 'Collect Proof Seals & beat the Press Deadline across 24 Plates.',
      zeroMisprintFail: false,
      timeMult: 1.0
    },
    {
      id: 'speed',
      name: 'Speed Proof',
      shortName: 'SPEED PROOF',
      description: 'Tighter press clock (-20% deadline) for 1.35x Proof Score.',
      zeroMisprintFail: false,
      timeMult: 0.8
    },
    {
      id: 'flawless',
      name: 'Zero-Misprint Trial',
      shortName: 'ZERO-MISPRINT',
      description: 'One dead-end Misprint rejects the entire proof sheet immediately.',
      zeroMisprintFail: true,
      timeMult: 1.05
    }
  ];

  const EDITIONS = [
    { id: 1, numeral: 'I', name: 'Broadsheet Folio', inkId: 'crisp', plates: [1, 2, 3, 4, 5, 6] },
    { id: 2, numeral: 'II', name: 'Scored Galley', inkId: 'wet', plates: [7, 8, 9, 10, 11, 12] },
    { id: 3, numeral: 'III', name: 'Turntable Chase', inkId: 'heavy', plates: [13, 14, 15, 16, 17, 18] },
    { id: 4, numeral: 'IV', name: 'Master Quarto', inkId: 'fastdry', plates: [19, 20, 21, 22, 23, 24] }
  ];

  const PLATES = [
    // Edition I — Broadsheet Folio (Crisp Proof)
    { id: 1, editionId: 1, title: 'First Proof', inkId: 'crisp', seed: 1011, loops: 5, scoredWalls: 2, troughs: 0, proofs: 1, knife: 2, bridge: 0, recall: 1, parSeconds: 58 },
    { id: 2, editionId: 1, title: 'Margin Fold', inkId: 'crisp', seed: 1024, loops: 4, scoredWalls: 2, troughs: 1, proofs: 1, knife: 2, bridge: 1, recall: 1, parSeconds: 62 },
    { id: 3, editionId: 1, title: 'Deckle Alley', inkId: 'crisp', seed: 1039, loops: 4, scoredWalls: 2, troughs: 1, proofs: 2, knife: 2, bridge: 1, recall: 1, parSeconds: 68 },
    { id: 4, editionId: 1, title: 'Lead Furniture', inkId: 'crisp', seed: 1052, loops: 3, scoredWalls: 3, troughs: 1, proofs: 2, knife: 2, bridge: 1, recall: 1, parSeconds: 70 },
    { id: 5, editionId: 1, title: 'Roller Track', inkId: 'crisp', seed: 1067, loops: 3, scoredWalls: 3, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 72 },
    { id: 6, editionId: 1, title: 'Folio Proof', inkId: 'crisp', seed: 1083, loops: 3, scoredWalls: 3, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 74 },

    // Edition II — Scored Galley (Wet Ink) — Plate 07 is the curated Hero Showcase Plate!
    { id: 7, editionId: 2, title: 'Scored Galley', inkId: 'wet', seed: 2077, loops: 4, scoredWalls: 2, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 75, curatedHero: true },
    { id: 8, editionId: 2, title: 'Cutter Seam', inkId: 'wet', seed: 2089, loops: 4, scoredWalls: 3, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 76 },
    { id: 9, editionId: 2, title: 'Vermilion Cut', inkId: 'wet', seed: 2103, loops: 3, scoredWalls: 3, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 78 },
    { id: 10, editionId: 2, title: 'Double Rule', inkId: 'wet', seed: 2117, loops: 3, scoredWalls: 4, troughs: 2, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 80 },
    { id: 11, editionId: 2, title: 'Offset Proof', inkId: 'wet', seed: 2131, loops: 3, scoredWalls: 4, troughs: 3, proofs: 2, knife: 3, bridge: 2, recall: 1, parSeconds: 82 },
    { id: 12, editionId: 2, title: 'Galley Climax', inkId: 'wet', seed: 2149, loops: 3, scoredWalls: 4, troughs: 3, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 84 },

    // Edition III — Turntable Chase (Heavy Impression)
    { id: 13, editionId: 3, title: 'Quoin Lock', inkId: 'heavy', seed: 3163, loops: 3, scoredWalls: 4, troughs: 3, proofs: 2, knife: 3, bridge: 2, recall: 2, parSeconds: 82 },
    { id: 14, editionId: 3, title: 'Woodcut Spine', inkId: 'heavy', seed: 3181, loops: 3, scoredWalls: 4, troughs: 3, proofs: 3, knife: 3, bridge: 2, recall: 2, parSeconds: 88 },
    { id: 15, editionId: 3, title: 'Chisel Fork', inkId: 'heavy', seed: 3199, loops: 2, scoredWalls: 4, troughs: 3, proofs: 3, knife: 3, bridge: 2, recall: 2, parSeconds: 90 },
    { id: 16, editionId: 3, title: 'Blind Stamp', inkId: 'heavy', seed: 3217, loops: 2, scoredWalls: 4, troughs: 3, proofs: 3, knife: 3, bridge: 3, recall: 2, parSeconds: 92 },
    { id: 17, editionId: 3, title: 'Halftone Weir', inkId: 'heavy', seed: 3233, loops: 2, scoredWalls: 5, troughs: 3, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 94 },
    { id: 18, editionId: 3, title: 'Iron Chase', inkId: 'heavy', seed: 3251, loops: 2, scoredWalls: 5, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 96 },

    // Edition IV — Master Quarto (Fast-Dry Rush)
    { id: 19, editionId: 4, title: 'Hot Metal Run', inkId: 'fastdry', seed: 4271, loops: 3, scoredWalls: 5, troughs: 3, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 86 },
    { id: 20, editionId: 4, title: 'Gutter Sprint', inkId: 'fastdry', seed: 4289, loops: 2, scoredWalls: 5, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 88 },
    { id: 21, editionId: 4, title: 'Reglet Maze', inkId: 'fastdry', seed: 4307, loops: 2, scoredWalls: 5, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 90 },
    { id: 22, editionId: 4, title: 'Proofreader', inkId: 'fastdry', seed: 4327, loops: 2, scoredWalls: 5, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 92 },
    { id: 23, editionId: 4, title: 'Colophon Trap', inkId: 'fastdry', seed: 4349, loops: 2, scoredWalls: 6, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 94 },
    { id: 24, editionId: 4, title: 'Master Quarto', inkId: 'fastdry', seed: 4373, loops: 2, scoredWalls: 6, troughs: 4, proofs: 3, knife: 4, bridge: 3, recall: 2, parSeconds: 98 }
  ];

  function getPlateSpec(plateId) {
    const idx = Math.max(1, Math.min(PLATES.length, plateId || 1)) - 1;
    const plate = PLATES[idx];
    const edition = EDITIONS[plate.editionId - 1];
    const ink = INK_CONDITIONS[plate.inkId];
    return {
      plate: plate,
      edition: edition,
      ink: ink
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
    PLAY_MODES: PLAY_MODES,
    EDITIONS: EDITIONS,
    PLATES: PLATES,
    getPlateSpec: getPlateSpec,
    getModeSpec: getModeSpec,
    evaluateSealTier: evaluateSealTier
  };
})(window);
