// Renders Start folio overlay, 24-Plate Campaign Atlas with miniature maze thumbnails, Finish Proof ledger, and Rejected-Sheet screen.
(function (root) {
  'use strict';

  const { PALETTE, FRAME, TILE } = root.PressworkConfig;

  // Caches miniature 23x15 maze layouts for all 24 plates so every card in the Atlas shows its real distinct labyrinth!
  const miniMazeCache = {};
  function getMiniMaze(plateId) {
    if (!miniMazeCache[plateId]) {
      miniMazeCache[plateId] = root.MazeGenerator.generatePlateMaze(plateId);
    }
    return miniMazeCache[plateId];
  }

  function drawMiniaturePlateThumb(ctx, plateId, x, y, w, h) {
    const m = getMiniMaze(plateId);
    const cw = w / m.cols;
    const ch = h / m.rows;
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = PALETTE.keyInk;
    for (let r = 0; r < m.rows; r++) {
      for (let c = 0; c < m.cols; c++) {
        const t = m.grid[r][c];
        if (t === TILE.WALL) {
          ctx.fillRect(x + c * cw, y + r * ch, cw + 0.3, ch + 0.3);
        } else if (t === TILE.SCORED_WALL) {
          ctx.fillStyle = PALETTE.heroVermilion;
          ctx.fillRect(x + c * cw, y + r * ch, cw + 0.3, ch + 0.3);
          ctx.fillStyle = PALETTE.keyInk;
        }
      }
    }
    // Exit dot in emerald & start dot in vermilion.
    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.fillRect(x + m.exit.c * cw - 0.8, y + m.exit.r * ch - 0.8, cw + 1.6, ch + 1.6);
    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.fillRect(x + m.start.c * cw - 0.8, y + m.start.r * ch - 0.8, cw + 1.6, ch + 1.6);

    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x, y, w, h);
  }

  function drawButton(ctx, id, x, y, w, h, label, bg, fg, state, uiButtons, onClick) {
    const hovered = state.hoveredUiId === id;
    ctx.fillStyle = 'rgba(26, 23, 21, 0.28)';
    ctx.fillRect(x + 3, y + 3, w, h);

    ctx.fillStyle = hovered ? PALETTE.keyInk : bg;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = hovered ? PALETTE.paperHalo : fg;
    ctx.font = '900 15px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w * 0.5, y + h * 0.5 + 0.5);

    uiButtons.push({ id: id, x: x, y: y, w: w, h: h, onClick: onClick });
  }

  function renderStartOverlay(ctx, sim, progressStore, textures, uiButtons) {
    const state = sim.state;
    const totals = progressStore.getTotals();

    ctx.fillStyle = 'rgba(26, 23, 21, 0.52)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 160, y: 74, w: 960, h: 572 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    // Top masthead banner.
    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(card.x, card.y, card.w, 86);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 34px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('PRESSWORK LABYRINTH', card.x + 28, card.y + 16);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.font = '800 13.5px "Inter", Arial, sans-serif';
    ctx.fillText('TWO-PLATE CARVED LINOCUT MAZE · 24 PLATES · 4 EDITIONS · 4 INKS · 3 ROUTE TOOLS · 3 MODES · 72 SEALS', card.x + 28, card.y + 57);

    // Mode selector row.
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.fillText('SELECT PLAY MODE:', card.x + 28, card.y + 104);

    const modes = root.PlatesCatalog.PLAY_MODES;
    for (let i = 0; i < modes.length; i++) {
      const m = modes[i];
      const mx = card.x + 28 + i * 304;
      const my = card.y + 126;
      const mw = 292;
      const mh = 66;
      const active = state.modeId === m.id;

      ctx.fillStyle = active ? PALETTE.heroVermilion : PALETTE.buffStock;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = active ? 2.6 : 1.6;
      ctx.strokeRect(mx, my, mw, mh);

      ctx.fillStyle = active ? PALETTE.paperHalo : PALETTE.keyInk;
      ctx.font = '900 14px "Inter", Arial, sans-serif';
      ctx.fillText((active ? '● ' : '○ ') + m.name.toUpperCase(), mx + 12, my + 12);

      ctx.fillStyle = active ? '#FCEBE6' : PALETTE.mutedInk;
      ctx.font = '600 11.5px "Inter", Arial, sans-serif';
      ctx.fillText(m.description.slice(0, 44), mx + 12, my + 34);
      if (m.description.length > 44) {
        ctx.fillText(m.description.slice(44).trim(), mx + 12, my + 48);
      }

      uiButtons.push({
        id: 'mode-' + m.id,
        x: mx,
        y: my,
        w: mw,
        h: mh,
        onClick: (function (modeId) {
          return function () {
            sim.loadPlate(state.plateId, modeId, 'start');
          };
        })(m.id)
      });
    }

    // 4-Edition showcase strip with real miniature plate thumbnails!
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.fillText('FOUR PRINT EDITIONS (24 PLAYABLE PLATES · ' + totals.sealsEarned + '/72 SEALS EARNED):', card.x + 28, card.y + 208);

    const editions = root.PlatesCatalog.EDITIONS;
    for (let e = 0; e < editions.length; e++) {
      const ed = editions[e];
      const ink = root.PlatesCatalog.INK_CONDITIONS[ed.inkId];
      const ex = card.x + 28 + e * 228;
      const ey = card.y + 230;
      const ew = 216;
      const eh = 176;
      const samplePlate = ed.plates[0];

      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(ex, ey, ew, eh);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(ex, ey, ew, eh);

      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(ex, ey, ew, 26);
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.font = '900 12px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ED. ' + ed.numeral + ' · ' + ed.name.toUpperCase(), ex + 8, ey + 13);

      drawMiniaturePlateThumb(ctx, samplePlate, ex + 14, ey + 34, 188, 92);

      ctx.fillStyle = PALETTE.heroVermilionDark;
      ctx.font = '800 11.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Plates ' + String(ed.plates[0]).padStart(2, '0') + '–' + String(ed.plates[5]).padStart(2, '0') + ' · ' + ink.shortName, ex + 10, ey + 142);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '600 10.5px "Inter", Arial, sans-serif';
      ctx.fillText(ink.summary, ex + 10, ey + 160);

      uiButtons.push({
        id: 'start-ed-' + ed.id,
        x: ex,
        y: ey,
        w: ew,
        h: eh,
        onClick: (function (pid) {
          return function () {
            sim.loadPlate(pid, state.modeId, 'playing');
          };
        })(samplePlate)
      });
    }

    // Core rules strip.
    ctx.fillStyle = PALETTE.buffStock;
    ctx.fillRect(card.x + 28, card.y + 422, card.w - 56, 56);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(card.x + 28, card.y + 422, card.w - 56, 56);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 14px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('RULE: Chain clean 90° turns for Express Stamps (×5 pace). Dead ends slam MISPRINT (+8s–14s tax).', card.x + 42, card.y + 440);
    ctx.fillStyle = PALETTE.exitVerdigrisDark;
    ctx.fillText('TOOLS: [Q / Click] Paper-Knife slits "CUT" walls · [E / R-Click] Lead Bridge spans ink troughs · [SPACE] Recall Stamp.', card.x + 42, card.y + 462);

    // Primary launch buttons.
    drawButton(
      ctx,
      'btn-start-play',
      card.x + 28,
      card.y + 496,
      360,
      52,
      '[ENTER] START PLATE ' + String(state.plateId).padStart(2, '0') + '/24',
      PALETTE.exitVerdigris,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        state.screen = 'playing';
      }
    );

    drawButton(
      ctx,
      'btn-start-atlas',
      card.x + 408,
      card.y + 496,
      260,
      52,
      '[TAB] BROWSE 24 PLATES',
      PALETTE.heroVermilion,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        state.screen = 'atlas';
      }
    );

    drawButton(
      ctx,
      'btn-start-p1',
      card.x + 688,
      card.y + 496,
      244,
      52,
      'START FROM PLATE 01',
      PALETTE.buffStock,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () {
        sim.loadPlate(1, state.modeId, 'playing');
      }
    );
  }

  function renderAtlasGrid(ctx, x, y, w, h, sim, progressStore, uiButtons) {
    const state = sim.state;
    const cols = 6;
    const rows = 4;
    const gapX = 10;
    const gapY = 10;
    const cellW = Math.floor((w - gapX * (cols - 1)) / cols);
    const cellH = Math.floor((h - gapY * (rows - 1)) / rows);

    for (let i = 0; i < 24; i++) {
      const plate = root.PlatesCatalog.PLATES[i];
      const rec = progressStore.getPlateRecord(plate.id);
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = x + col * (cellW + gapX);
      const cy = y + row * (cellH + gapY);
      const isCurrent = plate.id === state.plateId;
      const btnId = 'atlas-p-' + plate.id;
      const hovered = state.hoveredUiId === btnId;

      ctx.fillStyle = isCurrent ? '#FBECE7' : hovered ? PALETTE.paperHalo : PALETTE.ragPaper;
      ctx.fillRect(cx, cy, cellW, cellH);
      ctx.strokeStyle = isCurrent ? PALETTE.heroVermilion : hovered ? PALETTE.exitVerdigris : PALETTE.keyInk;
      ctx.lineWidth = isCurrent || hovered ? 2.4 : 1.5;
      ctx.strokeRect(cx, cy, cellW, cellH);

      // Header strip inside plate card.
      ctx.fillStyle = isCurrent ? PALETTE.heroVermilion : PALETTE.keyInk;
      ctx.fillRect(cx, cy, cellW, 19);
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.font = '900 10.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('P' + String(plate.id).padStart(2, '0'), cx + 5, cy + 9.5);

      // Seals earned right-aligned inside header.
      ctx.fillStyle = rec ? PALETTE.brassOchre : 'rgba(250, 245, 236, 0.45)';
      ctx.textAlign = 'right';
      const stars = rec ? ('★'.repeat(rec.bestTier) + '☆'.repeat(3 - rec.bestTier)) : '☆☆☆';
      ctx.fillText(stars, cx + cellW - 5, cy + 9.5);

      // Miniature real maze silhouette thumbnail!
      drawMiniaturePlateThumb(ctx, plate.id, cx + 6, cy + 24, cellW - 12, cellH - 46);

      // Plate title & best time / par footer (clean full titles, zero awkward mid-word clipping).
      ctx.fillStyle = PALETTE.keyInk;
      ctx.font = '800 9.2px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(plate.title, cx + 6, cy + cellH - 11);

      ctx.fillStyle = rec ? PALETTE.exitVerdigrisDark : PALETTE.mutedInk;
      ctx.font = '700 9px "Inter", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(rec ? rec.bestTime.toFixed(1) + 's' : plate.parSeconds + 's', cx + cellW - 5, cy + cellH - 11);

      uiButtons.push({
        id: btnId,
        x: cx,
        y: cy,
        w: cellW,
        h: cellH,
        onClick: (function (pid) {
          return function () {
            sim.loadPlate(pid, state.modeId, 'playing');
          };
        })(plate.id)
      });
    }
  }

  function renderAtlasModal(ctx, sim, progressStore, textures, uiButtons) {
    const state = sim.state;
    const totals = progressStore.getTotals();

    ctx.fillStyle = 'rgba(26, 23, 21, 0.58)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 84, y: 42, w: 1112, h: 636 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(card.x, card.y, card.w, 56);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 22px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('24-PLATE PRINT ATLAS · 4 EDITIONS', card.x + 22, card.y + 28);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.font = '800 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      totals.platesCleared + '/24 PLATES CLEARED · ' + totals.sealsEarned + '/72 SEALS · CLICK ANY PLATE TO PLAY',
      card.x + card.w - 132,
      card.y + 28
    );

    drawButton(
      ctx,
      'atlas-close',
      card.x + card.w - 114,
      card.y + 10,
      98,
      36,
      'RESUME',
      PALETTE.heroVermilion,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        state.screen = 'playing';
      }
    );

    // Row edition labels on left + 6x4 clickable plate thumbnails.
    const editions = root.PlatesCatalog.EDITIONS;
    for (let r = 0; r < 4; r++) {
      const ry = card.y + 74 + r * 124;
      ctx.fillStyle = PALETTE.keyInk;
      ctx.font = '900 11px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('ED. ' + editions[r].numeral, card.x + 18, ry + 26);
      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '700 10px "Inter", Arial, sans-serif';
      ctx.fillText(editions[r].name.split(' ')[0], card.x + 18, ry + 42);
      ctx.fillText(root.PlatesCatalog.INK_CONDITIONS[editions[r].inkId].shortName, card.x + 18, ry + 56);
    }

    renderAtlasGrid(ctx, card.x + 92, card.y + 74, card.w - 114, 488, sim, progressStore, uiButtons);

    // Mode toggle strip at bottom of Atlas.
    const modes = root.PlatesCatalog.PLAY_MODES;
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MODE:', card.x + 22, card.y + 598);

    for (let i = 0; i < modes.length; i++) {
      const m = modes[i];
      const active = state.modeId === m.id;
      drawButton(
        ctx,
        'atlas-mode-' + m.id,
        card.x + 86 + i * 218,
        card.y + 579,
        204,
        38,
        (active ? '● ' : '○ ') + m.shortName,
        active ? PALETTE.exitVerdigris : PALETTE.buffStock,
        active ? PALETTE.paperHalo : PALETTE.keyInk,
        state,
        uiButtons,
        (function (mid) {
          return function () {
            state.modeId = mid;
          };
        })(m.id)
      );
    }
  }

  function renderFinishResultOverlay(ctx, sim, progressStore, textures, uiButtons) {
    const state = sim.state;
    const res = state.lastResult;
    if (!res) return;
    const totals = progressStore.getTotals();

    ctx.fillStyle = 'rgba(26, 23, 21, 0.56)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 46, y: 40, w: 1188, h: 640 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    // Celebratory Emerald Header Band ("a finish that lands").
    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.fillRect(card.x, card.y, card.w, 68);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(card.x, card.y, card.w, 68);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 28px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('FINAL PROOF APPROVED · ' + res.plateTitle, card.x + 24, card.y + 34);

    // Big Brass Medal Stamp pill on top-right of header.
    ctx.fillStyle = PALETTE.brassOchre;
    ctx.fillRect(card.x + card.w - 280, card.y + 12, 258, 44);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(card.x + card.w - 280, card.y + 12, 258, 44);
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 17px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(res.seal.short + ' ' + res.seal.name, card.x + card.w - 151, card.y + 34);

    // LEFT COLUMN: Run Proof Ledger & Route Map Summary (x: card.x + 22 .. + 390, w = 368).
    const lx = card.x + 22;
    const ly = card.y + 86;
    const lw = 364;

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(lx, ly, lw, 456);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, 456);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(lx, ly, lw, 30);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('RUN PROOF LEDGER · ' + res.modeName.toUpperCase(), lx + 12, ly + 15);

    const deltaSign = res.splitDelta <= 0 ? '-' : '+';
    const deltaStr = deltaSign + Math.abs(res.splitDelta).toFixed(1) + 's vs PAR';
    const rows = [
      { label: 'FINAL TIME', value: root.LetterpressHud.formatClock(res.elapsedSeconds), sub: deltaStr, color: res.splitDelta <= 0 ? PALETTE.exitVerdigrisDark : PALETTE.misprintCarmine },
      { label: 'FINAL PROOF SCORE', value: res.score.toLocaleString('en-US') + ' PTS', sub: 'MAP 100% INKED', color: PALETTE.keyInk },
      { label: 'STEPS & BEST CHAIN', value: res.stepsCount + ' STEPS', sub: 'MAX CHAIN ×' + res.bestChain, color: PALETTE.heroVermilionDark },
      { label: 'MISPRINTS & TAX', value: res.misprintsCount + ' MISPRINT' + (res.misprintsCount === 1 ? '' : 'S'), sub: '+' + res.penaltySeconds.toFixed(0) + 's PENALTY', color: res.misprintsCount === 0 ? PALETTE.exitVerdigrisDark : PALETTE.misprintCarmine },
      { label: 'ROUTE TOOLS USED', value: res.slitsUsed + (res.slitsUsed === 1 ? ' SLIT · ' : ' SLITS · ') + res.bridgesUsed + (res.bridgesUsed === 1 ? ' BRIDGE' : ' BRIDGES'), sub: 'SHORTCUTS CARVED', color: PALETTE.keyInk },
      { label: 'CAMPAIGN STANDING', value: totals.platesCleared + '/24 PLATES', sub: totals.sealsEarned + '/72 SEALS EARNED', color: PALETTE.brassOchreDark }
    ];

    for (let i = 0; i < rows.length; i++) {
      const ry = ly + 42 + i * 47;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(223, 209, 188, 0.36)' : 'transparent';
      ctx.fillRect(lx + 8, ry - 4, lw - 16, 42);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '800 10.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(rows[i].label, lx + 14, ry);

      ctx.fillStyle = rows[i].color;
      ctx.font = '900 17px "Inter", Arial, sans-serif';
      ctx.fillText(rows[i].value, lx + 14, ry + 15);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '800 11px "Inter", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(rows[i].sub, lx + lw - 14, ry + 18);
    }

    // Completed 100% mini-route proof preview inside left ledger!
    const thumbX = lx + 20;
    const thumbY = ly + 332;
    const thumbW = lw - 40;
    const thumbH = 112;
    drawMiniaturePlateThumb(ctx, state.plateId, thumbX, thumbY, thumbW, thumbH);
    // Overlay final vermilion route on completed mini-proof!
    if (state.trail.length > 1) {
      const m = state.maze;
      const cw = thumbW / m.cols;
      const ch = thumbH / m.rows;
      ctx.strokeStyle = PALETTE.heroVermilion;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < state.trail.length; i++) {
        const px = thumbX + (state.trail[i].c + 0.5) * cw;
        const py = thumbY + (state.trail[i].r + 0.5) * ch;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // RIGHT COLUMN: Live 24-Plate Progression Atlas (clickable to jump to any plate!).
    const ax = lx + lw + 20;
    const aw = card.x + card.w - ax - 22;
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 14px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('CAMPAIGN PROGRESSION ATLAS — 24 PLATES · 4 EDITIONS · 72 SEALS (CLICK ANY PLATE):', ax, ly + 2);

    renderAtlasGrid(ctx, ax, ly + 26, aw, 430, sim, progressStore, uiButtons);

    // Bottom Action Buttons: Next Plate, Replay, Switch Mode.
    const nextPlateId = state.plateId < 24 ? state.plateId + 1 : 1;
    drawButton(
      ctx,
      'win-next',
      lx,
      card.y + 562,
      364,
      54,
      '[ENTER] NEXT: PLATE ' + String(nextPlateId).padStart(2, '0') + '/24 →',
      PALETTE.exitVerdigris,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        sim.loadPlate(nextPlateId, state.modeId, 'playing');
      }
    );

    drawButton(
      ctx,
      'win-replay',
      ax,
      card.y + 562,
      250,
      54,
      '[R] REPLAY PLATE ' + String(state.plateId).padStart(2, '0'),
      PALETTE.heroVermilion,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        sim.loadPlate(state.plateId, state.modeId, 'playing');
      }
    );

    drawButton(
      ctx,
      'win-atlas-mode',
      ax + 268,
      card.y + 562,
      280,
      54,
      'CYCLE MODE: ' + root.PlatesCatalog.getModeSpec(state.modeId).shortName,
      PALETTE.buffStock,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () {
        const modes = root.PlatesCatalog.PLAY_MODES;
        let idx = 0;
        for (let i = 0; i < modes.length; i++) {
          if (modes[i].id === state.modeId) idx = i;
        }
        state.modeId = modes[(idx + 1) % modes.length].id;
      }
    );
  }

  function renderLoseOverlay(ctx, sim, textures, uiButtons) {
    const state = sim.state;

    ctx.fillStyle = 'rgba(26, 23, 21, 0.58)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 310, y: 170, w: 660, h: 380 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    ctx.fillStyle = PALETTE.misprintCarmine;
    ctx.fillRect(card.x, card.y, card.w, 72);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 30px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SHEET REJECTED · MISPRINT LOSS', card.x + card.w * 0.5, card.y + 36);

    ctx.fillStyle = PALETTE.misprintCarmine;
    ctx.font = '800 17px "Inter", Arial, sans-serif';
    ctx.fillText(state.lossReason || 'PRESS DEADLINE EXPIRED', card.x + card.w * 0.5, card.y + 114);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '700 15px "Inter", Arial, sans-serif';
    ctx.fillText(
      'TIME: ' + root.LetterpressHud.formatClock(state.elapsedSeconds) +
      '  ·  STEPS: ' + state.stepsCount +
      '  ·  MISPRINTS: ' + state.misprintsCount +
      '  ·  MAP: ' + state.mappedPercent + '% INKED',
      card.x + card.w * 0.5,
      card.y + 166
    );

    ctx.fillStyle = PALETTE.mutedInk;
    ctx.font = '700 14px "Inter", Arial, sans-serif';
    ctx.fillText('Tip: Watch »× cul-de-sac ticks and slice "CUT" walls with [Q] Paper-Knife to save time.', card.x + card.w * 0.5, card.y + 216);

    drawButton(
      ctx,
      'lose-retry',
      card.x + 60,
      card.y + 278,
      260,
      56,
      '[R / ENTER] RETRY PLATE',
      PALETTE.heroVermilion,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        sim.loadPlate(state.plateId, state.modeId, 'playing');
      }
    );

    drawButton(
      ctx,
      'lose-atlas',
      card.x + 340,
      card.y + 278,
      260,
      56,
      '[TAB] 24-PLATE ATLAS',
      PALETTE.buffStock,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () {
        state.screen = 'atlas';
      }
    );
  }

  root.OverlaysAndAtlas = {
    renderStartOverlay: renderStartOverlay,
    renderAtlasModal: renderAtlasModal,
    renderFinishResultOverlay: renderFinishResultOverlay,
    renderLoseOverlay: renderLoseOverlay
  };
})(window);
