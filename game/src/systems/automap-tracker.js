// Tracks Galley Automap discovery, line-of-sight corridor inking, percentage charted, and persistent campaign seals.
(function (root) {
  'use strict';

  const { TILE } = root.PressworkConfig;

  function createAutomapState(maze) {
    const explored = {};
    let totalCorridors = 0;

    for (let r = 1; r < maze.rows - 1; r++) {
      for (let c = 1; c < maze.cols - 1; c++) {
        if (maze.grid[r][c] !== TILE.WALL) {
          totalCorridors++;
        }
      }
    }

    function markCell(c, r) {
      if (r >= 0 && r < maze.rows && c >= 0 && c < maze.cols) {
        explored[c + ',' + r] = true;
      }
    }

    function revealFrom(c, r) {
      // Immediate 2-tile workshop sight around Pressman.
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          if (Math.abs(dc) + Math.abs(dr) <= 3) {
            markCell(c + dc, r + dr);
          }
        }
      }
      // Straight corridor sightline up to 4 tiles in all 4 cardinal directions.
      const rays = [
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 }
      ];
      for (let i = 0; i < rays.length; i++) {
        for (let step = 1; step <= 4; step++) {
          const nc = c + rays[i].dc * step;
          const nr = r + rays[i].dr * step;
          if (nr < 0 || nr >= maze.rows || nc < 0 || nc >= maze.cols) break;
          markCell(nc, nr);
          for (let wr = -1; wr <= 1; wr++) {
            for (let wc = -1; wc <= 1; wc++) {
              markCell(nc + wc, nr + wr);
            }
          }
          if (maze.grid[nr][nc] === TILE.WALL || maze.grid[nr][nc] === TILE.SCORED_WALL) {
            break;
          }
        }
      }
    }

    function computePercent() {
      let exploredCorridors = 0;
      for (let r = 1; r < maze.rows - 1; r++) {
        for (let c = 1; c < maze.cols - 1; c++) {
          if (maze.grid[r][c] !== TILE.WALL && explored[c + ',' + r]) {
            exploredCorridors++;
          }
        }
      }
      return Math.min(100, Math.round((exploredCorridors / Math.max(1, totalCorridors)) * 100));
    }

    function revealAll() {
      for (let r = 0; r < maze.rows; r++) {
        for (let c = 0; c < maze.cols; c++) {
          explored[c + ',' + r] = true;
        }
      }
    }

    revealFrom(maze.start.c, maze.start.r);

    return {
      explored: explored,
      revealFrom: revealFrom,
      revealAll: revealAll,
      computePercent: computePercent
    };
  }

  // Computes shortest path on currently passable tiles for smooth Mouse click-to-move navigation.
  function findShortestCorridorPath(maze, startC, startR, goalC, goalR) {
    const rows = maze.rows;
    const cols = maze.cols;
    if (goalC < 1 || goalC >= cols - 1 || goalR < 1 || goalR >= rows - 1) return [];
    const targetTile = maze.grid[goalR][goalC];
    if (
      targetTile !== TILE.FLOOR &&
      targetTile !== TILE.SLIT_OPEN &&
      targetTile !== TILE.LEAD_BRIDGE &&
      targetTile !== TILE.TURNTABLE
    ) {
      return [];
    }

    const q = [{ c: startC, r: startR }];
    const prev = {};
    const startKey = startC + ',' + startR;
    prev[startKey] = null;

    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      if (cur.c === goalC && cur.r === goalR) break;
      for (let i = 0; i < dirs.length; i++) {
        const nc = cur.c + dirs[i].dc;
        const nr = cur.r + dirs[i].dr;
        const nk = nc + ',' + nr;
        if (prev[nk] !== undefined) continue;
        if (nr < 1 || nr >= rows - 1 || nc < 1 || nc >= cols - 1) continue;
        const tile = maze.grid[nr][nc];
        const passable =
          tile === TILE.FLOOR ||
          tile === TILE.SLIT_OPEN ||
          tile === TILE.LEAD_BRIDGE ||
          (tile === TILE.TURNTABLE && root.PressMechanisms.canEnterTurntable(maze, nc, nr, dirs[i].dc, dirs[i].dr));
        const canLeave = root.PressMechanisms.canLeaveTurntable(maze, cur.c, cur.r, dirs[i].dc, dirs[i].dr);
        if (passable && canLeave) {
          prev[nk] = cur;
          q.push({ c: nc, r: nr });
        }
      }
    }

    const goalKey = goalC + ',' + goalR;
    if (prev[goalKey] === undefined) return [];

    const path = [];
    let node = { c: goalC, r: goalR };
    while (node && !(node.c === startC && node.r === startR)) {
      path.push(node);
      node = prev[node.c + ',' + node.r];
    }
    path.reverse();
    return path;
  }

  root.AutomapTracker = {
    createAutomapState: createAutomapState,
    findShortestCorridorPath: findShortestCorridorPath
  };
})(window);
