// Deterministic Par Proof Ghost & Best-Run Ghost replay sampler with live split delta calculation.
(function (root) {
  'use strict';

  const { TILE } = root.PressworkConfig;

  function findLegPath(maze, from, to) {
    const rows = maze.rows;
    const cols = maze.cols;
    const q = [{ c: from.c, r: from.r }];
    const prev = {};
    prev[from.c + ',' + from.r] = null;
    const dirs = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      if (cur.c === to.c && cur.r === to.r) break;
      for (let i = 0; i < dirs.length; i++) {
        const nc = cur.c + dirs[i].dc;
        const nr = cur.r + dirs[i].dr;
        const k = nc + ',' + nr;
        if (prev[k] !== undefined || nr < 1 || nr >= rows - 1 || nc < 1 || nc >= cols - 1) continue;
        if (maze.grid[nr][nc] !== TILE.WALL) {
          prev[k] = cur;
          q.push({ c: nc, r: nr });
        }
      }
    }

    const goalKey = to.c + ',' + to.r;
    if (prev[goalKey] === undefined) return [];
    const path = [];
    let cur = { c: to.c, r: to.r };
    while (cur) {
      path.push(cur);
      cur = prev[cur.c + ',' + cur.r];
    }
    path.reverse();
    return path;
  }

  // Builds a deterministic baseline Par Ghost route across the plate (Start -> Proof Seals -> Exit).
  function buildParGhostTrack(maze) {
    const waypoints = [maze.start];
    for (let i = 0; i < maze.proofSeals.length; i++) {
      waypoints.push({ c: maze.proofSeals[i].c, r: maze.proofSeals[i].r });
    }
    waypoints.push(maze.exit);

    const cells = [{ c: maze.start.c, r: maze.start.r }];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const leg = findLegPath(maze, waypoints[i], waypoints[i + 1]);
      for (let j = 1; j < leg.length; j++) {
        cells.push(leg[j]);
      }
    }

    // Pace the Par Ghost cleanly along its steps (0.48s/step -> lively visible rival on every plate!).
    const stepSec = Math.min(0.65, Math.max(0.28, (maze.parSeconds * 0.32) / Math.max(1, cells.length)));
    const samples = [];
    for (let i = 0; i < cells.length; i++) {
      samples.push({
        t: Number((i * stepSec).toFixed(3)),
        c: cells[i].c,
        r: cells[i].r
      });
    }
    return {
      label: 'PAR GHOST',
      totalTime: samples.length > 0 ? samples[samples.length - 1].t : maze.parSeconds,
      samples: samples
    };
  }

  function sampleGhostAtTime(track, elapsedSeconds) {
    if (!track || !track.samples || track.samples.length === 0) return null;
    const samples = track.samples;
    if (elapsedSeconds <= 0) {
      return { x: samples[0].c, y: samples[0].r, facingX: 1, facingY: 0, idx: 0, progress: 0 };
    }
    const last = samples[samples.length - 1];
    if (elapsedSeconds >= last.t) {
      const prev = samples[Math.max(0, samples.length - 2)];
      return {
        x: last.c,
        y: last.r,
        facingX: last.c - prev.c || 1,
        facingY: last.r - prev.r,
        idx: samples.length - 1,
        progress: 1
      };
    }

    for (let i = 0; i < samples.length - 1; i++) {
      const a = samples[i];
      const b = samples[i + 1];
      if (elapsedSeconds >= a.t && elapsedSeconds <= b.t) {
        const span = Math.max(0.001, b.t - a.t);
        const u = (elapsedSeconds - a.t) / span;
        return {
          x: a.c + (b.c - a.c) * u,
          y: a.r + (b.r - a.r) * u,
          facingX: b.c - a.c || 1,
          facingY: b.r - a.r,
          idx: i,
          progress: (i + u) / Math.max(1, samples.length - 1)
        };
      }
    }
    return null;
  }

  root.GhostReplay = {
    buildParGhostTrack: buildParGhostTrack,
    sampleGhostAtTime: sampleGhostAtTime
  };
})(window);
