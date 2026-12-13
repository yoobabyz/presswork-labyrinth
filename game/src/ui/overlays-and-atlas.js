// Renders Start folio, 48-Plate / 4-Generator Campaign Atlas (2 crisp 24-card pages + Daily Seed), Finish Ledger, and Rejected-Sheet screen.
(function (root) {
  'use strict';

  const { PALETTE, FRAME, TILE } = root.PressworkConfig;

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
        } else if (t === TILE.TURNTABLE) {
          ctx.fillStyle = PALETTE.brassOchre;
          ctx.fillRect(x + c * cw, y + r * ch, cw + 0.4, ch + 0.4);
          ctx.fillStyle = PALETTE.keyInk;
        }
      }
    }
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
    ctx.font = (h <= 32 ? '900 11.5px' : '900 14.5px') + ' "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w * 0.5, y + h * 0.5 + 0.5);

    uiButtons.push({ id: id, x: x, y: y, w: w, h: h, onClick: onClick });
  }

  function renderStartOverlay(ctx, sim, progressStore, textures, uiButtons) {
    const state = sim.state;
    const totals = progressStore.getTotals();

    ctx.fillStyle = 'rgba(26, 23, 21, 0.54)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 140, y: 66, w: 1000, h: 588 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(card.x, card.y, card.w, 84);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 34px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('PRESSWORK LABYRINTH', card.x + 26, card.y + 15);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.font = '800 13px "Inter", Arial, sans-serif';
    ctx.fillText('TWO-PLATE LINOCUT MAZE · 48 PLATES · 4 GENERATORS · 4 EDITIONS · 4 TOOLS · 4 MODES · GHOST RUNS · 144 SEALS', card.x + 26, card.y + 56);

    // 4 Play Mode buttons row.
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 12.5px "Inter", Arial, sans-serif';
    ctx.fillText('SELECT PLAY MODE (4 MODES):', card.x + 26, card.y + 98);

    const modes = root.PlatesCatalog.PLAY_MODES;
    for (let i = 0; i < modes.length; i++) {
      const m = modes[i];
      const mx = card.x + 26 + i * 239;
      const my = card.y + 119;
      const mw = 231;
      const mh = 66;
      const active = state.modeId === m.id;

      ctx.fillStyle = active ? PALETTE.heroVermilion : PALETTE.buffStock;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = active ? 2.6 : 1.6;
      ctx.strokeRect(mx, my, mw, mh);

      ctx.fillStyle = active ? PALETTE.paperHalo : PALETTE.keyInk;
      ctx.font = '900 13px "Inter", Arial, sans-serif';
      ctx.fillText((active ? '● ' : '○ ') + m.shortName, mx + 10, my + 10);

      ctx.fillStyle = active ? '#FCEBE6' : PALETTE.mutedInk;
      ctx.font = '600 10.5px "Inter", Arial, sans-serif';
      ctx.fillText(m.description.slice(0, 34), mx + 10, my + 32);
      if (m.description.length > 34) {
        ctx.fillText(m.description.slice(34).trim().slice(0, 34), mx + 10, my + 46);
      }

      uiButtons.push({
        id: 'mode-' + m.id,
        x: mx,
        y: my,
        w: mw,
        h: mh,
        onClick: (function (modeId) {
          return function () {
            if (modeId === 'daily') sim.loadPlate(0, 'daily', 'playing');
            else sim.loadPlate(state.plateId || 7, modeId, 'start');
          };
        })(m.id)
      });
    }

    // 4 Editions × 4 Maze Generators preview cards!
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 12.5px "Inter", Arial, sans-serif';
    ctx.fillText('FOUR EDITIONS · FOUR MAZE GENERATORS (48 PLATES · ' + totals.sealsEarned + '/144 SEALS):', card.x + 26, card.y + 202);

    const editions = root.PlatesCatalog.EDITIONS;
    for (let e = 0; e < editions.length; e++) {
      const ed = editions[e];
      const ink = root.PlatesCatalog.INK_CONDITIONS[ed.inkId];
      const gen = root.PlatesCatalog.MAZE_GENERATORS[ed.generatorId];
      const ex = card.x + 26 + e * 239;
      const ey = card.y + 224;
      const ew = 231;
      const eh = 182;
      const samplePlate = e === 0 ? 7 : ed.startPlate;

      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(ex, ey, ew, eh);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(ex, ey, ew, eh);

      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(ex, ey, ew, 26);
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.font = '900 11.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('ED. ' + ed.numeral + ' · ' + ed.name.toUpperCase(), ex + 8, ey + 13);

      drawMiniaturePlateThumb(ctx, samplePlate, ex + 12, ey + 34, 207, 94);

      ctx.fillStyle = PALETTE.heroVermilionDark;
      ctx.font = '800 11px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Plates ' + String(ed.startPlate).padStart(2, '0') + '–' + String(ed.endPlate).padStart(2, '0') + ' · ' + gen.shortName, ex + 10, ey + 144);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '600 10.5px "Inter", Arial, sans-serif';
      ctx.fillText(ink.summary, ex + 10, ey + 164);

      uiButtons.push({
        id: 'start-ed-' + ed.id,
        x: ex,
        y: ey,
        w: ew,
        h: eh,
        onClick: (function (pid) {
          return function () {
            sim.loadPlate(pid, state.modeId === 'daily' ? 'campaign' : state.modeId, 'playing');
          };
        })(samplePlate)
      });
    }

    ctx.fillStyle = PALETTE.buffStock;
    ctx.fillRect(card.x + 26, card.y + 422, card.w - 52, 60);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(card.x + 26, card.y + 422, card.w - 52, 60);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 13.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('RULE: Chain clean turns to ×5 pace & beat your Par Ghost. Dead ends & Ink-Brayers slam MISPRINT (+8–14s tax).', card.x + 40, card.y + 441);
    ctx.fillStyle = PALETTE.exitVerdigrisDark;
    ctx.fillText('4 ROUTE TOOLS: [Q/Click] Paper-Knife · [E/R-Click] Lead Bridge · [F/Click] Rotate Quoin Turntable · [SPACE] Recall.', card.x + 40, card.y + 464);

    drawButton(
      ctx,
      'btn-start-play',
      card.x + 26,
      card.y + 502,
      344,
      56,
      '[ENTER] START PLATE ' + String(state.plateId || 7).padStart(2, '0') + '/48',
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
      card.x + 388,
      card.y + 502,
      284,
      56,
      '[TAB] BROWSE 48-PLATE ATLAS',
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
      'btn-start-daily',
      card.x + 690,
      card.y + 502,
      284,
      56,
      'DAILY SEED #2026-12-13',
      PALETTE.brassOchre,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () {
        sim.loadPlate(0, 'daily', 'playing');
      }
    );
  }

  function renderAtlasGrid(ctx, x, y, w, h, sim, progressStore, uiButtons) {
    const state = sim.state;
    const page = state.atlasPage === 1 ? 1 : 0;
    const startIdx = page * 24;
    const cols = 6;
    const rows = 4;
    const gapX = 10;
    const gapY = 10;
    const cellW = Math.floor((w - gapX * (cols - 1)) / cols);
    const cellH = Math.floor((h - gapY * (rows - 1)) / rows);

    for (let slot = 0; slot < 24; slot++) {
      const plate = root.PlatesCatalog.PLATES[startIdx + slot];
      if (!plate) continue;
      const rec = progressStore.getPlateRecord(plate.id);
      const col = slot % cols;
      const row = Math.floor(slot / cols);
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

      ctx.fillStyle = isCurrent ? PALETTE.heroVermilion : PALETTE.keyInk;
      ctx.fillRect(cx, cy, cellW, 19);
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.font = '900 10.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('P' + String(plate.id).padStart(2, '0'), cx + 5, cy + 9.5);

      ctx.fillStyle = rec ? PALETTE.brassOchre : 'rgba(250, 245, 236, 0.45)';
      ctx.textAlign = 'right';
      const stars = rec ? ('★'.repeat(rec.bestTier) + '☆'.repeat(3 - rec.bestTier)) : '☆☆☆';
      ctx.fillText(stars, cx + cellW - 5, cy + 9.5);

      drawMiniaturePlateThumb(ctx, plate.id, cx + 6, cy + 24, cellW - 12, cellH - 46);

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
            sim.loadPlate(pid, state.modeId === 'daily' ? 'campaign' : state.modeId, 'playing');
          };
        })(plate.id)
      });
    }
  }

  function renderAtlasModal(ctx, sim, progressStore, textures, uiButtons) {
    const state = sim.state;
    const totals = progressStore.getTotals();
    const page = state.atlasPage === 1 ? 1 : 0;

    ctx.fillStyle = 'rgba(26, 23, 21, 0.58)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 74, y: 36, w: 1132, h: 648 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(card.x, card.y, card.w, 56);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 22px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('48-PLATE PRINT ATLAS · 4 GENERATORS · 4 EDITIONS', card.x + 22, card.y + 28);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.font = '800 12.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(totals.platesCleared + '/48 CLEARED · ' + totals.sealsEarned + '/144 SEALS', card.x + card.w - 134, card.y + 28);

    drawButton(
      ctx,
      'atlas-close',
      card.x + card.w - 116,
      card.y + 10,
      100,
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

    // Page switcher tabs (Editions I-II P01-P24 vs Editions III-IV P25-P48).
    drawButton(
      ctx,
      'atlas-page-0',
      card.x + 22,
      card.y + 66,
      360,
      32,
      'PAGE 1/2: ED. I–II (P01–P24 · BACKTRACKER & GALLEY)',
      page === 0 ? PALETTE.exitVerdigris : PALETTE.buffStock,
      page === 0 ? PALETTE.paperHalo : PALETTE.keyInk,
      state,
      uiButtons,
      function () { state.atlasPage = 0; }
    );
    drawButton(
      ctx,
      'atlas-page-1',
      card.x + 394,
      card.y + 66,
      360,
      32,
      'PAGE 2/2: ED. III–IV (P25–P48 · PRIM & SPIRAL)',
      page === 1 ? PALETTE.exitVerdigris : PALETTE.buffStock,
      page === 1 ? PALETTE.paperHalo : PALETTE.keyInk,
      state,
      uiButtons,
      function () { state.atlasPage = 1; }
    );
    drawButton(
      ctx,
      'atlas-daily',
      card.x + 768,
      card.y + 66,
      342,
      32,
      'PLAY DAILY SEED #2026-12-13',
      PALETTE.brassOchre,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () { sim.loadPlate(0, 'daily', 'playing'); }
    );

    renderAtlasGrid(ctx, card.x + 22, card.y + 108, card.w - 44, 466, sim, progressStore, uiButtons);

    const modes = root.PlatesCatalog.PLAY_MODES;
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 12.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MODE:', card.x + 22, card.y + 610);

    for (let i = 0; i < modes.length; i++) {
      const m = modes[i];
      const active = state.modeId === m.id;
      drawButton(
        ctx,
        'atlas-mode-' + m.id,
        card.x + 84 + i * 224,
        card.y + 591,
        212,
        38,
        (active ? '● ' : '○ ') + m.shortName,
        active ? PALETTE.exitVerdigris : PALETTE.buffStock,
        active ? PALETTE.paperHalo : PALETTE.keyInk,
        state,
        uiButtons,
        (function (mid) {
          return function () {
            if (mid === 'daily') sim.loadPlate(0, 'daily', 'playing');
            else state.modeId = mid;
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
    const page = state.atlasPage === 1 ? 1 : 0;

    ctx.fillStyle = 'rgba(26, 23, 21, 0.56)';
    ctx.fillRect(0, 0, FRAME.width, FRAME.height);

    const card = { x: 44, y: 38, w: 1192, h: 644 };
    root.LetterpressHud.drawLetterpressCard(ctx, card, textures);

    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.fillRect(card.x, card.y, card.w, 66);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(card.x, card.y, card.w, 66);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 27px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('FINAL PROOF APPROVED · ' + res.plateTitle, card.x + 22, card.y + 33);

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.fillRect(card.x + card.w - 280, card.y + 11, 258, 44);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(card.x + card.w - 280, card.y + 11, 258, 44);
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 17px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(res.seal.short + ' ' + res.seal.name, card.x + card.w - 151, card.y + 33);

    // LEFT COLUMN: Run Proof Ledger & Route Trace.
    const lx = card.x + 20;
    const ly = card.y + 84;
    const lw = 368;

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(lx, ly, lw, 464);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, ly, lw, 464);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(lx, ly, lw, 30);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 12.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('RUN LEDGER · ' + res.generatorName + ' · ' + res.modeName.toUpperCase(), lx + 11, ly + 15);

    const deltaSign = res.splitDelta <= 0 ? '-' : '+';
    const deltaStr = deltaSign + Math.abs(res.splitDelta).toFixed(1) + 's vs PAR';
    const ghostStr = res.ghostDelta <= 0
      ? 'BEAT GHOST -' + Math.abs(res.ghostDelta).toFixed(1) + 's'
      : 'GHOST +' + res.ghostDelta.toFixed(1) + 's';
    const toolsText =
      res.slitsUsed + (res.slitsUsed === 1 ? ' SLIT · ' : ' SLITS · ') +
      res.bridgesUsed + (res.bridgesUsed === 1 ? ' BRIDGE · ' : ' BRIDGES · ') +
      res.quoinsUsed + ' QUOIN';

    const rows = [
      { label: 'FINAL TIME & GHOST SPLIT', value: root.LetterpressHud.formatClock(res.elapsedSeconds), sub: ghostStr, color: res.ghostDelta <= 0 ? PALETTE.exitVerdigrisDark : PALETTE.ghostSlate },
      { label: 'FINAL PROOF SCORE', value: res.score.toLocaleString('en-US') + ' PTS', sub: deltaStr + ' · 100% MAP', color: PALETTE.keyInk },
      { label: 'STEPS & BEST CHAIN', value: res.stepsCount + ' STEPS', sub: 'MAX CHAIN ×' + res.bestChain, color: PALETTE.heroVermilionDark },
      { label: 'MISPRINTS & TAX', value: res.misprintsCount + ' MISPRINT' + (res.misprintsCount === 1 ? '' : 'S'), sub: '+' + res.penaltySeconds.toFixed(0) + 's PENALTY', color: res.misprintsCount === 0 ? PALETTE.exitVerdigrisDark : PALETTE.misprintCarmine },
      { label: 'ROUTE TOOLS DEPLOYED', value: toolsText, sub: '4 TOOLS ACTIVE', color: PALETTE.keyInk },
      { label: 'CAMPAIGN STANDING', value: totals.platesCleared + '/48 PLATES', sub: totals.sealsEarned + '/144 SEALS EARNED', color: PALETTE.brassOchreDark }
    ];

    for (let i = 0; i < rows.length; i++) {
      const ry = ly + 40 + i * 48;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(223, 209, 188, 0.36)' : 'transparent';
      ctx.fillRect(lx + 8, ry - 4, lw - 16, 43);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '800 10px "Inter", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(rows[i].label, lx + 13, ry);

      ctx.fillStyle = rows[i].color;
      ctx.font = '900 16px "Inter", Arial, sans-serif';
      ctx.fillText(rows[i].value, lx + 13, ry + 15);

      ctx.fillStyle = PALETTE.mutedInk;
      ctx.font = '800 10.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(rows[i].sub, lx + lw - 13, ry + 18);
    }

    const thumbX = lx + 18;
    const thumbY = ly + 336;
    const thumbW = lw - 36;
    const thumbH = 116;
    drawMiniaturePlateThumb(ctx, state.plateId, thumbX, thumbY, thumbW, thumbH);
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

    // RIGHT COLUMN: 48-Plate Progression Atlas (2 pages of 24 crisp cards!).
    const ax = lx + lw + 18;
    const aw = card.x + card.w - ax - 20;

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 13px "Inter", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('48-PLATE CAMPAIGN ATLAS · 4 GENERATORS · 144 SEALS', ax, ly + 12);

    // Compact page toggle pills right-aligned in the Atlas header row!
    drawButton(
      ctx,
      'win-page-0',
      ax + aw - 270,
      ly - 1,
      130,
      26,
      'P01–P24 (ED I–II)',
      page === 0 ? PALETTE.keyInk : PALETTE.buffStock,
      page === 0 ? PALETTE.paperHalo : PALETTE.keyInk,
      state,
      uiButtons,
      function () { state.atlasPage = 0; }
    );
    drawButton(
      ctx,
      'win-page-1',
      ax + aw - 132,
      ly - 1,
      132,
      26,
      'P25–P48 (ED III–IV)',
      page === 1 ? PALETTE.keyInk : PALETTE.buffStock,
      page === 1 ? PALETTE.paperHalo : PALETTE.keyInk,
      state,
      uiButtons,
      function () { state.atlasPage = 1; }
    );

    renderAtlasGrid(ctx, ax, ly + 32, aw, 432, sim, progressStore, uiButtons);

    // Bottom Action Buttons.
    const nextPlateId = state.plateId > 0 && state.plateId < 48 ? state.plateId + 1 : 1;
    drawButton(
      ctx,
      'win-next',
      lx,
      card.y + 566,
      368,
      54,
      '[ENTER] NEXT: PLATE ' + String(nextPlateId).padStart(2, '0') + '/48 →',
      PALETTE.exitVerdigris,
      PALETTE.paperHalo,
      state,
      uiButtons,
      function () {
        sim.loadPlate(nextPlateId, state.modeId === 'daily' ? 'campaign' : state.modeId, 'playing');
      }
    );

    drawButton(
      ctx,
      'win-replay',
      ax,
      card.y + 566,
      238,
      54,
      '[R] REPLAY PLATE ' + String(state.plateId || 7).padStart(2, '0'),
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
      'win-daily',
      ax + 252,
      card.y + 566,
      258,
      54,
      'DAILY SEED #2026-12-13',
      PALETTE.brassOchre,
      PALETTE.keyInk,
      state,
      uiButtons,
      function () {
        sim.loadPlate(0, 'daily', 'playing');
      }
    );

    drawButton(
      ctx,
      'win-atlas-mode',
      ax + 524,
      card.y + 566,
      242,
      54,
      'MODE: ' + root.PlatesCatalog.getModeSpec(state.modeId).shortName,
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
    ctx.fillText('Tip: Use [Q] Paper-Knife to bypass Brayers & [F] Quoin Key to rotate brass turntables.', card.x + card.w * 0.5, card.y + 216);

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
      '[TAB] 48-PLATE ATLAS',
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
