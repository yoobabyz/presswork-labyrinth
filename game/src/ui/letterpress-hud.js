// Renders sheet registration marks, Top Colophon Bar, Filling Galley Automap, Stamp Chain box, 4-Tool dock, and Controls Footer.
(function (root) {
  'use strict';

  const { PALETTE, FRAME, TILE, ROUTE_TOOLS } = root.PressworkConfig;

  function drawLetterpressCard(ctx, box, textures) {
    const halfPat = ctx.createPattern(textures.halftoneCanvas, 'repeat');
    ctx.fillStyle = halfPat;
    ctx.fillRect(box.x + 4, box.y + 4, box.w, box.h);

    const paperPat = ctx.createPattern(textures.paperCanvas, 'repeat');
    ctx.fillStyle = paperPat;
    ctx.fillRect(box.x, box.y, box.w, box.h);

    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    ctx.strokeStyle = 'rgba(26, 23, 21, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(box.x + 3.5, box.y + 3.5, box.w - 7, box.h - 7);
  }

  function renderSheetRegistrationMarks(ctx, textures) {
    const buffPat = ctx.createPattern(textures.buffCanvas, 'repeat');
    ctx.fillStyle = buffPat;
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    ctx.strokeStyle = 'rgba(26, 23, 21, 0.28)';
    ctx.lineWidth = 1;
    ctx.strokeRect(6.5, 6.5, FRAME.width - 13, FRAME.height - 13);

    const marks = [
      { x: 10, y: 10 },
      { x: FRAME.width - 10, y: 10 },
      { x: 10, y: FRAME.height - 10 },
      { x: FRAME.width - 10, y: FRAME.height - 10 }
    ];
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i];
      ctx.beginPath();
      ctx.arc(m.x, m.y, 3.5, 0, Math.PI * 2);
      ctx.moveTo(m.x - 6, m.y);
      ctx.lineTo(m.x + 6, m.y);
      ctx.moveTo(m.x, m.y - 6);
      ctx.lineTo(m.x, m.y + 6);
      ctx.stroke();
    }

    const swatches = [PALETTE.keyInk, PALETTE.heroVermilion, PALETTE.exitVerdigris, PALETTE.brassOchre, PALETTE.ghostSlate];
    for (let i = 0; i < swatches.length; i++) {
      ctx.fillStyle = swatches[i];
      ctx.fillRect(1172 + i * 16, 3, 12, 5);
    }
  }

  function formatClock(seconds) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = clamped - mins * 60;
    const mm = mins < 10 ? '0' + mins : String(mins);
    const ss = secs < 10 ? '0' + secs.toFixed(1) : secs.toFixed(1);
    return mm + ':' + ss;
  }

  function renderTopColophonBar(ctx, sim, audio, progressStore, textures, uiButtons) {
    const b = FRAME.topBar;
    const state = sim.state;
    const maze = state.maze;
    const totals = progressStore.getTotals();
    drawLetterpressCard(ctx, b, textures);

    ctx.fillStyle = state.hoveredUiId === 'hud-atlas' ? PALETTE.woodUmber : PALETTE.keyInk;
    ctx.fillRect(b.x, b.y, 164, b.h);
    uiButtons.push({
      id: 'hud-atlas',
      x: b.x,
      y: b.y,
      w: 164,
      h: b.h,
      onClick: function () {
        state.screen = state.screen === 'atlas' ? 'playing' : 'atlas';
      }
    });

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 17px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('PRESSWORK', b.x + 12, b.y + 8);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.font = '800 10px "Inter", Arial, sans-serif';
    ctx.fillText('48-PLATE ATLAS [TAB]', b.x + 12, b.y + 31);

    function drawMetricCell(x, w, label, mainText, subText, accentColor) {
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, b.y + 6);
      ctx.lineTo(x, b.y + b.h - 6);
      ctx.stroke();

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '800 10px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(label, x + 10, b.y + 6);

      ctx.fillStyle = accentColor || PALETTE.keyInk;
      ctx.font = '900 19.5px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(mainText, x + 10, b.y + 20);

      if (subText) {
        ctx.fillStyle = PALETTE.mutedInk;
        ctx.font = '700 10.8px "Inter", Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(subText, x + w - 9, b.y + 25);
      }
    }

    const modeSpec = root.PlatesCatalog.getModeSpec(state.modeId);
    const timeLeft = Math.max(0, state.deadlineSeconds - state.elapsedSeconds);
    const urgentClock = timeLeft <= 15;

    drawMetricCell(b.x + 164, 200, (maze.generatorName || 'GALLEY') + ' · ' + maze.plateSubtitle, maze.plateTitle, maze.inkSpec.shortName, PALETTE.keyInk);
    drawMetricCell(
      b.x + 364,
      206,
      'RUN TIMER · LIM ' + formatClock(state.deadlineSeconds),
      formatClock(state.elapsedSeconds),
      'PAR ' + formatClock(maze.parSeconds),
      urgentClock ? PALETTE.heroVermilion : PALETTE.keyInk
    );
    drawMetricCell(
      b.x + 570,
      146,
      'STEPS COUNTED',
      String(state.stepsCount),
      'CHAIN ×' + state.chainCount,
      PALETTE.keyInk
    );
    drawMetricCell(
      b.x + 716,
      204,
      'WRONG TURNS (' + modeSpec.shortName + ')',
      state.misprintsCount + (state.misprintsCount === 1 ? ' MISPRINT' : ' MISPRINTS'),
      '+' + state.penaltySeconds.toFixed(0) + 's TAX',
      state.misprintsCount > 0 ? PALETTE.misprintCarmine : PALETTE.keyInk
    );
    drawMetricCell(
      b.x + 920,
      138,
      'PROOF SCORE',
      state.score.toLocaleString('en-US'),
      state.proofsCollected + '/' + state.proofsTotal + ' SEALS',
      PALETTE.keyInk
    );

    const rx = b.x + 1058;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rx, b.y + 6);
    ctx.lineTo(rx, b.y + b.h - 6);
    ctx.stroke();

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 9.8px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('48 PLATES · 4 GENS · 4 MODES', rx + 8, b.y + 10);
    ctx.fillStyle = PALETTE.mutedInk;
    ctx.font = '700 9.8px "Inter", Arial, sans-serif';
    ctx.fillText(totals.sealsEarned + '/144 SEALS · 4 TOOLS · [M] ' + (audio.isMuted() ? 'OFF' : 'ON'), rx + 8, b.y + 28);

    uiButtons.push({
      id: 'hud-mute',
      x: rx,
      y: b.y,
      w: b.x + b.w - rx,
      h: b.h,
      onClick: function () {
        audio.toggleMute();
      }
    });
  }

  function renderGalleyAutomapBox(ctx, sim, textures) {
    const box = FRAME.sidebar.mapBox;
    const state = sim.state;
    const maze = state.maze;
    drawLetterpressCard(ctx, box, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(box.x, box.y, box.w, 30);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 13.5px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('GALLEY MAP', box.x + 12, box.y + 15);

    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.fillRect(box.x + box.w - 98, box.y + 5, 88, 20);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 11.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.mappedPercent + '% INKED', box.x + box.w - 54, box.y + 15.5);

    const barX = box.x + 12;
    const barY = box.y + 35;
    const barW = box.w - 24;
    ctx.fillStyle = PALETTE.buffStockDark;
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.fillRect(barX, barY, Math.round((barW * state.mappedPercent) / 100), 5);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 5);

    const cellW = 11.5;
    const cellH = 10.0;
    const mapW = maze.cols * cellW;
    const mapH = maze.rows * cellH;
    const mx0 = Math.round(box.x + (box.w - mapW) * 0.5);
    const my0 = box.y + 46;

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx0, my0, mapW, mapH);
    ctx.clip();

    ctx.fillStyle = PALETTE.buffStock;
    ctx.fillRect(mx0, my0, mapW, mapH);

    ctx.strokeStyle = 'rgba(90, 76, 60, 0.28)';
    ctx.lineWidth = 1;
    for (let d = -mapH; d < mapW + mapH; d += 6) {
      ctx.beginPath();
      ctx.moveTo(mx0 + d, my0);
      ctx.lineTo(mx0 + d - mapH, my0 + mapH);
      ctx.stroke();
    }

    const explored = state.automap.explored;
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        if (!explored[c + ',' + r]) continue;
        const cx = mx0 + c * cellW;
        const cy = my0 + r * cellH;
        const t = maze.grid[r][c];
        if (t === TILE.WALL) {
          ctx.fillStyle = PALETTE.keyInk;
          ctx.fillRect(cx, cy, cellW + 0.4, cellH + 0.4);
        } else if (t === TILE.SCORED_WALL || t === TILE.TURNTABLE) {
          ctx.fillStyle = PALETTE.brassOchre;
          ctx.fillRect(cx, cy, cellW, cellH);
        } else {
          ctx.fillStyle = PALETTE.paperHalo;
          ctx.fillRect(cx, cy, cellW + 0.3, cellH + 0.3);
        }
      }
    }

    if (state.mappedPercent < 92) {
      ctx.fillStyle = 'rgba(26, 23, 21, 0.68)';
      ctx.font = '800 9.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('? UNINKED', mx0 + 18.6 * cellW, my0 + 11.4 * cellH);
    }

    for (let z = 0; z < state.misprintZones.length; z++) {
      const mc = state.misprintZones[z].stampCenter;
      const mpx = mx0 + (mc.c + 0.5) * cellW;
      const mpy = my0 + (mc.r + 0.5) * cellH;
      ctx.strokeStyle = PALETTE.misprintCarmine;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mpx - 3.5, mpy - 3.5);
      ctx.lineTo(mpx + 3.5, mpy + 3.5);
      ctx.moveTo(mpx + 3.5, mpy - 3.5);
      ctx.lineTo(mpx - 3.5, mpy + 3.5);
      ctx.stroke();
    }

    if (state.trail.length > 1) {
      ctx.strokeStyle = PALETTE.heroVermilion;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < state.trail.length; i++) {
        const p = state.trail[i];
        const px = mx0 + (p.c + 0.5) * cellW;
        const py = my0 + (p.r + 0.5) * cellH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Ghost dot on Galley Map when racing!
    if (state.ghostPose && state.stepsCount > 0) {
      const gx = mx0 + (state.ghostPose.x + 0.5) * cellW;
      const gy = my0 + (state.ghostPose.y + 0.5) * cellH;
      ctx.fillStyle = PALETTE.ghostSlate;
      ctx.beginPath();
      ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < maze.proofSeals.length; i++) {
      const s = maze.proofSeals[i];
      if (s.collected) continue;
      const sx = mx0 + (s.c + 0.5) * cellW;
      const sy = my0 + (s.r + 0.5) * cellH;
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    const exX = mx0 + (maze.exit.c + 0.5) * cellW;
    const exY = my0 + (maze.exit.r + 0.5) * cellH;
    const runX = mx0 + (state.runner.x + 0.5) * cellW;
    const runY = my0 + (state.runner.y + 0.5) * cellH;

    ctx.save();
    ctx.strokeStyle = PALETTE.exitVerdigrisDark;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(runX, runY);
    ctx.lineTo(exX, exY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.beginPath();
    ctx.arc(exX, exY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(exX, exY, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.beginPath();
    ctx.arc(runX, runY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(runX, runY, 4.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(mx0, my0, mapW, mapH);

    const ly = box.y + box.h - 16;
    ctx.font = '800 10.5px "Inter", Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.fillText('● YOU', box.x + 12, ly);
    ctx.fillStyle = PALETTE.exitVerdigrisDark;
    ctx.fillText('● EXIT', box.x + 62, ly);
    ctx.fillStyle = PALETTE.ghostSlate;
    ctx.fillText('● GHOST', box.x + 114, ly);
    ctx.fillStyle = PALETTE.misprintCarmine;
    ctx.fillText('✕ TAX', box.x + 178, ly);
    ctx.fillStyle = PALETTE.mutedInk;
    ctx.fillText('▨ FOG', box.x + 228, ly);
  }

  function renderStampChainBox(ctx, sim, textures) {
    const box = FRAME.sidebar.chainBox;
    const state = sim.state;
    drawLetterpressCard(ctx, box, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(box.x, box.y, box.w, 28);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXPRESS STAMP CHAIN', box.x + 12, box.y + 14.5);

    const bonusNow = state.chainCount > 0 ? Math.round(100 * state.chainCount * state.maze.inkSpec.scoreMult) : 0;
    ctx.fillStyle = state.chainCount > 0 ? PALETTE.heroVermilion : PALETTE.woodUmber;
    ctx.fillRect(box.x + box.w - 86, box.y + 4, 76, 20);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 11px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×' + state.chainCount + ' +' + bonusNow, box.x + box.w - 48, box.y + 14.5);

    const pipY = box.y + 52;
    for (let i = 1; i <= state.maxChain; i++) {
      const px = box.x + 34 + (i - 1) * 56;
      const active = i <= state.chainCount;

      ctx.save();
      ctx.translate(px, pipY);
      ctx.fillStyle = active ? PALETTE.heroVermilion : PALETTE.buffStock;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = active ? 2.2 : 1.5;
      if (!active) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = active ? PALETTE.paperHalo : PALETTE.mutedInk;
      ctx.font = '900 13.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), 0, 0.5);
      ctx.restore();
    }

    const pen = state.maze.inkSpec.misprintPenaltySec;
    const rules = [
      { color: PALETTE.heroVermilionDark, text: '• Clean turn stamps +1× pace & score' },
      { color: PALETTE.misprintCarmine, text: '• Dead end / Brayer = MISPRINT (+' + pen + 's)' },
      { color: PALETTE.brassOchreDark, text: '• »× Ticks warn cul-de-sac 3 tiles ahead' }
    ];
    ctx.font = '700 12.5px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < rules.length; i++) {
      ctx.fillStyle = rules[i].color;
      ctx.fillText(rules[i].text, box.x + 12, box.y + 85 + i * 19);
    }
  }

  function renderToolsAndProofsBox(ctx, sim, textures, uiButtons) {
    const box = FRAME.sidebar.toolsBox;
    const state = sim.state;
    drawLetterpressCard(ctx, box, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(box.x, box.y, box.w, 28);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('4 ROUTE TOOLS', box.x + 12, box.y + 14.5);

    const unlocked = state.proofsCollected >= state.proofsTotal;
    ctx.fillStyle = unlocked ? PALETTE.exitVerdigris : PALETTE.brassOchreDark;
    ctx.fillRect(box.x + box.w - 114, box.y + 4, 104, 20);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 11px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      unlocked ? 'PROOFS ' + state.proofsCollected + '/' + state.proofsTotal + ' ✓' : 'PROOFS ' + state.proofsCollected + '/' + state.proofsTotal,
      box.x + box.w - 62,
      box.y + 14.5
    );

    const toolActions = {
      knife: function () { sim.usePaperKnife(null); },
      bridge: function () { sim.useLeadBridge(null); },
      quoin: function () { sim.useQuoinKey(); },
      recall: function () { sim.useStampRecall(); }
    };

    for (let i = 0; i < ROUTE_TOOLS.length; i++) {
      const tool = ROUTE_TOOLS[i];
      const ry = box.y + 34 + i * 36.5;
      const charges = tool.infinite ? '∞' : '×' + state.toolCharges[tool.id];
      const hasCharge = tool.infinite || state.toolCharges[tool.id] > 0;
      const btnId = 'tool-' + tool.id;
      const hovered = state.hoveredUiId === btnId;

      ctx.fillStyle = hovered
        ? 'rgba(230, 50, 24, 0.18)'
        : i === 0 && hasCharge
          ? 'rgba(230, 50, 24, 0.09)'
          : i === 2
            ? 'rgba(212, 149, 42, 0.14)'
            : 'rgba(223, 209, 188, 0.45)';
      ctx.fillRect(box.x + 8, ry, box.w - 16, 32);
      ctx.strokeStyle = hovered ? PALETTE.heroVermilion : 'rgba(26, 23, 21, 0.35)';
      ctx.lineWidth = hovered ? 1.8 : 1;
      ctx.strokeRect(box.x + 8, ry, box.w - 16, 32);

      uiButtons.push({
        id: btnId,
        x: box.x + 8,
        y: ry,
        w: box.w - 16,
        h: 32,
        onClick: toolActions[tool.id]
      });

      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(box.x + 12, ry + 5, 72, 22);
      ctx.fillStyle = tool.id === 'quoin' ? PALETTE.brassOchre : PALETTE.paperHalo;
      ctx.font = '800 10.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tool.key, box.x + 48, ry + 16);

      ctx.fillStyle = hasCharge ? PALETTE.keyInk : PALETTE.mutedInk;
      ctx.font = '800 12.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(tool.name, box.x + 90, ry + 10.5);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '600 10.5px "Inter", Arial, sans-serif';
      ctx.fillText(tool.action, box.x + 90, ry + 23.5);

      ctx.fillStyle = !hasCharge ? PALETTE.mutedInk : i === 0 ? PALETTE.heroVermilion : i === 2 ? PALETTE.brassOchreDark : PALETTE.keyInk;
      ctx.font = '900 13px "Inter", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(charges, box.x + box.w - 14, ry + 16);
    }
  }

  function renderBottomControlsBar(ctx, sim, textures, uiButtons) {
    const b = FRAME.bottomBar;
    const state = sim.state;
    drawLetterpressCard(ctx, b, textures);

    const unlocked = state.proofsCollected >= state.proofsTotal;
    ctx.fillStyle = unlocked ? PALETTE.exitVerdigris : PALETTE.exitVerdigrisDark;
    ctx.fillRect(b.x, b.y, 310, b.h);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 15.5px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const goalText = unlocked
      ? 'EXIT UNLOCKED → Reach EXIT ★!'
      : 'GOAL: ' + state.proofsTotal + ' Proofs → Reach EXIT ★';
    ctx.fillText(goalText, b.x + 13, b.y + b.h * 0.5);

    const items = [
      { key: 'WASD / Arrows', action: 'Run' },
      { key: 'Click / Q', action: 'Slit' },
      { key: 'R-Click / E', action: 'Bridge' },
      { key: 'F', action: 'Quoin' },
      { key: 'SPACE', action: 'Recall' },
      { key: 'R', action: 'Restart', id: 'btn-restart', onClick: function () { sim.loadPlate(state.plateId, state.modeId, 'playing'); } }
    ];

    let cursorX = b.x + 322;
    const cy = b.y + b.h * 0.5;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      ctx.font = '800 13.5px "Inter", Arial, sans-serif';
      const kw = Math.ceil(ctx.measureText(it.key).width) + 12;
      const startX = cursorX;

      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(cursorX, cy - 13, kw, 26);
      ctx.fillStyle = it.key === 'F' ? PALETTE.brassOchre : PALETTE.paperHalo;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.key, cursorX + kw * 0.5, cy + 0.5);

      cursorX += kw + 6;
      ctx.fillStyle = PALETTE.keyInk;
      ctx.font = '700 15px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(it.action, cursorX, cy + 0.5);
      const actW = Math.ceil(ctx.measureText(it.action).width);

      if (it.onClick) {
        uiButtons.push({
          id: it.id,
          x: startX - 4,
          y: b.y + 4,
          w: kw + 6 + actW + 8,
          h: b.h - 8,
          onClick: it.onClick
        });
      }
      cursorX += actW + 14;
    }
  }

  root.LetterpressHud = {
    drawLetterpressCard: drawLetterpressCard,
    formatClock: formatClock,
    renderSheetRegistrationMarks: renderSheetRegistrationMarks,
    renderTopColophonBar: renderTopColophonBar,
    renderGalleyAutomapBox: renderGalleyAutomapBox,
    renderStampChainBox: renderStampChainBox,
    renderToolsAndProofsBox: renderToolsAndProofsBox,
    renderBottomControlsBar: renderBottomControlsBar
  };
})(window);
