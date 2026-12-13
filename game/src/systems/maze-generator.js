// Deterministic 23x15 linocut maze generator for all 24 plates across 4 editions, plus curated Plate 07 showcase layout.
(function (root) {
  'use strict';

  const { TILE } = root.PressworkConfig;
  const { createSeededRandom } = root.SeededRandom;

  function buildHeroPlate07(spec) {
    // Curated Plate 07 ("Scored Galley") in its live starting state:
    // (12, 5) starts as an intact SCORED_WALL 'S' (sliceable with [Q] Paper-Knife!),
    // (11, 9) starts as an open wet INK_TROUGH '~' (bridgeable with [E] Lead Bridge!).
    const rowsRaw = [
      '#######################',
      '#.....#...#.....#....E#',
      '#.###.#.#.#.###.#.###.#',
      '#.#...#.#~..#...#.#...#',
      '#.#.###.#####.###.#.###',
      '#.#...#.....S.....#...#',
      '#.#####.###.###.#S###.#',
      '#.....#.#.#.#...#...#.#',
      '###.#.#.#.#.#######.#.#',
      '#...#...#.#~#.....#...#',
      '#.#####.#.#.#.###.###.#',
      '#.#...#.....#.#...#...#',
      '#.###.#.#####.#.###.#.#',
      '#@......#...........#.#',
      '#######################'
    ];

    const cols = 23;
    const rows = 15;
    const grid = [];
    let start = { c: 1, r: 13 };
    let exit = { c: 21, r: 1 };

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const ch = rowsRaw[r][c];
        if (ch === '#') row.push(TILE.WALL);
        else if (ch === 'S') row.push(TILE.SCORED_WALL);
        else if (ch === '~') row.push(TILE.INK_TROUGH);
        else {
          row.push(TILE.FLOOR);
          if (ch === '@') start = { c: c, r: r };
          if (ch === 'E') exit = { c: c, r: r };
        }
      }
      grid.push(row);
    }

    return {
      plateNumber: spec.plate.id,
      totalPlates: 24,
      plateTitle: 'PLATE ' + String(spec.plate.id).padStart(2, '0') + '/24',
      plateSubtitle: spec.plate.title.toUpperCase(),
      editionName: 'EDITION ' + spec.edition.numeral + ' · ' + spec.plate.title.toUpperCase(),
      inkSpec: spec.ink,
      parSeconds: spec.plate.parSeconds,
      startingTools: {
        knife: spec.plate.knife,
        bridge: spec.plate.bridge,
        recall: spec.plate.recall
      },
      cols: cols,
      rows: rows,
      grid: grid,
      start: start,
      exit: exit,
      proofSeals: [
        { id: 1, c: 9, r: 11, collected: false, label: 'P1' },
        { id: 2, c: 19, r: 3, collected: false, label: 'P2' }
      ],
      bonusFoilCaches: [
        { id: 1, c: 21, r: 5, collected: false, pts: 500, label: '500' }
      ]
    };
  }

  function computeBfsDistances(grid, startC, startR, allowTrough) {
    const rows = grid.length;
    const cols = grid[0].length;
    const dist = {};
    const q = [{ c: startC, r: startR, d: 0 }];
    dist[startC + ',' + startR] = 0;

    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      for (let i = 0; i < dirs.length; i++) {
        const nc = cur.c + dirs[i].dc;
        const nr = cur.r + dirs[i].dr;
        const k = nc + ',' + nr;
        if (dist[k] !== undefined) continue;
        if (nr < 1 || nr >= rows - 1 || nc < 1 || nc >= cols - 1) continue;
        const t = grid[nr][nc];
        const ok =
          t === TILE.FLOOR ||
          t === TILE.SLIT_OPEN ||
          t === TILE.LEAD_BRIDGE ||
          (allowTrough && t === TILE.INK_TROUGH);
        if (ok) {
          dist[k] = cur.d + 1;
          q.push({ c: nc, r: nr, d: cur.d + 1 });
        }
      }
    }
    return dist;
  }

  function generatePlateMaze(plateId) {
    const spec = root.PlatesCatalog.getPlateSpec(plateId);
    if (spec.plate.curatedHero) {
      return buildHeroPlate07(spec);
    }

    const cols = 23;
    const rows = 15;
    const rng = createSeededRandom(spec.plate.seed);
    const grid = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push(TILE.WALL);
      }
      grid.push(row);
    }

    const start = { c: 1, r: rows - 2 };
    const exit = { c: cols - 2, r: 1 };
    const visited = {};
    const dirs = [
      { dc: 2, dr: 0 },
      { dc: -2, dr: 0 },
      { dc: 0, dr: 2 },
      { dc: 0, dr: -2 }
    ];

    // Recursive backtracker carving odd-coordinate rooms (11 x 7 = 77 chambers).
    const stack = [{ c: start.c, r: start.r }];
    visited[start.c + ',' + start.r] = true;
    grid[start.r][start.c] = TILE.FLOOR;

    while (stack.length > 0) {
      const cur = stack[stack.length - 1];
      const candidates = rng.shuffle(dirs).filter(function (d) {
        const nc = cur.c + d.dc;
        const nr = cur.r + d.dr;
        return nc >= 1 && nc <= cols - 2 && nr >= 1 && nr <= rows - 2 && !visited[nc + ',' + nr];
      });
      if (candidates.length === 0) {
        stack.pop();
      } else {
        const pick = candidates[0];
        const midC = cur.c + pick.dc / 2;
        const midR = cur.r + pick.dr / 2;
        const nextC = cur.c + pick.dc;
        const nextR = cur.r + pick.dr;
        grid[midR][midC] = TILE.FLOOR;
        grid[nextR][nextC] = TILE.FLOOR;
        visited[nextC + ',' + nextR] = true;
        stack.push({ c: nextC, r: nextR });
      }
    }

    // Add controlled braided loops so mazes support Express Chain routing while retaining genuine dead ends.
    const wallCandidates = [];
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (grid[r][c] !== TILE.WALL) continue;
        const horizPair = grid[r][c - 1] === TILE.FLOOR && grid[r][c + 1] === TILE.FLOOR && grid[r - 1][c] === TILE.WALL && grid[r + 1][c] === TILE.WALL;
        const vertPair = grid[r - 1][c] === TILE.FLOOR && grid[r + 1][c] === TILE.FLOOR && grid[r][c - 1] === TILE.WALL && grid[r][c + 1] === TILE.WALL;
        if (horizPair || vertPair) {
          wallCandidates.push({ c: c, r: r });
        }
      }
    }

    const shuffledWalls = rng.shuffle(wallCandidates);
    let loopsPlaced = 0;
    for (let i = 0; i < shuffledWalls.length && loopsPlaced < spec.plate.loops; i++) {
      const wc = shuffledWalls[i];
      grid[wc.r][wc.c] = TILE.FLOOR;
      loopsPlaced++;
    }

    // Place sliceable SCORED_WALL partitions on remaining high-value wall bridges so Paper-Knife opens real shortcuts!
    let scoredPlaced = 0;
    for (let i = loopsPlaced; i < shuffledWalls.length && scoredPlaced < spec.plate.scoredWalls; i++) {
      const wc = shuffledWalls[i];
      if (Math.abs(wc.c - start.c) + Math.abs(wc.r - start.r) < 3) continue;
      if (Math.abs(wc.c - exit.c) + Math.abs(wc.r - exit.r) < 3) continue;
      grid[wc.r][wc.c] = TILE.SCORED_WALL;
      scoredPlaced++;
    }

    // Place wet-ink troughs only on interior straight connectors that keep the plate solvable (with bridges or detours).
    const troughCandidates = [];
    for (let r = 2; r < rows - 2; r++) {
      for (let c = 2; c < cols - 2; c++) {
        if (grid[r][c] !== TILE.FLOOR) continue;
        const vertStraight = grid[r - 1][c] === TILE.FLOOR && grid[r + 1][c] === TILE.FLOOR && grid[r][c - 1] === TILE.WALL && grid[r][c + 1] === TILE.WALL;
        const horizStraight = grid[r][c - 1] === TILE.FLOOR && grid[r][c + 1] === TILE.FLOOR && grid[r - 1][c] === TILE.WALL && grid[r + 1][c] === TILE.WALL;
        if (vertStraight || horizStraight) {
          troughCandidates.push({ c: c, r: r });
        }
      }
    }

    const shuffledTroughs = rng.shuffle(troughCandidates);
    let troughsPlaced = 0;
    for (let i = 0; i < shuffledTroughs.length && troughsPlaced < spec.plate.troughs; i++) {
      const tc = shuffledTroughs[i];
      if (Math.abs(tc.c - start.c) + Math.abs(tc.r - start.r) < 4) continue;
      if (Math.abs(tc.c - exit.c) + Math.abs(tc.r - exit.r) < 4) continue;
      grid[tc.r][tc.c] = TILE.INK_TROUGH;
      // Verify exit remains reachable without exceeding available bridges.
      const checkDist = computeBfsDistances(grid, start.c, start.r, spec.plate.bridge > 0);
      if (checkDist[exit.c + ',' + exit.r] === undefined) {
        grid[tc.r][tc.c] = TILE.FLOOR;
      } else {
        troughsPlaced++;
      }
    }

    // Place collectible Brass Proof Seals at well-spaced reachable junctions across the maze.
    const distFromStart = computeBfsDistances(grid, start.c, start.r, spec.plate.bridge > 0);
    const floorRooms = [];
    for (let r = 1; r < rows - 1; r += 2) {
      for (let c = 1; c < cols - 1; c += 2) {
        if (c === start.c && r === start.r) continue;
        if (c === exit.c && r === exit.r) continue;
        if (grid[r][c] !== TILE.FLOOR) continue;
        const d = distFromStart[c + ',' + r];
        if (d !== undefined && d >= 6) {
          floorRooms.push({ c: c, r: r, d: d });
        }
      }
    }

    const proofSeals = [];
    const shuffledRooms = rng.shuffle(floorRooms);
    for (let i = 0; i < shuffledRooms.length && proofSeals.length < spec.plate.proofs; i++) {
      const cand = shuffledRooms[i];
      let farEnough = true;
      for (let j = 0; j < proofSeals.length; j++) {
        const sep = Math.abs(cand.c - proofSeals[j].c) + Math.abs(cand.r - proofSeals[j].r);
        if (sep < 6) farEnough = false;
      }
      if (farEnough) {
        const id = proofSeals.length + 1;
        proofSeals.push({ id: id, c: cand.c, r: cand.r, collected: false, label: 'P' + id });
      }
    }

    // Place one optional +500 Brass Foil Cache inside a reachable dead-end tip to create risk-and-reward temptation.
    const bonusFoilCaches = [];
    const tempMaze = { cols: cols, rows: rows, grid: grid, start: start, exit: exit };
    const warnings = root.DeadEndSense.computeDeadEndWarnings(tempMaze);
    const tipKeys = Object.keys(warnings).filter(function (k) {
      const w = warnings[k];
      if (!w.isTip) return false;
      if (distFromStart[k] === undefined) return false;
      for (let j = 0; j < proofSeals.length; j++) {
        if (proofSeals[j].c === w.c && proofSeals[j].r === w.r) return false;
      }
      return true;
    });
    if (tipKeys.length > 0) {
      const pickTip = warnings[tipKeys[Math.floor(rng.nextFloat() * tipKeys.length)]];
      bonusFoilCaches.push({ id: 1, c: pickTip.c, r: pickTip.r, collected: false, pts: 500, label: '500' });
    }

    return {
      plateNumber: spec.plate.id,
      totalPlates: 24,
      plateTitle: 'PLATE ' + String(spec.plate.id).padStart(2, '0') + '/24',
      plateSubtitle: spec.plate.title.toUpperCase(),
      editionName: 'EDITION ' + spec.edition.numeral + ' · ' + spec.plate.title.toUpperCase(),
      inkSpec: spec.ink,
      parSeconds: spec.plate.parSeconds,
      startingTools: {
        knife: spec.plate.knife,
        bridge: spec.plate.bridge,
        recall: spec.plate.recall
      },
      cols: cols,
      rows: rows,
      grid: grid,
      start: start,
      exit: exit,
      proofSeals: proofSeals,
      bonusFoilCaches: bonusFoilCaches
    };
  }

  root.MazeGenerator = {
    generatePlateMaze: generatePlateMaze,
    buildHeroPlate07: buildHeroPlate07
  };
})(window);
