// Deterministic Mulberry32 PRNG for repeatable maze generation, woodgrain gouges, and replays.
(function (root) {
  'use strict';

  function createSeededRandom(seed) {
    let state = (seed >>> 0) || 0x6d2b79f5;

    function nextFloat() {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    function nextInt(minInclusive, maxInclusive) {
      return minInclusive + Math.floor(nextFloat() * (maxInclusive - minInclusive + 1));
    }

    function shuffle(items) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    return {
      nextFloat: nextFloat,
      nextInt: nextInt,
      shuffle: shuffle
    };
  }

  function cellHash(col, row, salt) {
    let h = Math.imul(col + 37, 0x27d4eb2d) ^ Math.imul(row + 91, 0x165667b1) ^ ((salt || 0) * 0x9e3779b9);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  root.SeededRandom = {
    createSeededRandom: createSeededRandom,
    cellHash: cellHash
  };
})(window);
