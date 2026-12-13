// Four real deterministic maze generators (Backtracker Folio, Braided Galley, Prim Chase, Spiral Press-Bed) for 48 Plates + Daily Seed.
(function (root) {
  'use strict';

  const { TILE } = root.PressworkConfig;
  const { createSeededRandom } = root.SeededRandom;

  function makeSolidGrid(cols, rows) {
    const grid = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) row.push(TILE.WALL);
      grid.push(row);
    }
    return grid;
  }

  // Algorithm 1: Classic Recursive Backtracker (long winding Broadsheet Folio galleries).
  function carveBacktrackerFolio(grid, cols, rows, start, rng) {
    const visited = {};
    const dirs = [
      { dc: 2, dr: 0 },
      { dc: -2, dr: 0 },
      { dc: 0, dr: 2 },
      { dc: 0, dr: -2 }
    ];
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
        grid[cur.r + pick.dr / 2][cur.c + pick.dc / 2] = TILE.FLOOR;
        grid[cur.r + pick.dr][cur.c + pick.dc] = TILE.FLOOR;
        visited[(cur.c + pick.dc) + ',' + (cur.r + pick.dr)] = true;
        stack.push({ c: cur.c + pick.dc, r: cur.r + pick.dr });
      }
    }
  }

  // Algorithm 2: Braided Galley (horizontal press-row bias with high-speed Express Chain straights).
  function carveGalleyShortcutGrid(grid, cols, rows, start, rng) {
    const visited = {};
    const stack = [{ c: start.c, r: start.r }];
    visited[start.c + ',' + start.r] = true;
    grid[start.r][start.c] = TILE.FLOOR;

    while (stack.length > 0) {
      const cur = stack[stack.length - 1];
      const dirs = [
        { dc: 2, dr: 0, w: 3 },
        { dc: -2, dr: 0, w: 3 },
        { dc: 0, dr: 2, w: 1 },
        { dc: 0, dr: -2, w: 1 }
      ].filter(function (d) {
        const nc = cur.c + d.dc;
        const nr = cur.r + d.dr;
        return nc >= 1 && nc <= cols - 2 && nr >= 1 && nr <= rows - 2 && !visited[nc + ',' + nr];
      });
      if (dirs.length === 0) {
        stack.pop();
      } else {
        const weighted = [];
        for (let i = 0; i < dirs.length; i++) {
          for (let k = 0; k < dirs[i].w; k++) weighted.push(dirs[i]);
        }
        const pick = weighted[Math.floor(rng.nextFloat() * weighted.length)];
        grid[cur.r + pick.dr / 2][cur.c + pick.dc / 2] = TILE.FLOOR;
        grid[cur.r + pick.dr][cur.c + pick.dc] = TILE.FLOOR;
        visited[(cur.c + pick.dc) + ',' + (cur.r + pick.dr)] = true;
        stack.push({ c: cur.c + pick.dc, r: cur.r + pick.dr });
      }
    }
  }

  // Algorithm 3: Randomized Prim's Chamber Tree (dense multi-fork junctions & short tactical cul-de-sacs).
  function carvePrimTurntableChase(grid, cols, rows, start, rng) {
    const visited = {};
    const frontier = [];
    const dirs = [
      { dc: 2, dr: 0 },
      { dc: -2, dr: 0 },
      { dc: 0, dr: 2 },
      { dc: 0, dr: -2 }
    ];

    function addRoom(c, r) {
      visited[c + ',' + r] = true;
      grid[r][c] = TILE.FLOOR;
      for (let i = 0; i < dirs.length; i++) {
        const nc = c + dirs[i].dc;
        const nr = r + dirs[i].dr;
        if (nc >= 1 && nc <= cols - 2 && nr >= 1 && nr <= rows - 2 && !visited[nc + ',' + nr]) {
          frontier.push({ fc: c, fr: r, tc: nc, tr: nr });
        }
      }
    }

    addRoom(start.c, start.r);
    while (frontier.length > 0) {
      const idx = Math.floor(rng.nextFloat() * frontier.length);
      const edge = frontier.splice(idx, 1)[0];
      if (visited[edge.tc + ',' + edge.tr]) continue;
      grid[(edge.fr + edge.tr) / 2][(edge.fc + edge.tc) / 2] = TILE.FLOOR;
      addRoom(edge.tc, edge.tr);
    }
  }

  // Algorithm 4: Concentric Spiral Press-Bed (ringed perimeter tracks cut by radial scored passages).
  function carveSpiralPressBed(grid, cols, rows, start, rng) {
    const visited = {};
    const dirs = [
      { dc: 2, dr: 0 },
      { dc: 0, dr: -2 },
      { dc: -2, dr: 0 },
      { dc: 0, dr: 2 }
    ];
    let dirIdx = 0;
    const stack = [{ c: start.c, r: start.r }];
    visited[start.c + ',' + start.r] = true;
    grid[start.r][start.c] = TILE.FLOOR;

    while (stack.length > 0) {
      const cur = stack[stack.length - 1];
      let picked = null;
      // Prefer keeping spiral ring heading, turning clockwise when hitting an edge or carved cell.
      for (let attempt = 0; attempt < 4; attempt++) {
        const tryIdx = (dirIdx + attempt) % 4;
        const d = dirs[tryIdx];
        const nc = cur.c + d.dc;
        const nr = cur.r + d.dr;
        if (nc >= 1 && nc <= cols - 2 && nr >= 1 && nr <= rows - 2 && !visited[nc + ',' + nr]) {
          if (attempt === 0 && rng.nextFloat() < 0.14) continue;
          picked = { dc: d.dc, dr: d.dr, idx: tryIdx };
          break;
        }
      }
      if (!picked) {
        stack.pop();
      } else {
        dirIdx = picked.idx;
        grid[cur.r + picked.dr / 2][cur.c + picked.dc / 2] = TILE.FLOOR;
        grid[cur.r + picked.dr][cur.c + picked.dc] = TILE.FLOOR;
        visited[(cur.c + picked.dc) + ',' + (cur.r + picked.dr)] = true;
        stack.push({ c: cur.c + picked.dc, r: cur.r + picked.dr });
      }
    }
  }

  function computeBfsDistances(grid, startC, startR, allowSpecial) {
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
        if (dist[k] !== undefined || nr < 1 || nr >= rows - 1 || nc < 1 || nc >= cols - 1) continue;
        const t = grid[nr][nc];
        const ok =
          t === TILE.FLOOR ||
          t === TILE.SLIT_OPEN ||
          t === TILE.LEAD_BRIDGE ||
          t === TILE.TURNTABLE ||
          (allowSpecial && (t === TILE.INK_TROUGH || t === TILE.SCORED_WALL));
        if (ok) {
          dist[k] = cur.d + 1;
          q.push({ c: nc, r: nr, d: cur.d + 1 });
        }
      }
    }
    return dist;
  }

  function buildHeroPlate07(spec) {
    // Signature curated Plate 07 ("Scored Galley") featuring:
    // - (12, 5) intact SCORED_WALL 'S' (Paper-Knife Slit shortcut)
    // - (17, 6) intact SCORED_WALL 'S' (Mouse targetable shortcut)
    // - (11, 9) wet INK_TROUGH '~' (Lead Bridge crossing)
    // - (17, 3) Rotating Brass Quoin Turntable 'T' (initially vertical open, rotates 90° with [F] Quoin Key!)
    // - (13..17, 9) Patrolling Woodblock Ink-Brayer Roller on brass guide-rails!
    const rowsRaw = [
      '#######################',
      '#.....#...#.....#....E#',
      '#.###.#.#.#.###.#.###.#',
      '#.#...#.#~..#...#T#...#',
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
    const turntables = [];

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        const ch = rowsRaw[r][c];
        if (ch === '#') row.push(TILE.WALL);
        else if (ch === 'S') row.push(TILE.SCORED_WALL);
        else if (ch === '~') row.push(TILE.INK_TROUGH);
        else if (ch === 'T') {
          row.push(TILE.TURNTABLE);
          // Initially vertical passage (N-S open, aligned straight toward EXIT; rotates 90° with [F] Quoin Key).
          turntables.push({ id: 1, c: c, r: r, axis: 'vertical', angleRad: 0, targetAngleRad: 0 });
        } else {
          row.push(TILE.FLOOR);
          if (ch === '@') start = { c: c, r: r };
          if (ch === 'E') exit = { c: c, r: r };
        }
      }
      grid.push(row);
    }

    // Patrolling Woodblock Ink-Brayer Roller gliding along the 5-tile gallery (13..17, 9)!
    const brayers = [
      {
        id: 1,
        axis: 'horizontal',
        c0: 13,
        r0: 9,
        c1: 17,
        r1: 9,
        x: 15.2,
        y: 9,
        dir: 1,
        speed: 1.9
      }
    ];

    return {
      plateNumber: spec.plate.id,
      totalPlates: 48,
      plateTitle: 'PLATE ' + String(spec.plate.id).padStart(2, '0') + '/48',
      plateSubtitle: spec.plate.title.toUpperCase(),
      editionName: 'EDITION II · ' + spec.plate.title.toUpperCase(),
      generatorName: spec.generator.shortName,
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
      turntables: turntables,
      brayers: brayers,
      proofSeals: [
        { id: 1, c: 9, r: 11, collected: false, label: 'P1' },
        { id: 2, c: 19, r: 3, collected: false, label: 'P2' }
      ],
      bonusFoilCaches: [
        { id: 1, c: 21, r: 5, collected: false, pts: 500, label: '500' }
      ]
    };
  }

  function generatePlateFromSpec(spec) {
    if (spec.plate.curatedHero) {
      return buildHeroPlate07(spec);
    }

    const cols = 23;
    const rows = 15;
    const rng = createSeededRandom(spec.plate.seed);
    const grid = makeSolidGrid(cols, rows);
    const start = { c: 1, r: rows - 2 };
    const exit = { c: cols - 2, r: 1 };

    if (spec.plate.generatorId === 'galley') {
      carveGalleyShortcutGrid(grid, cols, rows, start, rng);
    } else if (spec.plate.generatorId === 'prim') {
      carvePrimTurntableChase(grid, cols, rows, start, rng);
    } else if (spec.plate.generatorId === 'spiral') {
      carveSpiralPressBed(grid, cols, rows, start, rng);
    } else {
      carveBacktrackerFolio(grid, cols, rows, start, rng);
    }

    // Controlled braided loops & sliceable SCORED_WALL partitions.
    const wallCandidates = [];
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (grid[r][c] !== TILE.WALL) continue;
        const horizPair = grid[r][c - 1] === TILE.FLOOR && grid[r][c + 1] === TILE.FLOOR && grid[r - 1][c] === TILE.WALL && grid[r + 1][c] === TILE.WALL;
        const vertPair = grid[r - 1][c] === TILE.FLOOR && grid[r + 1][c] === TILE.FLOOR && grid[r][c - 1] === TILE.WALL && grid[r][c + 1] === TILE.WALL;
        if (horizPair || vertPair) wallCandidates.push({ c: c, r: r });
      }
    }

    const shuffledWalls = rng.shuffle(wallCandidates);
    let loopsPlaced = 0;
    for (let i = 0; i < shuffledWalls.length && loopsPlaced < spec.plate.loops; i++) {
      grid[shuffledWalls[i].r][shuffledWalls[i].c] = TILE.FLOOR;
      loopsPlaced++;
    }

    let scoredPlaced = 0;
    for (let i = loopsPlaced; i < shuffledWalls.length && scoredPlaced < spec.plate.scoredWalls; i++) {
      const wc = shuffledWalls[i];
      if (Math.abs(wc.c - start.c) + Math.abs(wc.r - start.r) < 3) continue;
      if (Math.abs(wc.c - exit.c) + Math.abs(wc.r - exit.r) < 3) continue;
      grid[wc.r][wc.c] = TILE.SCORED_WALL;
      scoredPlaced++;
    }

    // Wet-ink troughs on straight connectors keeping the plate solvable.
    const straightCandidates = [];
    for (let r = 2; r < rows - 2; r++) {
      for (let c = 2; c < cols - 2; c++) {
        if (grid[r][c] !== TILE.FLOOR) continue;
        const vertStraight = grid[r - 1][c] === TILE.FLOOR && grid[r + 1][c] === TILE.FLOOR && grid[r][c - 1] === TILE.WALL && grid[r][c + 1] === TILE.WALL;
        const horizStraight = grid[r][c - 1] === TILE.FLOOR && grid[r][c + 1] === TILE.FLOOR && grid[r - 1][c] === TILE.WALL && grid[r + 1][c] === TILE.WALL;
        if (vertStraight || horizStraight) {
          straightCandidates.push({ c: c, r: r, axis: vertStraight ? 'vertical' : 'horizontal' });
        }
      }
    }

    const shuffledStraights = rng.shuffle(straightCandidates);
    let troughsPlaced = 0;
    const usedSpecial = {};
    for (let i = 0; i < shuffledStraights.length && troughsPlaced < spec.plate.troughs; i++) {
      const tc = shuffledStraights[i];
      if (Math.abs(tc.c - start.c) + Math.abs(tc.r - start.r) < 4) continue;
      if (Math.abs(tc.c - exit.c) + Math.abs(tc.r - exit.r) < 4) continue;
      grid[tc.r][tc.c] = TILE.INK_TROUGH;
      const checkDist = computeBfsDistances(grid, start.c, start.r, spec.plate.bridge > 0);
      if (checkDist[exit.c + ',' + exit.r] === undefined) {
        grid[tc.r][tc.c] = TILE.FLOOR;
      } else {
        usedSpecial[tc.c + ',' + tc.r] = true;
        troughsPlaced++;
      }
    }

    // Place Rotating Brass Quoin Turntables on straight interior gates (passable along their current axis, rotate 90° with [F]!).
    const turntables = [];
    for (let i = 0; i < shuffledStraights.length && turntables.length < (spec.plate.turntables || 0); i++) {
      const tc = shuffledStraights[i];
      const k = tc.c + ',' + tc.r;
      if (usedSpecial[k] || grid[tc.r][tc.c] !== TILE.FLOOR) continue;
      if (Math.abs(tc.c - start.c) + Math.abs(tc.r - start.r) < 4) continue;
      if (Math.abs(tc.c - exit.c) + Math.abs(tc.r - exit.r) < 3) continue;
      grid[tc.r][tc.c] = TILE.TURNTABLE;
      usedSpecial[k] = true;
      // Start half aligned and half rotated 90° so [F] Quoin Key immediately creates tactical routing decisions!
      const startAxis = turntables.length % 2 === 0 ? tc.axis : (tc.axis === 'vertical' ? 'horizontal' : 'vertical');
      const ang = startAxis === 'vertical' ? 0 : Math.PI * 0.5;
      turntables.push({
        id: turntables.length + 1,
        c: tc.c,
        r: tc.r,
        axis: startAxis,
        angleRad: ang,
        targetAngleRad: ang
      });
    }

    // Place Patrolling Woodblock Ink-Brayer Rollers on straight floor runs of length >= 4 tiles (never blocking start/exit).
    const brayers = [];
    const targetBrayers = spec.plate.brayers || 0;
    if (targetBrayers > 0) {
      const railCandidates = [];
      for (let r = 3; r < rows - 2; r += 2) {
        let runStart = -1;
        for (let c = 1; c <= cols - 1; c++) {
          const ok = c < cols - 1 && grid[r][c] === TILE.FLOOR && !(c === start.c && r === start.r) && !(c === exit.c && r === exit.r);
          if (ok && runStart < 0) runStart = c;
          if (!ok && runStart >= 0) {
            const len = c - runStart;
            if (len >= 4) {
              railCandidates.push({ axis: 'horizontal', c0: runStart, r0: r, c1: c - 1, r1: r });
            }
            runStart = -1;
          }
        }
      }
      const shuffledRails = rng.shuffle(railCandidates);
      for (let i = 0; i < shuffledRails.length && brayers.length < targetBrayers; i++) {
        const rail = shuffledRails[i];
        brayers.push({
          id: brayers.length + 1,
          axis: rail.axis,
          c0: rail.c0,
          r0: rail.r0,
          c1: rail.c1,
          r1: rail.r1,
          x: (rail.c0 + rail.c1) * 0.5,
          y: rail.r0,
          dir: i % 2 === 0 ? 1 : -1,
          speed: 1.85 + spec.plate.editionId * 0.15
        });
      }
    }

    // Place Brass Proof Seals on well-spaced reachable floor junctions.
    const distFromStart = computeBfsDistances(grid, start.c, start.r, true);
    const floorRooms = [];
    for (let r = 1; r < rows - 1; r += 2) {
      for (let c = 1; c < cols - 1; c += 2) {
        if ((c === start.c && r === start.r) || (c === exit.c && r === exit.r)) continue;
        if (grid[r][c] !== TILE.FLOOR) continue;
        const d = distFromStart[c + ',' + r];
        if (d !== undefined && d >= 6) floorRooms.push({ c: c, r: r, d: d });
      }
    }

    const proofSeals = [];
    const shuffledRooms = rng.shuffle(floorRooms);
    for (let i = 0; i < shuffledRooms.length && proofSeals.length < spec.plate.proofs; i++) {
      const cand = shuffledRooms[i];
      let farEnough = true;
      for (let j = 0; j < proofSeals.length; j++) {
        if (Math.abs(cand.c - proofSeals[j].c) + Math.abs(cand.r - proofSeals[j].r) < 6) farEnough = false;
      }
      if (farEnough) {
        const id = proofSeals.length + 1;
        proofSeals.push({ id: id, c: cand.c, r: cand.r, collected: false, label: 'P' + id });
      }
    }

    // Optional +500 Brass Foil Cache tucked in a dead-end tip.
    const bonusFoilCaches = [];
    const tempMaze = { cols: cols, rows: rows, grid: grid, start: start, exit: exit };
    const warnings = root.DeadEndSense.computeDeadEndWarnings(tempMaze);
    const tipKeys = Object.keys(warnings).filter(function (k) {
      const w = warnings[k];
      if (!w.isTip || distFromStart[k] === undefined) return false;
      for (let j = 0; j < proofSeals.length; j++) {
        if (proofSeals[j].c === w.c && proofSeals[j].r === w.r) return false;
      }
      return true;
    });
    if (tipKeys.length > 0) {
      const pickTip = warnings[tipKeys[Math.floor(rng.nextFloat() * tipKeys.length)]];
      bonusFoilCaches.push({ id: 1, c: pickTip.c, r: pickTip.r, collected: false, pts: 500, label: '500' });
    }

    const plateTitle = spec.plate.isDaily
      ? spec.plate.title.toUpperCase()
      : 'PLATE ' + String(spec.plate.id).padStart(2, '0') + '/48';

    return {
      plateNumber: spec.plate.id,
      totalPlates: 48,
      isDaily: Boolean(spec.plate.isDaily),
      plateTitle: plateTitle,
      plateSubtitle: spec.plate.title.toUpperCase(),
      editionName: 'EDITION ' + spec.edition.numeral + ' · ' + spec.plate.title.toUpperCase(),
      generatorName: spec.generator.shortName,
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
      turntables: turntables,
      brayers: brayers,
      proofSeals: proofSeals,
      bonusFoilCaches: bonusFoilCaches
    };
  }

  function generatePlateMaze(plateId) {
    if (plateId === 0) {
      return generatePlateFromSpec(root.PlatesCatalog.getDailySeedSpec('2026-12-13'));
    }
    return generatePlateFromSpec(root.PlatesCatalog.getPlateSpec(plateId));
  }

  root.MazeGenerator = {
    carveBacktrackerFolio: carveBacktrackerFolio,
    carveGalleyShortcutGrid: carveGalleyShortcutGrid,
    carvePrimTurntableChase: carvePrimTurntableChase,
    carveSpiralPressBed: carveSpiralPressBed,
    generatePlateMaze: generatePlateMaze,
    buildHeroPlate07: buildHeroPlate07
  };
})(window);
