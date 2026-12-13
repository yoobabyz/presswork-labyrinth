// Core fixed-timestep maze gameplay simulation: snappy movement, automap, stamp chain, misprints, route tools, win/lose, and effects.
(function (root) {
  'use strict';

  const { TILE, FRAME } = root.PressworkConfig;

  function createSimulation(audio, progressStore) {
    const state = {
      screen: 'start', // 'start' | 'playing' | 'atlas' | 'won' | 'lost'
      plateId: 7,
      modeId: 'campaign',
      maze: null,
      warnings: null,
      automap: null,
      mappedPercent: 0,
      elapsedSeconds: 0,
      deadlineSeconds: 120,
      penaltySeconds: 0,
      stepsCount: 0,
      misprintsCount: 0,
      score: 0,
      chainCount: 0,
      maxChain: 5,
      bestChainThisRun: 0,
      slitsUsed: 0,
      bridgesUsed: 0,
      quoinsUsed: 0,
      recallsUsed: 0,
      brayerSmears: 0,
      brayerInvulnTimer: 0,
      ghostTrack: null,
      ghostPose: null,
      atlasPage: 0,
      proofsCollected: 0,
      proofsTotal: 0,
      toolCharges: { knife: 2, bridge: 1, recall: 1 },
      runner: {
        c: 1,
        r: 13,
        fromC: 1,
        fromR: 13,
        x: 1,
        y: 13,
        moveT: 1,
        moving: false,
        facingX: 1,
        facingY: 0,
        lastStepDirX: 0,
        lastStepDirY: 0,
        stridePhase: 0
      },
      queuedDir: null,
      heldDirs: [],
      mousePath: [],
      hoverTile: null,
      trail: [],
      scoutTrace: [],
      turnStamps: [],
      turnStampSet: {},
      misprintZones: [],
      misprintTipSet: {},
      slitMeta: {},
      particles: [],
      floatingCallouts: [],
      headlineBanner: null,
      shakeTimer: 0,
      shakeMagnitude: 0,
      hitPauseTimer: 0,
      cameraZoom: 1,
      cameraZoomTarget: 1,
      cameraFocusTile: null,
      cameraZoomHoldTimer: 0,
      victoryClimaxTimer: 0,
      victoryPendingResult: false,
      lastResult: null,
      lossReason: '',
      timeTick: 0,
      hoveredUiId: null
    };

    function isPassable(c, r, fromC, fromR) {
      const m = state.maze;
      if (!m || r < 0 || r >= m.rows || c < 0 || c >= m.cols) return false;
      const t = m.grid[r][c];
      if (t === TILE.FLOOR || t === TILE.SLIT_OPEN || t === TILE.LEAD_BRIDGE) {
        if (fromC !== undefined && fromR !== undefined) {
          return root.PressMechanisms.canLeaveTurntable(m, fromC, fromR, c - fromC, r - fromR);
        }
        return true;
      }
      if (t === TILE.TURNTABLE) {
        if (fromC !== undefined && fromR !== undefined) {
          const dc = c - fromC;
          const dr = r - fromR;
          return (
            root.PressMechanisms.canLeaveTurntable(m, fromC, fromR, dc, dr) &&
            root.PressMechanisms.canEnterTurntable(m, c, r, dc, dr)
          );
        }
        return true;
      }
      return false;
    }

    function tileCenterPx(c, r) {
      const mo = FRAME.mazeOrigin;
      return {
        x: mo.x + (c + 0.5) * mo.tileW,
        y: mo.y + (r + 0.5) * mo.tileH
      };
    }

    function spawnParticles(c, r, kind, count) {
      const pt = tileCenterPx(c, r);
      for (let i = 0; i < count; i++) {
        const ang = (i / Math.max(1, count)) * Math.PI * 2 + (state.timeTick * 1.7 + i * 0.73) % 0.6;
        const speed = kind === 'confetti' ? 75 + (i % 5) * 32 : 42 + (i % 4) * 24;
        state.particles.push({
          x: pt.x + ((i % 3) - 1) * 4,
          y: pt.y + ((i % 2) - 0.5) * 4,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - (kind === 'confetti' ? 40 : 12),
          life: kind === 'confetti' ? 1.15 : 0.65,
          maxLife: kind === 'confetti' ? 1.15 : 0.65,
          size: kind === 'shaving' ? 6 : kind === 'confetti' ? 6.5 : 4,
          rot: ang,
          vrot: (i % 2 === 0 ? 1 : -1) * 5.2,
          kind: kind
        });
      }
    }

    function addCallout(c, r, text, color) {
      const pt = tileCenterPx(c, r);
      // Keep floating callouts clean and non-overlapping: clear nearby older callouts before spawning.
      for (let i = state.floatingCallouts.length - 1; i >= 0; i--) {
        const old = state.floatingCallouts[i];
        if (Math.hypot(old.x - pt.x, old.y - (pt.y - 26)) < 130) {
          state.floatingCallouts.splice(i, 1);
        }
      }
      if (state.floatingCallouts.length >= 2) {
        state.floatingCallouts.shift();
      }
      state.floatingCallouts.push({
        x: pt.x,
        y: pt.y - 26,
        text: text,
        color: color,
        life: 0.95,
        maxLife: 0.95
      });
    }

    function showBanner(title, subtitle, tone, duration, priority) {
      const prio = priority || 1;
      if (state.headlineBanner && (state.headlineBanner.priority || 1) > prio && state.headlineBanner.life > 0.35) {
        return;
      }
      state.headlineBanner = {
        title: title,
        subtitle: subtitle,
        tone: tone || 'vermilion',
        life: duration || 1.75,
        maxLife: duration || 1.75,
        priority: prio
      };
    }

    function loadPlate(plateId, modeId, targetScreen) {
      if (modeId) state.modeId = modeId;
      if (plateId === 0 || state.modeId === 'daily') {
        state.plateId = 0;
      } else {
        state.plateId = Math.max(1, Math.min(48, plateId || state.plateId || 1));
      }
      state.atlasPage = state.plateId > 24 ? 1 : 0;

      const maze = root.MazeGenerator.generatePlateMaze(state.plateId);
      const modeSpec = root.PlatesCatalog.getModeSpec(state.modeId);
      state.maze = maze;
      state.warnings = root.DeadEndSense.computeDeadEndWarnings(maze);
      state.automap = root.AutomapTracker.createAutomapState(maze);
      state.mappedPercent = state.automap.computePercent();
      state.ghostTrack = root.GhostReplay.buildParGhostTrack(maze);
      state.ghostPose = root.GhostReplay.sampleGhostAtTime(state.ghostTrack, 0);

      state.elapsedSeconds = 0;
      state.deadlineSeconds = Math.round((maze.parSeconds + maze.inkSpec.deadlineBonusSec) * modeSpec.timeMult);
      state.penaltySeconds = 0;
      state.stepsCount = 0;
      state.misprintsCount = 0;
      state.score = 0;
      state.chainCount = 0;
      state.bestChainThisRun = 0;
      state.slitsUsed = 0;
      state.bridgesUsed = 0;
      state.quoinsUsed = 0;
      state.recallsUsed = 0;
      state.brayerSmears = 0;
      state.brayerInvulnTimer = 0;

      state.proofsCollected = 0;
      state.proofsTotal = maze.proofSeals.length;
      state.toolCharges = {
        knife: maze.startingTools.knife,
        bridge: maze.startingTools.bridge,
        recall: maze.startingTools.recall
      };

      state.runner = {
        c: maze.start.c,
        r: maze.start.r,
        fromC: maze.start.c,
        fromR: maze.start.r,
        x: maze.start.c,
        y: maze.start.r,
        moveT: 1,
        moving: false,
        facingX: 1,
        facingY: 0,
        lastStepDirX: 0,
        lastStepDirY: 0,
        stridePhase: 0
      };

      state.queuedDir = null;
      state.mousePath = [];
      state.trail = [{ c: maze.start.c, r: maze.start.r }];
      state.scoutTrace = [];
      state.turnStamps = [];
      state.turnStampSet = {};
      state.misprintZones = [];
      state.misprintTipSet = {};
      state.slitMeta = {};
      state.particles = [];
      state.floatingCallouts = [];
      state.headlineBanner = null;
      state.shakeTimer = 0;
      state.hitPauseTimer = 0;
      state.cameraZoom = 1;
      state.cameraZoomTarget = 1;
      state.cameraFocusTile = null;
      state.cameraZoomHoldTimer = 0;
      state.victoryClimaxTimer = 0;
      state.victoryPendingResult = false;
      state.lastResult = null;
      state.lossReason = '';
      state.screen = targetScreen || 'playing';
    }

    function countOpenExits(c, r) {
      let n = 0;
      if (isPassable(c + 1, r)) n++;
      if (isPassable(c - 1, r)) n++;
      if (isPassable(c, r + 1)) n++;
      if (isPassable(c, r - 1)) n++;
      return n;
    }

    function collectDeadEndBranch(tipC, tipR) {
      const cells = [{ c: tipC, r: tipR }];
      const seen = {};
      seen[tipC + ',' + tipR] = true;
      let curC = tipC;
      let curR = tipR;

      for (let step = 0; step < 3; step++) {
        const dirs = [
          { dc: 1, dr: 0 },
          { dc: -1, dr: 0 },
          { dc: 0, dr: 1 },
          { dc: 0, dr: -1 }
        ];
        let next = null;
        for (let i = 0; i < dirs.length; i++) {
          const nc = curC + dirs[i].dc;
          const nr = curR + dirs[i].dr;
          const k = nc + ',' + nr;
          if (seen[k] || !isPassable(nc, nr)) continue;
          if (state.warnings[k]) {
            next = { c: nc, r: nr };
            break;
          }
        }
        if (!next) break;
        seen[next.c + ',' + next.r] = true;
        cells.push(next);
        curC = next.c;
        curR = next.r;
      }
      return cells;
    }

    function triggerLose(reason) {
      state.screen = 'lost';
      state.lossReason = reason;
      state.mousePath = [];
      state.queuedDir = null;
      state.shakeTimer = 0.25;
      state.shakeMagnitude = 5;
      showBanner('SHEET REJECTED', reason + ' · PRESS [R] TO RETRY', 'misprint', 3.0);
      audio.playDefeat();
    }

    function handleStepArrival(c, r, stepDc, stepDr) {
      state.stepsCount++;
      state.automap.revealFrom(c, r);
      state.mappedPercent = state.automap.computePercent();
      state.trail.push({ c: c, r: r });

      // 1. Check Brass Proof Seal pickup.
      for (let i = 0; i < state.maze.proofSeals.length; i++) {
        const seal = state.maze.proofSeals[i];
        if (!seal.collected && seal.c === c && seal.r === r) {
          seal.collected = true;
          state.proofsCollected++;
          const bonus = Math.round(350 * state.maze.inkSpec.scoreMult);
          state.score += bonus;
          spawnParticles(c, r, 'brass', 12);
          addCallout(c, r, 'PROOF SEAL +' + bonus, '#8F5F10');
          audio.playProofSeal();
          if (state.proofsCollected >= state.proofsTotal) {
            showBanner('ALL PROOFS STAMPED!', 'EXIT ★ ARCHWAY IS NOW UNLOCKED', 'emerald', 1.8);
          } else {
            showBanner('PROOF SEAL ' + state.proofsCollected + '/' + state.proofsTotal, '+' + bonus + ' PTS · SEEK NEXT SEAL', 'brass', 1.3);
          }
        }
      }

      // 2. Check optional Dead-End Brass Foil Cache pickup (risk-and-reward salvage!).
      let salvagedFoil = false;
      for (let i = 0; i < state.maze.bonusFoilCaches.length; i++) {
        const cache = state.maze.bonusFoilCaches[i];
        if (!cache.collected && cache.c === c && cache.r === r) {
          cache.collected = true;
          salvagedFoil = true;
          state.score += cache.pts;
          state.toolCharges.knife++;
          spawnParticles(c, r, 'brass', 16);
          addCallout(c, r, '+500 FOIL · +1 KNIFE!', '#8F5F10');
          showBanner('CUL-DE-SAC SALVAGE!', '+500 PTS · +1 PAPER-KNIFE CHARGE', 'brass', 1.7);
          audio.playProofSeal();
        }
      }

      // 3. Check Express Turn-Stamp Chain when taking a clean 90-degree turn NOT heading into a dead-end warning branch.
      const prevC = c - stepDc;
      const prevR = r - stepDr;
      const turned90 =
        (state.runner.lastStepDirX !== 0 || state.runner.lastStepDirY !== 0) &&
        (state.runner.lastStepDirX * stepDc + state.runner.lastStepDirY * stepDr === 0);

      const turnKey = prevC + ',' + prevR;
      const prevWarn = state.warnings[turnKey];
      const enteringWarn = state.warnings[c + ',' + r];
      if (turned90 && !state.turnStampSet[turnKey] && !prevWarn && !enteringWarn) {
        const wasMaxed = state.chainCount >= state.maxChain;
        state.chainCount = Math.min(state.maxChain, state.chainCount + 1);
        state.bestChainThisRun = Math.max(state.bestChainThisRun, state.chainCount);
        state.turnStampSet[turnKey] = true;
        state.turnStamps.push({
          num: state.chainCount,
          badge: wasMaxed ? '★' : String(state.chainCount),
          c: prevC,
          r: prevR,
          popAnim: 1.0
        });
        const turnBonus = Math.round(100 * state.chainCount * state.maze.inkSpec.scoreMult);
        state.score += turnBonus;
        spawnParticles(prevC, prevR, 'ink', 7);
        addCallout(prevC, prevR, 'STAMP ×' + state.chainCount + ' +' + turnBonus, '#E63218');
        audio.playTurnStamp(state.chainCount);
        if (!wasMaxed && state.chainCount === state.maxChain) {
          showBanner('EXPRESS STAMP CHAIN ×5!', '+500 TURN BONUS · +25% MAX RUN PACE', 'vermilion', 1.6, 1);
        }
      }

      state.runner.lastStepDirX = stepDc;
      state.runner.lastStepDirY = stepDr;

      // 4. Check Dead-End MISPRINT Penalty ("a run where a wrong turn costs something").
      const curKey = c + ',' + r;
      const warn = state.warnings[curKey];
      if (warn && warn.isTip && !salvagedFoil && !state.misprintTipSet[curKey]) {
        state.misprintTipSet[curKey] = true;
        const pen = state.maze.inkSpec.misprintPenaltySec;
        state.misprintsCount++;
        state.penaltySeconds += pen;
        state.elapsedSeconds += pen;
        state.chainCount = 0;

        const branchCells = collectDeadEndBranch(c, r);
        const midCell = branchCells[Math.min(1, branchCells.length - 1)];
        state.misprintZones.push({
          cells: branchCells,
          stampCenter: midCell,
          penaltySec: pen
        });

        state.shakeTimer = 0.24;
        state.shakeMagnitude = 5.5;
        state.hitPauseTimer = 0.055;
        spawnParticles(c, r, 'misprint', 14);
        addCallout(c, r, 'MISPRINT +' + pen + 's!', '#8F241B');
        showBanner('DEAD END MISPRINT!', '+' + pen.toFixed(0) + 's PENALTY TAX · STAMP CHAIN RESET', 'misprint', 1.9);
        audio.playMisprint();

        const modeSpec = root.PlatesCatalog.getModeSpec(state.modeId);
        if (modeSpec.zeroMisprintFail) {
          triggerLose('ZERO-MISPRINT TRIAL BROKEN AT CUL-DE-SAC');
          return;
        }
        if (state.elapsedSeconds >= state.deadlineSeconds) {
          triggerLose('PRESS DEADLINE EXPIRED AFTER MISPRINT TAX');
          return;
        }
      }

      // 5. Check EXIT Proof Gate victory condition!
      if (c === state.maze.exit.c && r === state.maze.exit.r) {
        if (state.proofsCollected >= state.proofsTotal) {
          beginVictoryClimax();
        } else {
          const left = state.proofsTotal - state.proofsCollected;
          showBanner('EXIT SEAL LOCKED', 'COLLECT ' + left + ' MORE BRASS PROOF SEAL' + (left > 1 ? 'S' : '') + ' FIRST', 'brass', 1.5);
          audio.playMisprint();
        }
      }
    }

    function beginVictoryClimax() {
      const modeSpec = root.PlatesCatalog.getModeSpec(state.modeId);
      const timeBonus = Math.max(0, Math.round((state.maze.parSeconds - state.elapsedSeconds) * 40));
      const cleanBonus = state.misprintsCount === 0 ? 600 : 0;
      const modeMult = state.modeId === 'speed' ? 1.35 : state.modeId === 'flawless' ? 1.5 : 1.0;
      state.score = Math.round((state.score + 800 + timeBonus + cleanBonus) * modeMult);

      const seal = root.PlatesCatalog.evaluateSealTier(
        state.elapsedSeconds,
        state.maze.parSeconds,
        state.misprintsCount
      );

      progressStore.recordVictory(
        state.plateId,
        state.elapsedSeconds,
        state.score,
        seal.tier,
        state.misprintsCount
      );

      state.automap.revealAll();
      state.mappedPercent = 100;
      state.mousePath = [];
      state.queuedDir = null;
      state.floatingCallouts = [];

      const ghostTotal = state.ghostTrack ? state.ghostTrack.totalTime : state.maze.parSeconds;
      const ghostDelta = state.elapsedSeconds - ghostTotal;

      state.lastResult = {
        plateId: state.plateId,
        plateTitle: state.maze.plateTitle + ' · ' + state.maze.plateSubtitle,
        generatorName: state.maze.generatorName || 'BRAIDED GALLEY',
        modeName: modeSpec.name,
        elapsedSeconds: state.elapsedSeconds,
        parSeconds: state.maze.parSeconds,
        splitDelta: state.elapsedSeconds - state.maze.parSeconds,
        ghostTotal: ghostTotal,
        ghostDelta: ghostDelta,
        stepsCount: state.stepsCount,
        misprintsCount: state.misprintsCount,
        penaltySeconds: state.penaltySeconds,
        bestChain: state.bestChainThisRun,
        slitsUsed: state.slitsUsed,
        bridgesUsed: state.bridgesUsed,
        quoinsUsed: state.quoinsUsed,
        score: state.score,
        seal: seal
      };

      state.victoryPendingResult = true;
      state.victoryClimaxTimer = 0.85;
      state.cameraZoomTarget = 1.72;
      state.cameraFocusTile = { c: state.maze.exit.c - 1.5, r: state.maze.exit.r + 1.1 };
      state.cameraZoomHoldTimer = 0.9;
      spawnParticles(state.maze.exit.c, state.maze.exit.r, 'confetti', 34);
      const ghostBannerSub = ghostDelta <= 0
        ? seal.name + ' · ' + state.score.toLocaleString('en-US') + ' PTS · BEAT GHOST BY ' + Math.abs(ghostDelta).toFixed(1) + 's'
        : seal.name + ' · ' + state.score.toLocaleString('en-US') + ' PTS';
      showBanner('FINAL PROOF APPROVED!', ghostBannerSub, 'emerald', 2.4, 3);
      audio.playVictory();
    }

    function tryStartStep(dc, dr) {
      if (state.screen !== 'playing' || state.victoryPendingResult) return false;
      state.runner.facingX = dc;
      state.runner.facingY = dr;

      const nc = state.runner.c + dc;
      const nr = state.runner.r + dr;
      if (!isPassable(nc, nr, state.runner.c, state.runner.r)) {
        const m = state.maze;
        if (nr >= 0 && nr < m.rows && nc >= 0 && nc < m.cols) {
          if (m.grid[nr][nc] === TILE.SCORED_WALL && state.toolCharges.knife > 0) {
            addCallout(nc, nr, 'PRESS [Q] OR CLICK TO SLIT!', '#E63218');
          } else if (m.grid[nr][nc] === TILE.INK_TROUGH && state.toolCharges.bridge > 0) {
            addCallout(nc, nr, 'PRESS [E] OR R-CLICK TO BRIDGE!', '#1A1715');
          } else if (m.grid[nr][nc] === TILE.TURNTABLE || m.grid[state.runner.r][state.runner.c] === TILE.TURNTABLE) {
            addCallout(nc, nr, 'PRESS [F] OR CLICK TO ROTATE QUOIN!', '#8F5F10');
          }
        }
        return false;
      }

      state.runner.fromC = state.runner.c;
      state.runner.fromR = state.runner.r;
      state.runner.c = nc;
      state.runner.r = nr;
      state.runner.moveT = 0;
      state.runner.moving = true;
      audio.playStep();
      return true;
    }

    function findAdjacentOfType(targetTileType, preferredTile) {
      const rc = state.runner.c;
      const rr = state.runner.r;
      const m = state.maze;

      if (preferredTile) {
        const d = Math.abs(preferredTile.c - rc) + Math.abs(preferredTile.r - rr);
        if (d === 1 && m.grid[preferredTile.r][preferredTile.c] === targetTileType) {
          return { c: preferredTile.c, r: preferredTile.r };
        }
      }

      // Check facing direction first, then remaining cardinal neighbors.
      const order = [
        { dc: state.runner.facingX, dr: state.runner.facingY },
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 }
      ];
      for (let i = 0; i < order.length; i++) {
        const nc = rc + order[i].dc;
        const nr = rr + order[i].dr;
        if (nr >= 0 && nr < m.rows && nc >= 0 && nc < m.cols) {
          if (m.grid[nr][nc] === targetTileType) {
            return { c: nc, r: nr };
          }
        }
      }
      return null;
    }

    function usePaperKnife(preferredTile) {
      if (state.screen !== 'playing' || state.victoryPendingResult) return false;
      if (state.toolCharges.knife <= 0) {
        addCallout(state.runner.c, state.runner.r, 'NO PAPER-KNIFE LEFT', '#8F241B');
        return false;
      }
      const target = findAdjacentOfType(TILE.SCORED_WALL, preferredTile);
      if (!target) {
        addCallout(state.runner.c, state.runner.r, 'FACE A SCORED "CUT" WALL', '#594F46');
        return false;
      }

      state.toolCharges.knife--;
      state.slitsUsed++;
      state.maze.grid[target.r][target.c] = TILE.SLIT_OPEN;
      const horizontalPassage = target.r === state.runner.r;
      state.slitMeta[target.c + ',' + target.r] = {
        orientation: horizontalPassage ? 'vertical-cut' : 'horizontal-cut'
      };
      state.warnings = root.DeadEndSense.computeDeadEndWarnings(state.maze);
      state.automap.revealFrom(target.c, target.r);
      state.mappedPercent = state.automap.computePercent();

      // Reward bold route slicing: bump Stamp Chain + score + dramatic action zoom!
      state.chainCount = Math.min(state.maxChain, state.chainCount + 1);
      state.bestChainThisRun = Math.max(state.bestChainThisRun, state.chainCount);
      const pts = Math.round(180 * state.maze.inkSpec.scoreMult);
      state.score += pts;

      state.runner.facingX = target.c - state.runner.c;
      state.runner.facingY = target.r - state.runner.r;
      state.shakeTimer = 0.14;
      state.shakeMagnitude = 3.2;
      state.cameraZoomTarget = 1.48;
      state.cameraFocusTile = { c: target.c, r: target.r };
      state.cameraZoomHoldTimer = 0.55;

      spawnParticles(target.c, target.r, 'shaving', 16);
      addCallout(target.c, target.r, 'PAPER-KNIFE SLIT +' + pts, '#E63218');
      showBanner(
        'PAPER-KNIFE SHORTCUT!',
        'WALL SLICED OPEN · CHAIN ×' + state.chainCount + ' (+' + pts + ' PTS · +' + (state.chainCount * 5) + '% PACE)',
        'vermilion',
        1.8,
        2
      );
      audio.playPaperKnifeSlit();
      return true;
    }

    function useLeadBridge(preferredTile) {
      if (state.screen !== 'playing' || state.victoryPendingResult) return false;
      if (state.toolCharges.bridge <= 0) {
        addCallout(state.runner.c, state.runner.r, 'NO LEAD BRIDGE LEFT', '#8F241B');
        return false;
      }
      const target = findAdjacentOfType(TILE.INK_TROUGH, preferredTile);
      if (!target) {
        addCallout(state.runner.c, state.runner.r, 'FACE A WET-INK TROUGH', '#594F46');
        return false;
      }

      state.toolCharges.bridge--;
      state.bridgesUsed++;
      state.maze.grid[target.r][target.c] = TILE.LEAD_BRIDGE;
      state.warnings = root.DeadEndSense.computeDeadEndWarnings(state.maze);
      const pts = Math.round(120 * state.maze.inkSpec.scoreMult);
      state.score += pts;

      state.runner.facingX = target.c - state.runner.c;
      state.runner.facingY = target.r - state.runner.r;
      spawnParticles(target.c, target.r, 'brass', 10);
      addCallout(target.c, target.r, 'LEAD BRIDGE +' + pts, '#1A1715');
      showBanner('LEAD TYPE-BRIDGE LAID!', 'INK TROUGH SPANNED · +' + pts + ' PTS', 'ink', 1.45);
      audio.playLeadBridge();
      return true;
    }

    function useQuoinKey() {
      if (state.screen !== 'playing' || state.victoryPendingResult) return false;
      const count = root.PressMechanisms.rotateAllTurntables(state.maze);
      if (count <= 0) {
        addCallout(state.runner.c, state.runner.r, 'NO QUOIN TURNTABLES ON PLATE', '#594F46');
        return false;
      }
      state.quoinsUsed++;
      state.mousePath = [];
      for (let i = 0; i < state.maze.turntables.length; i++) {
        const tt = state.maze.turntables[i];
        spawnParticles(tt.c, tt.r, 'brass', 8);
      }
      addCallout(state.maze.turntables[0].c, state.maze.turntables[0].r, 'QUOIN ROTATED 90°!', '#8F5F10');
      showBanner('QUOIN KEY TURNED!', count + ' BRASS TURNTABLE' + (count > 1 ? 'S' : '') + ' SHIFTED 90°', 'brass', 1.25, 1);
      audio.playQuoinRatchet();
      return true;
    }

    function useStampRecall() {
      if (state.screen !== 'playing' || state.victoryPendingResult) return false;
      if (state.toolCharges.recall <= 0) {
        addCallout(state.runner.c, state.runner.r, 'NO RECALL LEFT', '#8F241B');
        return false;
      }
      if (state.turnStamps.length === 0) {
        addCallout(state.runner.c, state.runner.r, 'NO TURN STAMP TO RECALL TO', '#594F46');
        return false;
      }

      const lastStamp = state.turnStamps[state.turnStamps.length - 1];
      state.toolCharges.recall--;
      state.recallsUsed++;
      state.mousePath = [];
      state.queuedDir = null;

      spawnParticles(state.runner.c, state.runner.r, 'ink', 10);
      state.runner.c = lastStamp.c;
      state.runner.r = lastStamp.r;
      state.runner.fromC = lastStamp.c;
      state.runner.fromR = lastStamp.r;
      state.runner.x = lastStamp.c;
      state.runner.y = lastStamp.r;
      state.runner.moveT = 1;
      state.runner.moving = false;
      state.trail.push({ c: lastStamp.c, r: lastStamp.r });
      spawnParticles(lastStamp.c, lastStamp.r, 'ink', 12);

      addCallout(lastStamp.c, lastStamp.r, 'RECALLED TO STAMP ' + lastStamp.num + '!', '#E63218');
      showBanner('STAMP RECALL!', 'SNAPPED BACK TO POSTMARK #' + lastStamp.num, 'vermilion', 1.4);
      audio.playRecall();
      return true;
    }

    function queueDirection(dc, dr) {
      if (state.screen !== 'playing') return;
      state.mousePath = [];
      state.queuedDir = { dc: dc, dr: dr };
      if (!state.runner.moving) {
        if (tryStartStep(dc, dr)) {
          state.queuedDir = null;
        }
      }
    }

    function commandMouseTileClick(c, r, isRightClick) {
      if (state.screen !== 'playing' || state.victoryPendingResult) return;
      const m = state.maze;
      if (r < 0 || r >= m.rows || c < 0 || c >= m.cols) return;
      const tile = m.grid[r][c];
      const dist = Math.abs(c - state.runner.c) + Math.abs(r - state.runner.r);

      if (isRightClick) {
        if (tile === TILE.INK_TROUGH && dist === 1) {
          useLeadBridge({ c: c, r: r });
        } else if (tile === TILE.SCORED_WALL && dist === 1) {
          usePaperKnife({ c: c, r: r });
        }
        return;
      }

      if (tile === TILE.SCORED_WALL && dist === 1) {
        usePaperKnife({ c: c, r: r });
        return;
      }
      if (tile === TILE.INK_TROUGH && dist === 1) {
        useLeadBridge({ c: c, r: r });
        return;
      }
      if (tile === TILE.TURNTABLE) {
        useQuoinKey();
        return;
      }

      // Otherwise pathfind smoothly to the clicked corridor tile!
      const path = root.AutomapTracker.findShortestCorridorPath(m, state.runner.c, state.runner.r, c, r);
      if (path.length > 0) {
        state.mousePath = path;
      }
    }

    function step(dt) {
      state.timeTick += dt;

      // Update particles & floating callouts regardless of screen for lively climax finish.
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          state.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === 'confetti' || p.kind === 'shaving') {
          p.vy += 120 * dt;
        }
        p.rot += p.vrot * dt;
      }

      for (let i = state.floatingCallouts.length - 1; i >= 0; i--) {
        const fc = state.floatingCallouts[i];
        fc.life -= dt;
        fc.y -= 22 * dt;
        if (fc.life <= 0) state.floatingCallouts.splice(i, 1);
      }

      if (state.headlineBanner) {
        state.headlineBanner.life -= dt;
        if (state.headlineBanner.life <= 0) state.headlineBanner = null;
      }

      if (state.shakeTimer > 0) {
        state.shakeTimer = Math.max(0, state.shakeTimer - dt);
      }

      // Smooth camera zoom punch-in & return to 1.0x.
      if (state.cameraZoomHoldTimer > 0) {
        state.cameraZoomHoldTimer -= dt;
        if (state.cameraZoomHoldTimer <= 0 && !state.victoryPendingResult) {
          state.cameraZoomTarget = 1.0;
        }
      }
      state.cameraZoom += (state.cameraZoomTarget - state.cameraZoom) * Math.min(1, dt * 9);
      if (Math.abs(state.cameraZoom - 1.0) < 0.005 && state.cameraZoomTarget === 1.0) {
        state.cameraZoom = 1.0;
        state.cameraFocusTile = null;
      }

      for (let i = 0; i < state.turnStamps.length; i++) {
        if (state.turnStamps[i].popAnim > 0) {
          state.turnStamps[i].popAnim = Math.max(0, state.turnStamps[i].popAnim - dt * 4);
        }
      }

      if (state.screen !== 'playing') return;

      if (state.victoryPendingResult) {
        state.victoryClimaxTimer -= dt;
        if (state.victoryClimaxTimer <= 0) {
          state.victoryPendingResult = false;
          state.cameraZoomTarget = 1.0;
          state.cameraZoom = 1.0;
          state.cameraFocusTile = null;
          state.screen = 'won';
        }
        return;
      }

      if (state.hitPauseTimer > 0) {
        state.hitPauseTimer = Math.max(0, state.hitPauseTimer - dt);
        return;
      }

      // Advance live run timer, mechanical Brayer Rollers, Turntable rotation, and Ghost Proof replay!
      root.PressMechanisms.updateMechanisms(state.maze, dt);
      if (state.brayerInvulnTimer > 0) {
        state.brayerInvulnTimer = Math.max(0, state.brayerInvulnTimer - dt);
      }
      if (state.stepsCount > 0 || state.runner.moving) {
        state.elapsedSeconds += dt;
        state.ghostPose = root.GhostReplay.sampleGhostAtTime(state.ghostTrack, state.elapsedSeconds);
        if (state.elapsedSeconds >= state.deadlineSeconds) {
          state.elapsedSeconds = state.deadlineSeconds;
          triggerLose('PRESS DEADLINE EXPIRED (' + state.deadlineSeconds + 's)');
          return;
        }
      }

      // Check collision with patrolling Woodblock Ink-Brayer Roller!
      if (state.brayerInvulnTimer <= 0 && state.stepsCount > 0) {
        const hitBrayer = root.PressMechanisms.checkBrayerCollision(state.maze, state.runner.x, state.runner.y);
        if (hitBrayer) {
          state.brayerInvulnTimer = 1.25;
          state.brayerSmears++;
          state.misprintsCount++;
          const pen = Math.max(6, state.maze.inkSpec.misprintPenaltySec - 2);
          state.penaltySeconds += pen;
          state.elapsedSeconds += pen;
          state.chainCount = 0;
          state.shakeTimer = 0.24;
          state.shakeMagnitude = 5.5;
          spawnParticles(state.runner.c, state.runner.r, 'misprint', 14);
          addCallout(state.runner.c, state.runner.r, 'BRAYER SMEAR +' + pen + 's!', '#8F241B');
          showBanner('BRAYER INK SMEAR!', '+' + pen + 's MISPRINT TAX · STAMP CHAIN RESET', 'misprint', 1.7, 2);
          audio.playBrayerSmear();
          const modeSpec = root.PlatesCatalog.getModeSpec(state.modeId);
          if (modeSpec.zeroMisprintFail) {
            triggerLose('ZERO-MISPRINT BROKEN BY BRAYER ROLLER');
            return;
          }
          if (state.elapsedSeconds >= state.deadlineSeconds) {
            triggerLose('PRESS DEADLINE EXPIRED AFTER BRAYER SMEAR');
            return;
          }
        }
      }

      // Interpolate Pressman step motion with Express Chain speed boost!
      if (state.runner.moving) {
        const paceBoost = 1 + state.chainCount * 0.05;
        const stepDuration = state.maze.inkSpec.moveDuration / paceBoost;
        state.runner.moveT += dt / stepDuration;
        state.runner.stridePhase += dt * 18 * paceBoost;

        if (state.runner.moveT >= 1) {
          const stepDc = state.runner.c - state.runner.fromC;
          const stepDr = state.runner.r - state.runner.fromR;
          state.runner.moveT = 1;
          state.runner.moving = false;
          state.runner.x = state.runner.c;
          state.runner.y = state.runner.r;
          handleStepArrival(state.runner.c, state.runner.r, stepDc, stepDr);
        } else {
          const ease = 1 - Math.pow(1 - state.runner.moveT, 2);
          state.runner.x = state.runner.fromC + (state.runner.c - state.runner.fromC) * ease;
          state.runner.y = state.runner.fromR + (state.runner.r - state.runner.fromR) * ease;
        }
      }

      // Immediate zero-lag continuation into queued, held, or mouse-path directions!
      if (!state.runner.moving && state.screen === 'playing' && !state.victoryPendingResult) {
        if (state.queuedDir) {
          const qd = state.queuedDir;
          if (tryStartStep(qd.dc, qd.dr)) {
            state.queuedDir = null;
          }
        }
        if (!state.runner.moving && state.heldDirs.length > 0) {
          const hd = state.heldDirs[state.heldDirs.length - 1];
          tryStartStep(hd.dc, hd.dr);
        }
        if (!state.runner.moving && state.mousePath.length > 0) {
          const nextNode = state.mousePath.shift();
          const dc = nextNode.c - state.runner.c;
          const dr = nextNode.r - state.runner.r;
          if (Math.abs(dc) + Math.abs(dr) === 1) {
            if (!tryStartStep(dc, dr)) {
              state.mousePath = [];
            }
          } else {
            state.mousePath = [];
          }
        }
      }
    }

    // Runs a deterministic sequence of real game commands (steps & tools) for repeatable QA screenshots.
    function runDeterministicScript(commands) {
      for (let i = 0; i < commands.length; i++) {
        const cmd = commands[i];
        if (cmd.type === 'move') {
          queueDirection(cmd.dc, cmd.dr);
          let guard = 0;
          while (state.runner.moving && guard < 40) {
            step(1 / 60);
            guard++;
          }
        } else if (cmd.type === 'knife') {
          usePaperKnife(cmd.tile || null);
          step(1 / 60);
        } else if (cmd.type === 'bridge') {
          useLeadBridge(cmd.tile || null);
          step(1 / 60);
        } else if (cmd.type === 'quoin') {
          useQuoinKey();
          step(1 / 60);
        } else if (cmd.type === 'recall') {
          useStampRecall();
          step(1 / 60);
        } else if (cmd.type === 'wait') {
          const frames = Math.max(1, Math.round((cmd.sec || 0.1) * 60));
          for (let f = 0; f < frames; f++) step(1 / 60);
        }
      }
    }

    loadPlate(7, 'campaign', 'start');

    return {
      state: state,
      loadPlate: loadPlate,
      step: step,
      queueDirection: queueDirection,
      usePaperKnife: usePaperKnife,
      useLeadBridge: useLeadBridge,
      useQuoinKey: useQuoinKey,
      useStampRecall: useStampRecall,
      commandMouseTileClick: commandMouseTileClick,
      runDeterministicScript: runDeterministicScript,
      countOpenExits: countOpenExits
    };
  }

  root.PressworkSimulation = {
    createSimulation: createSimulation
  };
})(window);
