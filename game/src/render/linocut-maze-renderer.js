// Renders the wooden printer's chase, rag corridors, 3/4 carved linocut walls, curled slit flaps, dead-end ticks, proof seals, and Exit Gate.
(function (root) {
  'use strict';

  const { PALETTE, FRAME, TILE } = root.PressworkConfig;
  const { cellHash } = root.SeededRandom;

  function tileRect(c, r) {
    const m = FRAME.mazeOrigin;
    return {
      x: m.x + c * m.tileW,
      y: m.y + r * m.tileH,
      w: m.tileW,
      h: m.tileH,
      cx: m.x + c * m.tileW + m.tileW * 0.5,
      cy: m.y + r * m.tileH + m.tileH * 0.5
    };
  }

  function renderChaseFrame(ctx, textures) {
    const ch = FRAME.chase;
    const m = FRAME.mazeOrigin;
    const gridW = m.cols * m.tileW;

    const halfPat = ctx.createPattern(textures.halftoneCanvas, 'repeat');
    ctx.fillStyle = halfPat;
    ctx.fillRect(ch.x + 5, ch.y + 5, ch.w, ch.h);

    ctx.fillStyle = '#25201D';
    ctx.fillRect(ch.x, ch.y, ch.w, ch.h);
    ctx.strokeStyle = PALETTE.keyInkDeep;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(ch.x + 1, ch.y + 1, ch.w - 2, ch.h - 2);

    ctx.strokeStyle = 'rgba(234, 224, 208, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 10; i++) {
      const yLine = ch.y + 4 + i * 1.6;
      if (yLine < m.y - 3) {
        ctx.beginPath();
        ctx.moveTo(ch.x + 12, yLine);
        ctx.lineTo(ch.x + ch.w - 40, yLine);
        ctx.stroke();
      }
    }

    ctx.fillStyle = PALETTE.gougeCream;
    ctx.font = '700 11px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let c = 0; c < m.cols; c++) {
      ctx.fillText(String.fromCharCode(65 + c), m.x + c * m.tileW + m.tileW * 0.5, ch.y + 11);
    }
    for (let r = 0; r < m.rows; r++) {
      ctx.fillText((r + 1) < 10 ? '0' + (r + 1) : String(r + 1), ch.x + 14, m.y + r * m.tileH + m.tileH * 0.5);
    }

    // Brass locking quoins on right chase rail.
    const quoinX = m.x + gridW + 7;
    const quoinYs = [m.y + 56, m.y + 244, m.y + 432];
    for (let i = 0; i < quoinYs.length; i++) {
      const qy = quoinYs[i];
      ctx.fillStyle = PALETTE.brassOchreDark;
      ctx.fillRect(quoinX, qy, 19, 48);
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.fillRect(quoinX + 2, qy + 2, 15, 21);
      ctx.fillRect(quoinX + 2, qy + 25, 15, 21);
      ctx.strokeStyle = PALETTE.keyInkDeep;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(quoinX, qy, 19, 48);
      ctx.fillStyle = PALETTE.keyInk;
      ctx.beginPath();
      ctx.arc(quoinX + 9.5, qy + 24, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderCorridorPaperFloor(ctx, maze, textures) {
    const m = FRAME.mazeOrigin;
    const gridW = m.cols * m.tileW;
    const gridH = m.rows * m.tileH;

    const paperPat = ctx.createPattern(textures.paperCanvas, 'repeat');
    ctx.fillStyle = paperPat;
    ctx.fillRect(m.x, m.y, gridW, gridH);

    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        if (maze.grid[r][c] === TILE.WALL) continue;
        const tr = tileRect(c, r);
        const h = cellHash(c, r, 17);
        if (h > 0.58) {
          ctx.fillStyle = 'rgba(205, 185, 156, 0.14)';
          ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
        } else if (h < 0.25) {
          ctx.fillStyle = 'rgba(255, 251, 244, 0.22)';
          ctx.fillRect(tr.x, tr.y, tr.w, tr.h);
        }
        ctx.strokeStyle = 'rgba(130, 110, 86, 0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tr.x + 0.5, tr.y + 0.5, tr.w - 1, tr.h - 1);
      }
    }
  }

  function renderWallHalftoneShadows(ctx, maze, textures) {
    const halfPat = ctx.createPattern(textures.halftoneCanvas, 'repeat');
    ctx.fillStyle = halfPat;

    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const t = maze.grid[r][c];
        if (t !== TILE.WALL && t !== TILE.SCORED_WALL) continue;
        const tr = tileRect(c, r);
        if (c + 1 < maze.cols && maze.grid[r][c + 1] !== TILE.WALL) {
          ctx.fillRect(tr.x + tr.w, tr.y + 5, 6, tr.h - 2);
        }
        if (r + 1 < maze.rows && maze.grid[r + 1][c] !== TILE.WALL) {
          ctx.fillRect(tr.x + 5, tr.y + tr.h, tr.w - 1, 6);
        }
        if (c + 1 < maze.cols && r + 1 < maze.rows && maze.grid[r + 1][c + 1] !== TILE.WALL) {
          ctx.fillRect(tr.x + tr.w, tr.y + tr.h, 6, 6);
        }
      }
    }
  }

  function renderDeadEndWarningTicks(ctx, maze, warnings, state) {
    const misprintSet = {};
    for (let z = 0; z < state.misprintZones.length; z++) {
      const cells = state.misprintZones[z].cells;
      for (let i = 0; i < cells.length; i++) {
        misprintSet[cells[i].c + ',' + cells[i].r] = true;
      }
    }

    const cacheSet = {};
    for (let i = 0; i < maze.bonusFoilCaches.length; i++) {
      const bc = maze.bonusFoilCaches[i];
      if (!bc.collected) cacheSet[bc.c + ',' + bc.r] = true;
    }

    const keys = Object.keys(warnings);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (misprintSet[k] || cacheSet[k]) continue;
      const w = warnings[k];
      if (!w.showTick) continue;

      const tr = tileRect(w.c, w.r);
      ctx.save();
      ctx.translate(tr.cx, tr.cy);
      ctx.rotate(Math.atan2(w.intoDr, w.intoDc));

      if (w.isTip) {
        ctx.fillStyle = 'rgba(143, 36, 27, 0.11)';
        ctx.fillRect(-13, -12, 26, 24);
        ctx.strokeStyle = PALETTE.misprintCarmine;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(8, -9);
        ctx.lineTo(8, 9);
        ctx.moveTo(-5, -4.5);
        ctx.lineTo(3, 4.5);
        ctx.moveTo(3, -4.5);
        ctx.lineTo(-5, 4.5);
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(143, 36, 27, 0.62)';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let step = -4; step <= 4; step += 7) {
          ctx.beginPath();
          ctx.moveTo(step - 3, -5);
          ctx.lineTo(step + 2, 0);
          ctx.lineTo(step - 3, 5);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(26, 23, 21, 0.34)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(-11, -10);
        ctx.lineTo(11, -7.5);
        ctx.moveTo(-11, 10);
        ctx.lineTo(11, 7.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderTroughsAndBridges(ctx, maze) {
    for (let r = 0; r < maze.rows; r++) {
      for (let c = 0; c < maze.cols; c++) {
        const t = maze.grid[r][c];
        if (t !== TILE.INK_TROUGH && t !== TILE.LEAD_BRIDGE) continue;
        const tr = tileRect(c, r);

        ctx.fillStyle = PALETTE.keyInkDeep;
        ctx.fillRect(tr.x + 1, tr.y + 3, tr.w - 2, tr.h - 6);
        ctx.strokeStyle = PALETTE.woodBevel;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tr.x + 1.5, tr.y + 3.5, tr.w - 3, tr.h - 7);

        ctx.strokeStyle = PALETTE.gougeCream;
        ctx.lineWidth = 1.4;
        for (let wy = -7; wy <= 7; wy += 7) {
          ctx.beginPath();
          for (let wx = -13; wx <= 13; wx += 4) {
            const py = tr.cy + wy + Math.sin(wx * 0.45 + wy) * 1.8;
            if (wx === -13) ctx.moveTo(tr.cx + wx, py);
            else ctx.lineTo(tr.cx + wx, py);
          }
          ctx.stroke();
        }

        if (t === TILE.LEAD_BRIDGE) {
          const horizSpan =
            c > 0 && c < maze.cols - 1 &&
            maze.grid[r][c - 1] !== TILE.WALL &&
            maze.grid[r][c + 1] !== TILE.WALL &&
            (maze.grid[r - 1][c] === TILE.WALL || maze.grid[r + 1][c] === TILE.WALL);

          ctx.save();
          if (horizSpan) {
            const bx = tr.x - 2;
            const by = tr.y + 6;
            const bw = tr.w + 4;
            const bh = tr.h - 12;
            ctx.fillStyle = 'rgba(12, 10, 9, 0.35)';
            ctx.fillRect(bx + 3, by + 3, bw, bh);
            ctx.fillStyle = '#C9C2B6';
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = '#E6DFD3';
            ctx.fillRect(bx + 2, by + 2, bw - 4, 5);
            ctx.strokeStyle = PALETTE.keyInk;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, bw, bh);
            ctx.strokeStyle = '#5D564E';
            ctx.lineWidth = 1.4;
            for (let gx = bx + 7; gx <= bx + bw - 7; gx += 6) {
              ctx.beginPath();
              ctx.moveTo(gx, by + 4);
              ctx.lineTo(gx, by + bh - 4);
              ctx.stroke();
            }
          } else {
            const bx = tr.x + 5;
            const by = tr.y - 2;
            const bw = tr.w - 10;
            const bh = tr.h + 4;
            ctx.fillStyle = 'rgba(12, 10, 9, 0.35)';
            ctx.fillRect(bx + 3, by + 3, bw, bh);
            ctx.fillStyle = '#C9C2B6';
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = '#E6DFD3';
            ctx.fillRect(bx + 2, by + 2, 5, bh - 4);
            ctx.strokeStyle = PALETTE.keyInk;
            ctx.lineWidth = 2;
            ctx.strokeRect(bx, by, bw, bh);
            ctx.strokeStyle = '#5D564E';
            ctx.lineWidth = 1.4;
            for (let gy = by + 7; gy <= by + bh - 7; gy += 6) {
              ctx.beginPath();
              ctx.moveTo(bx + 4, gy);
              ctx.lineTo(bx + bw - 4, gy);
              ctx.stroke();
            }
          }
          ctx.restore();
        }
      }
    }
  }

  function renderCarvedWalls(ctx, maze, state) {
    const grid = maze.grid;
    const rows = maze.rows;
    const cols = maze.cols;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = grid[r][c];
        if (t === TILE.WALL) {
          renderSolidLinocutBlock(ctx, grid, c, r, cols, rows);
        } else if (t === TILE.SCORED_WALL) {
          renderScoredPaperWall(ctx, c, r);
        } else if (t === TILE.SLIT_OPEN) {
          const meta = state.slitMeta[c + ',' + r];
          renderSlicedPaperFlaps(ctx, c, r, meta ? meta.orientation : 'vertical-cut');
        }
      }
    }
  }

  function renderSolidLinocutBlock(ctx, grid, c, r, cols, rows) {
    const tr = tileRect(c, r);
    const southIsWall = (r + 1 < rows) && (grid[r + 1][c] === TILE.WALL);
    const northIsWall = (r - 1 >= 0) && (grid[r - 1][c] === TILE.WALL);
    const eastIsWall = (c + 1 < cols) && (grid[r][c + 1] === TILE.WALL);
    const westIsWall = (c - 1 >= 0) && (grid[r][c - 1] === TILE.WALL);

    const faceH = southIsWall ? 0 : 9;
    const capH = tr.h - faceH;

    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(tr.x, tr.y, tr.w, capH);

    // Tapered V-gouge woodcut strokes spanning cleanly across contiguous walls.
    const horizontalRun = (eastIsWall || westIsWall) && !(northIsWall && southIsWall && !eastIsWall && !westIsWall);
    const seedA = cellHash(c, r, 3);
    const seedB = cellHash(c, r, 11);

    ctx.fillStyle = PALETTE.gougeCream;
    if (horizontalRun) {
      for (let s = 0; s < 3; s++) {
        if (cellHash(c, r, 41 + s) < 0.22) continue;
        const yy = tr.y + 5 + s * Math.floor((capH - 9) / 2) + (seedA - 0.5) * 2.2;
        if (yy > tr.y + capH - 4) continue;
        const x0 = tr.x + (westIsWall ? -2 : 4) + ((s * 7 + Math.floor(seedB * 8)) % 9);
        const len = 14 + Math.floor(cellHash(c, r, 21 + s) * 18);
        const x1 = Math.min(tr.x + tr.w + (eastIsWall ? 3 : -3), x0 + len);
        const xm = (x0 + x1) * 0.5;
        const halfThick = s === 1 ? 1.05 : 0.75;
        ctx.globalAlpha = 0.46 + (s % 2) * 0.18;
        ctx.beginPath();
        ctx.moveTo(x0, yy);
        ctx.quadraticCurveTo(xm, yy - halfThick + (seedB - 0.5) * 1.3, x1, yy);
        ctx.quadraticCurveTo(xm, yy + halfThick + (seedB - 0.5) * 1.3, x0, yy);
        ctx.fill();
      }
    } else {
      for (let s = 0; s < 3; s++) {
        if (cellHash(c, r, 53 + s) < 0.22) continue;
        const xx = tr.x + 7 + s * 11 + (seedA - 0.5) * 2.2;
        if (xx > tr.x + tr.w - 5) continue;
        const y0 = tr.y + (northIsWall ? -2 : 4) + ((s * 5 + Math.floor(seedB * 7)) % 7);
        const len = 12 + Math.floor(cellHash(c, r, 33 + s) * Math.max(8, capH - 8));
        const y1 = Math.min(tr.y + capH - 2.5, y0 + len);
        const ym = (y0 + y1) * 0.5;
        const halfThick = s === 1 ? 1.05 : 0.75;
        ctx.globalAlpha = 0.46 + (s % 2) * 0.18;
        ctx.beginPath();
        ctx.moveTo(xx, y0);
        ctx.quadraticCurveTo(xx - halfThick + (seedB - 0.5) * 1.3, ym, xx, y1);
        ctx.quadraticCurveTo(xx + halfThick + (seedB - 0.5) * 1.3, ym, xx, y0);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(234, 224, 208, 0.24)';
    if (!northIsWall) ctx.fillRect(tr.x + 2, tr.y + 2.2, tr.w - 4, 1);
    if (!westIsWall) ctx.fillRect(tr.x + 2.2, tr.y + 2, 1, capH - 4);
    if (!eastIsWall) ctx.fillRect(tr.x + tr.w - 3.2, tr.y + 2, 1, capH - 4);

    if (!southIsWall) {
      const fy = tr.y + capH;
      ctx.fillStyle = PALETTE.woodUmber;
      ctx.fillRect(tr.x, fy, tr.w, faceH);
      ctx.fillStyle = PALETTE.woodBevel;
      ctx.fillRect(tr.x, fy - 1, tr.w, 1.6);
      ctx.fillStyle = PALETTE.keyInkDeep;
      for (let rx = tr.x + 3; rx < tr.x + tr.w - 2; rx += 5) {
        ctx.fillRect(rx, fy + 1.5, 2, faceH - 2.5);
      }
      ctx.fillRect(tr.x, tr.y + tr.h - 1.5, tr.w, 1.5);
    }

    ctx.fillStyle = PALETTE.keyInkDeep;
    if (!northIsWall) ctx.fillRect(tr.x, tr.y, tr.w, 1.8);
    if (!westIsWall) ctx.fillRect(tr.x, tr.y, 1.8, tr.h);
    if (!eastIsWall) ctx.fillRect(tr.x + tr.w - 1.8, tr.y, 1.8, tr.h);
  }

  function renderScoredPaperWall(ctx, c, r) {
    const tr = tileRect(c, r);
    ctx.fillStyle = PALETTE.buffStockDark;
    ctx.fillRect(tr.x + 2, tr.y + tr.h - 8, tr.w - 4, 7);

    ctx.fillStyle = PALETTE.buffStock;
    ctx.fillRect(tr.x + 2, tr.y + 2, tr.w - 4, tr.h - 9);

    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(tr.x + 2, tr.y + 2, tr.w - 4, tr.h - 3);

    ctx.save();
    ctx.strokeStyle = PALETTE.heroVermilionDark;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(tr.x + 5, tr.y + 15);
    ctx.lineTo(tr.x + tr.w - 5, tr.y + 15);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 9px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CUT', tr.cx, tr.y + 9);
  }

  function renderSlicedPaperFlaps(ctx, c, r, orientation) {
    const tr = tileRect(c, r);
    ctx.save();
    ctx.translate(tr.cx, tr.cy);
    if (orientation === 'horizontal-cut') {
      ctx.rotate(Math.PI / 2);
    }

    const hw = tr.w * 0.5;
    const hh = tr.h * 0.5;

    ctx.fillStyle = PALETTE.buffStockDark;
    ctx.fillRect(-hw + 3, -hh, tr.w - 6, 6);
    ctx.fillRect(-hw + 3, hh - 6, tr.w - 6, 6);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-hw + 3, -hh + 0.5, tr.w - 6, 5.5);
    ctx.strokeRect(-hw + 3, hh - 6, tr.w - 6, 5.5);

    // Top curled rag-paper flap:
    ctx.fillStyle = 'rgba(26, 23, 21, 0.24)';
    ctx.beginPath();
    ctx.moveTo(-hw + 6, -hh + 6);
    ctx.lineTo(hw + 3, -hh - 3);
    ctx.lineTo(hw - 3, -hh + 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw + 5, -hh + 6);
    ctx.quadraticCurveTo(4, -hh - 5, hw + 2, -hh - 3);
    ctx.lineTo(hw - 4, -hh + 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bottom curled rag-paper flap:
    ctx.fillStyle = 'rgba(26, 23, 21, 0.24)';
    ctx.beginPath();
    ctx.moveTo(-hw + 6, hh - 6);
    ctx.lineTo(hw + 3, hh + 3);
    ctx.lineTo(hw - 3, hh - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.buffStock;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-hw + 5, hh - 6);
    ctx.quadraticCurveTo(4, hh + 5, hw + 2, hh + 3);
    ctx.lineTo(hw - 4, hh - 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Upright 'Q·SLIT' micro-tag above sliced breach.
    const tagW = 48;
    const tagH = 14;
    const tx = tr.cx - tagW * 0.5;
    const ty = tr.y - 15;
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(tx, ty, tagW, tagH);
    ctx.strokeStyle = PALETTE.heroVermilion;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(tx, ty, tagW, tagH);
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '900 9.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Q·SLIT', tr.cx, ty + tagH * 0.5 + 0.5);
  }

  function renderQuoinTurntables(ctx, maze) {
    if (!maze.turntables || maze.turntables.length === 0) return;
    for (let i = 0; i < maze.turntables.length; i++) {
      const tt = maze.turntables[i];
      const tr = tileRect(tt.c, tt.r);
      ctx.save();
      ctx.translate(tr.cx, tr.cy);

      // Recessed dark socket ring on paper floor.
      ctx.fillStyle = 'rgba(26, 23, 21, 0.24)';
      ctx.beginPath();
      ctx.arc(2, 2, 16.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(tt.angleRad || 0);

      // Outer notched Brass Quoin Gear wheel.
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let g = 0; g < 16; g++) {
        const ang = (g / 16) * Math.PI * 2;
        const rad = g % 2 === 0 ? 16.2 : 13.8;
        const gx = Math.cos(ang) * rad;
        const gy = Math.sin(ang) * rad;
        if (g === 0) ctx.moveTo(gx, gy);
        else ctx.lineTo(gx, gy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Open passage slot (vertical in local space; rotates 90 deg when horizontal).
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(-5.5, -14.5, 11, 29);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-5.5, -14.5, 11, 29);

      // Dark woodblock quadrant baffles on the two blocked sides.
      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(-12.5, -7.5, 6.5, 15);
      ctx.fillRect(6, -7.5, 6.5, 15);

      // Crisp double-arrow direction glyph inside open passage.
      ctx.strokeStyle = PALETTE.brassOchreDark;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.moveTo(-3, -7);
      ctx.lineTo(0, -10.5);
      ctx.lineTo(3, -7);
      ctx.moveTo(-3, 7);
      ctx.lineTo(0, 10.5);
      ctx.lineTo(3, 7);
      ctx.stroke();

      ctx.restore();

      // Crisp upright '[F]' key badge tucked cleanly on top-right corner of the turntable.
      ctx.fillStyle = PALETTE.keyInk;
      ctx.fillRect(tr.x + tr.w - 13, tr.y - 4, 14, 13);
      ctx.strokeStyle = PALETTE.paperHalo;
      ctx.lineWidth = 1;
      ctx.strokeRect(tr.x + tr.w - 13, tr.y - 4, 14, 13);
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.font = '900 9px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('F', tr.x + tr.w - 6, tr.y + 3);
    }
  }

  function renderBrayerRollers(ctx, maze) {
    if (!maze.brayers || maze.brayers.length === 0) return;
    for (let i = 0; i < maze.brayers.length; i++) {
      const b = maze.brayers[i];
      const p0 = tileRect(b.c0, b.r0);
      const p1 = tileRect(b.c1, b.r1);
      const cur = tileRect(b.x, b.y);

      // Recessed brass guide-rails & wet-ink roller sheen along the patrol gallery.
      ctx.save();
      ctx.fillStyle = 'rgba(26, 23, 21, 0.08)';
      ctx.fillRect(p0.x + 4, p0.cy - 10, (p1.x + p1.w) - p0.x - 8, 20);

      ctx.strokeStyle = PALETTE.brassOchreDark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(p0.x + 5, p0.cy - 11);
      ctx.lineTo(p1.x + p1.w - 5, p1.cy - 11);
      ctx.moveTo(p0.x + 5, p0.cy + 11);
      ctx.lineTo(p1.x + p1.w - 5, p1.cy + 11);
      ctx.stroke();

      // Brass rail bumper stops at both ends.
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.4;
      ctx.fillRect(p0.x + 2, p0.cy - 13, 5, 26);
      ctx.strokeRect(p0.x + 2, p0.cy - 13, 5, 26);
      ctx.fillRect(p1.x + p1.w - 7, p1.cy - 13, 5, 26);
      ctx.strokeRect(p1.x + p1.w - 7, p1.cy - 13, 5, 26);

      // Patrolling Ink-Brayer Roller cylinder + twin forked brass handle!
      ctx.translate(cur.cx, cur.cy);

      // Soft contact shadow.
      ctx.fillStyle = 'rgba(26, 23, 21, 0.30)';
      ctx.fillRect(-10, -10, 23, 24);

      // Cream relief halo so the rolling Brayer pops unmistakably.
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(-14, -14, 28, 28);

      // Heavy Lampblack ink-roller drum.
      ctx.fillStyle = PALETTE.keyInk;
      ctx.strokeStyle = PALETTE.keyInkDeep;
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -12, 18, 24);
      ctx.strokeRect(-9, -12, 18, 24);

      // Wet-ink specular linocut sheen band on the roller cylinder.
      ctx.fillStyle = PALETTE.gougeCream;
      ctx.fillRect(-5, -10, 3, 20);

      // Vermilion hazard stripe on roller axle + direction chevron showing patrol heading!
      ctx.fillStyle = PALETTE.heroVermilion;
      ctx.fillRect(-11, -2.5, 22, 5);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-11, -2.5, 22, 5);

      // Brass end caps & direction indicator arrow.
      const dir = b.dir >= 0 ? 1 : -1;
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.fillRect(-9, -14, 18, 3);
      ctx.fillRect(-9, 11, 18, 3);

      ctx.strokeStyle = PALETTE.heroVermilionDark;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dir * 13, -5);
      ctx.lineTo(dir * 18, 0);
      ctx.lineTo(dir * 13, 5);
      ctx.stroke();

      ctx.restore();
    }
  }

  function renderLandmarksAndExitGate(ctx, maze, state) {
    // 1. START press plate.
    const st = tileRect(maze.start.c, maze.start.r);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(st.x + 4, st.y + 4, st.w - 8, st.h - 8);
    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 9.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START', st.cx, st.cy - 8);

    // 2. Scalloped Brass Proof Seals (collected checkmark badge vs gleaming 8-point rosette).
    const pulse = 1 + Math.sin(state.timeTick * 5) * 0.05;
    for (let i = 0; i < maze.proofSeals.length; i++) {
      const seal = maze.proofSeals[i];
      const sr = tileRect(seal.c, seal.r);
      ctx.save();
      ctx.translate(sr.cx, sr.cy);

      if (seal.collected) {
        // Neat collected Proof badge tucked at bottom-right of tile so it never clips the wall above.
        ctx.fillStyle = PALETTE.paperHalo;
        ctx.beginPath();
        ctx.arc(8, 7, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.brassOchre;
        ctx.strokeStyle = PALETTE.keyInk;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(8, 7, 8.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.keyInk;
        ctx.font = '900 8.5px "Inter", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓' + seal.label, 8, 7.5);
      } else {
        ctx.scale(pulse, pulse);
        ctx.fillStyle = PALETTE.paperHalo;
        ctx.beginPath();
        ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.brassOchre;
        ctx.strokeStyle = PALETTE.keyInk;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let p = 0; p < 16; p++) {
          const ang = (p / 16) * Math.PI * 2;
          const rad = p % 2 === 0 ? 13.8 : 11.2;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.keyInk;
        ctx.font = '900 10px "Inter", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(seal.label, 0, 0.5);
      }
      ctx.restore();
    }

    // 3. Optional Dead-End Brass Foil Caches (+500 PTS & +1 Knife).
    for (let i = 0; i < maze.bonusFoilCaches.length; i++) {
      const cache = maze.bonusFoilCaches[i];
      if (cache.collected) continue;
      const bc = tileRect(cache.c, cache.r);
      ctx.save();
      ctx.translate(bc.cx, bc.cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = PALETTE.brassOchre;
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.8;
      ctx.fillRect(-8.5, -8.5, 17, 17);
      ctx.strokeRect(-8.5, -8.5, 17, 17);
      ctx.restore();
      ctx.fillStyle = PALETTE.keyInk;
      ctx.font = '900 8.5px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cache.label, bc.cx, bc.cy + 0.5);
    }

    // 4. Signal-Verdigris FINAL PROOF / EXIT GATE.
    const unlocked = state.proofsCollected >= state.proofsTotal;
    const ex = tileRect(maze.exit.c, maze.exit.r);
    ctx.save();
    ctx.translate(ex.cx, ex.cy);

    const rayPulse = unlocked ? 23 + Math.sin(state.timeTick * 6) * 2.5 : 19;
    ctx.fillStyle = unlocked ? PALETTE.exitMintTint : 'rgba(211, 239, 230, 0.65)';
    ctx.beginPath();
    ctx.arc(0, 0, rayPulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PALETTE.exitVerdigris;
    ctx.lineWidth = unlocked ? 2.2 : 1.5;
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2 + (unlocked ? state.timeTick * 0.45 : 0);
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 15, Math.sin(ang) * 15);
      ctx.lineTo(Math.cos(ang) * rayPulse, Math.sin(ang) * rayPulse);
      ctx.stroke();
    }

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(-19, -18, 38, 36);

    ctx.fillStyle = PALETTE.exitVerdigris;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.2;
    ctx.fillRect(-16, -15, 32, 30);
    ctx.strokeRect(-16, -15, 32, 30);

    // Open white doorway if unlocked, barred brass gate if still collecting proofs.
    ctx.fillStyle = unlocked ? PALETTE.paperHalo : PALETTE.buffStock;
    ctx.beginPath();
    ctx.arc(0, -1, 8.5, Math.PI, 0, false);
    ctx.lineTo(8.5, 13);
    ctx.lineTo(-8.5, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!unlocked) {
      ctx.strokeStyle = PALETTE.brassOchreDark;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-3.5, -6);
      ctx.lineTo(-3.5, 12);
      ctx.moveTo(3.5, -6);
      ctx.lineTo(3.5, 12);
      ctx.stroke();
    }

    ctx.fillStyle = PALETTE.brassOchre;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.6;
    ctx.fillRect(-4.5, -15, 9, 6);
    ctx.strokeRect(-4.5, -15, 9, 6);

    // Bold 'EXIT ★' ribbon pediment above the arch.
    const bw = 56;
    const bh = 18;
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(-bw * 0.5 - 2, -33, bw + 4, bh + 4);
    ctx.fillStyle = unlocked ? PALETTE.exitVerdigris : PALETTE.exitVerdigrisDark;
    ctx.fillRect(-bw * 0.5, -31, bw, bh);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.strokeRect(-bw * 0.5, -31, bw, bh);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 12px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unlocked ? 'EXIT ★' : 'EXIT ' + state.proofsCollected + '/' + state.proofsTotal, 0, -21.5);

    // Directional beacon chevron in adjacent approach tile.
    ctx.strokeStyle = PALETTE.exitVerdigrisDark;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, -6);
    ctx.lineTo(-26, 0);
    ctx.lineTo(-34, 6);
    ctx.stroke();

    ctx.restore();
  }

  root.LinocutMazeRenderer = {
    tileRect: tileRect,
    renderChaseFrame: renderChaseFrame,
    renderCorridorPaperFloor: renderCorridorPaperFloor,
    renderWallHalftoneShadows: renderWallHalftoneShadows,
    renderDeadEndWarningTicks: renderDeadEndWarningTicks,
    renderTroughsAndBridges: renderTroughsAndBridges,
    renderQuoinTurntables: renderQuoinTurntables,
    renderBrayerRollers: renderBrayerRollers,
    renderCarvedWalls: renderCarvedWalls,
    renderLandmarksAndExitGate: renderLandmarksAndExitGate
  };
})(window);
