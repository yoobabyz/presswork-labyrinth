// Stores earned Printer Seals (up to 72 across 24 Plates), best times, and best scores safely in memory / localStorage.
(function (root) {
  'use strict';

  const STORAGE_KEY = 'presswork_labyrinth_progress_v1';

  function createProgressStore() {
    let records = {};
    try {
      const raw = root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          records = parsed;
        }
      }
    } catch {
      records = {};
    }

    function save() {
      try {
        if (root.localStorage) {
          root.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        }
      } catch {
        // Offline / restricted storage fallback stays in memory cleanly.
      }
    }

    function recordVictory(plateId, timeSec, score, sealTier, misprints) {
      const key = String(plateId);
      const prev = records[key];
      const bestTime = prev ? Math.min(prev.bestTime, timeSec) : timeSec;
      const bestScore = prev ? Math.max(prev.bestScore, score) : score;
      const bestTier = prev ? Math.max(prev.bestTier, sealTier) : sealTier;
      const bestMisprints = prev ? Math.min(prev.bestMisprints, misprints) : misprints;

      records[key] = {
        plateId: plateId,
        bestTime: bestTime,
        bestScore: bestScore,
        bestTier: bestTier,
        bestMisprints: bestMisprints,
        clears: prev ? prev.clears + 1 : 1
      };
      save();
      return records[key];
    }

    function getPlateRecord(plateId) {
      return records[String(plateId)] || null;
    }

    function getTotals() {
      let sealsEarned = 0;
      let platesCleared = 0;
      const keys = Object.keys(records);
      for (let i = 0; i < keys.length; i++) {
        const rec = records[keys[i]];
        if (rec && rec.bestTier > 0) {
          platesCleared++;
          sealsEarned += rec.bestTier;
        }
      }
      return {
        platesCleared: platesCleared,
        sealsEarned: sealsEarned,
        totalPlates: 48,
        totalSeals: 144
      };
    }

    // Seed sample campaign history for deterministic screenshot replay modes without mutating player storage.
    function seedPreviewRecords(sampleMap) {
      records = Object.assign({}, sampleMap);
    }

    return {
      recordVictory: recordVictory,
      getPlateRecord: getPlateRecord,
      getTotals: getTotals,
      seedPreviewRecords: seedPreviewRecords
    };
  }

  root.CampaignProgress = {
    createProgressStore: createProgressStore
  };
})(window);
