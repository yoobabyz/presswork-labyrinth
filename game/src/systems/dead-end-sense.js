// Detects true short blind cul-de-sacs so the renderer draws pre-branch linocut warning ticks ("a dead end you can feel coming").
(function (root) {
  'use strict';

  const { TILE } = root.PressworkConfig;

  function isPassableForSense(tile) {
    // Troughs (bridgeable) and Turntables (rotatable via [F]) are route corridors, not blind walls.
    return (
      tile === TILE.FLOOR ||
      tile === TILE.SLIT_OPEN ||
      tile === TILE.LEAD_BRIDGE ||
      tile === TILE.INK_TROUGH ||
      tile === TILE.TURNTABLE
    );
  }

  function hasAdjacentScoredWall(grid, c, r) {
    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];
    for (let i = 0; i < dirs.length; i++) {
      const nc = c + dirs[i].dc;
      const nr = r + dirs[i].dr;
      if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length) {
        if (grid[nr][nc] === TILE.SCORED_WALL) return true;
      }
    }
    return false;
  }

  function computeDeadEndWarnings(maze) {
    const rows = maze.rows;
    const cols = maze.cols;
    const grid = maze.grid;
    const pruned = {};
    const trueTipCells = {};
    const order = [];

    function key(c, r) {
      return c + ',' + r;
    }

    function isProtected(c, r) {
      if (c === maze.start.c && r === maze.start.r) return true;
      if (c === maze.exit.c && r === maze.exit.r) return true;
      if (hasAdjacentScoredWall(grid, c, r)) return true;
      return false;
    }

    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    function openNeighbors(c, r, ignorePruned) {
      const list = [];
      for (let i = 0; i < dirs.length; i++) {
        const nc = c + dirs[i].dc;
        const nr = r + dirs[i].dr;
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          if (isPassableForSense(grid[nr][nc]) && (ignorePruned || !pruned[key(nc, nr)])) {
            list.push({ c: nc, r: nr, dc: dirs[i].dc, dr: dirs[i].dr });
          }
        }
      }
      return list;
    }

    // First snapshot genuine degree-1 dead-end tips in the unpruned maze before iterative peeling.
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (!isPassableForSense(grid[r][c]) || isProtected(c, r)) continue;
        if (openNeighbors(c, r, true).length === 1) {
          trueTipCells[key(c, r)] = true;
        }
      }
    }

    // Peel in synchronous waves so branch order is deterministic and clean.
    let wave = true;
    while (wave) {
      wave = false;
      const batch = [];
      for (let r = 1; r < rows - 1; r++) {
        for (let c = 1; c < cols - 1; c++) {
          const k = key(c, r);
          if (pruned[k] || !isPassableForSense(grid[r][c]) || isProtected(c, r)) continue;
          const nb = openNeighbors(c, r, false);
          if (nb.length === 1) {
            batch.push({ c: c, r: r, k: k, parent: nb[0] });
          }
        }
      }
      for (let i = 0; i < batch.length; i++) {
        pruned[batch[i].k] = true;
        order.push(batch[i]);
        wave = true;
      }
    }

    // Assign depth from junction mouth and cap visual warning ticks to the first 3 warning cells + true tip.
    const warnings = {};
    for (let i = order.length - 1; i >= 0; i--) {
      const node = order[i];
      const k = node.k;
      const pk = key(node.parent.c, node.parent.r);
      const parentWarn = warnings[pk];
      const depthFromMouth = parentWarn ? parentWarn.depthFromMouth + 1 : 1;
      const isTip = Boolean(trueTipCells[k]);
      warnings[k] = {
        c: node.c,
        r: node.r,
        depthFromMouth: depthFromMouth,
        isTip: isTip,
        showTick: isTip || depthFromMouth <= 3,
        intoDc: -node.parent.dc,
        intoDr: -node.parent.dr
      };
    }

    return warnings;
  }

  root.DeadEndSense = {
    computeDeadEndWarnings: computeDeadEndWarnings
  };
})(window);
