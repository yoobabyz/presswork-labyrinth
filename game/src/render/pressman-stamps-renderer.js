// Renders live Vermilion ink-roller trail, numbered Turn-Stamps, MISPRINT dead-end zones, animated Pressman, particles, and reticle.
(function (root) {
  'use strict';

  const { PALETTE, FRAME, TILE } = root.PressworkConfig;
  const { tileRect } = root.LinocutMazeRenderer;

  function renderMisprintHatching(ctx, state) {
    for (let z = 0; z < state.misprintZones.length; z++) {
      const mz = state.misprintZones[z];
      for (let i = 0; i < mz.cells.length; i++) {
        const tr = tileRect(mz.cells[i].c, mz.cells[i].r);
        ctx.save();
        ctx.beginPath();
        ctx.rect(tr.x + 2, tr.y + 2, tr.w - 4, tr.h - 4);
        ctx.clip();

        ctx.fillStyle = PALETTE.misprintWash;
        ctx.fillRect(tr.x, tr.y, tr.w, tr.h);

        ctx.strokeStyle = 'rgba(143, 36, 27, 0.36)';
        ctx.lineWidth = 1.6;
        for (let d = -tr.h; d < tr.w + tr.h; d += 7) {
          ctx.beginPath();
          ctx.moveTo(tr.x + d, tr.y);
          ctx.lineTo(tr.x + d - tr.h, tr.y + tr.h);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  function renderMisprintStampPlaques(ctx, state) {
    // Drawn ABOVE the vermilion trail so 'MISPRINT -10s' is always 100% crisp and never obscured by red lines!
    for (let z = 0; z < state.misprintZones.length; z++) {
      const mz = state.misprintZones[z];
      const center = tileRect(mz.stampCenter.c, mz.stampCenter.r);
      ctx.save();
      ctx.translate(center.cx, center.cy);
      ctx.rotate(-0.11);

      const sw = 102;
      const sh = 30;
      ctx.fillStyle = 'rgba(26, 23, 21, 0.22)';
      ctx.fillRect(-sw * 0.5 + 2.5, -sh * 0.5 + 2.5, sw, sh);

      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(-sw * 0.5, -sh * 0.5, sw, sh);

      ctx.strokeStyle = PALETTE.misprintCarmine;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-sw * 0.5, -sh * 0.5, sw, sh);
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-sw * 0.5 + 3, -sh * 0.5 + 3, sw - 6, sh - 6);

      ctx.fillStyle = PALETTE.misprintCarmine;
      ctx.font = '900 11px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MISPRINT -' + mz.penaltySec + 's', 0, 0.5);
      ctx.restore();
    }
  }

  function renderVermilionTrailAndStamps(ctx, state) {
    // Draw live mouse click-to-run preview dotted line if active.
    if (state.mousePath.length > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(14, 138, 108, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      const startPt = tileRect(state.runner.x, state.runner.y);
      ctx.moveTo(startPt.cx, startPt.cy);
      for (let i = 0; i < state.mousePath.length; i++) {
        const pt = tileRect(state.mousePath[i].c, state.mousePath[i].r);
        ctx.lineTo(pt.cx, pt.cy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Active continuous Vermilion Ink-Roller Trail following the runner's exact walked tiles!
    const trail = state.trail;
    if (trail.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      function tracePath() {
        ctx.beginPath();
        for (let i = 0; i < trail.length; i++) {
          const tr = tileRect(trail[i].c, trail[i].r);
          if (i === 0) ctx.moveTo(tr.cx, tr.cy);
          else ctx.lineTo(tr.cx, tr.cy);
        }
        // Extend smoothly to interpolated runner position.
        const rpt = tileRect(state.runner.x, state.runner.y);
        ctx.lineTo(rpt.cx, rpt.cy);
      }

      ctx.strokeStyle = PALETTE.paperHalo;
      ctx.lineWidth = 10.2;
      tracePath();
      ctx.stroke();

      ctx.strokeStyle = PALETTE.heroVermilion;
      ctx.lineWidth = 6.0;
      tracePath();
      ctx.stroke();

      ctx.strokeStyle = PALETTE.heroVermilionDark;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([6, 5]);
      tracePath();
      ctx.stroke();
      ctx.restore();
    }

    // Numbered circular Express Turn-Stamp postmarks (1..5) at clean corridor turns.
    for (let i = 0; i < state.turnStamps.length; i++) {
      const st = state.turnStamps[i];
      const tr = tileRect(st.c, st.r);
      const popScale = 1 + (st.popAnim || 0) * 0.25;

      ctx.save();
      ctx.translate(tr.cx, tr.cy);
      ctx.scale(popScale, popScale);

      ctx.fillStyle = 'rgba(26, 23, 21, 0.22)';
      ctx.beginPath();
      ctx.arc(2.5, 2.5, 12.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = PALETTE.paperHalo;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = PALETTE.heroVermilion;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 8.6, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = PALETTE.keyInk;
      ctx.font = '900 12.5px "Inter", "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.badge || String(st.num), 0, 0.5);

      ctx.restore();
    }
  }

  function renderProofGhost(ctx, state) {
    const gp = state.ghostPose;
    if (!gp || state.stepsCount === 0 || state.victoryPendingResult) return;
    // Hide ghost if directly overlapping the Pressman so the hero stays crystal clear.
    if (Math.hypot(gp.x - state.runner.x, gp.y - state.runner.y) < 0.75) return;

    const tr = tileRect(gp.x, gp.y);
    ctx.save();
    ctx.translate(tr.cx, tr.cy);
    ctx.globalAlpha = 0.72;

    // Pale dashed Slate-Blue Proof Transfer Ghost silhouette.
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.beginPath();
    ctx.arc(0, -1, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = PALETTE.ghostSlate;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.arc(0, -1, 13.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Stylized translucent Pressman torso & printer's cap in Slate-Blue offset proof ink.
    ctx.fillStyle = PALETTE.ghostSlate;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(5, -5);
    ctx.lineTo(7, 7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, -9, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Compact 'GHOST' tag above silhouette.
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = PALETTE.ghostSlate;
    ctx.fillRect(-20, -28, 40, 12);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '800 8.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GHOST', 0, -21.5);
    ctx.restore();
  }

  function renderPressmanCharacter(ctx, state) {
    const r = state.runner;
    const tr = tileRect(r.x, r.y);
    const dirX = r.facingX === -1 ? -1 : 1;
    const stride = r.moving ? Math.sin(r.stridePhase) : 0.65;
    const bob = r.moving ? Math.abs(Math.sin(r.stridePhase)) * -2.2 : 0;

    ctx.save();
    ctx.translate(tr.cx, tr.cy + bob);

    // Motion smears opposite facing direction when sprinting or carrying chain momentum!
    if (r.moving || state.chainCount >= 2) {
      const mx = r.facingX !== 0 ? -r.facingX : -dirX;
      const my = r.facingY !== 0 ? -r.facingY : 0;
      for (let s = 0; s < 3; s++) {
        const ox = mx * (19 + s * 9);
        const oy = my * (17 + s * 8) + (s % 2 === 0 ? -5 : 5);
        ctx.strokeStyle = PALETTE.heroVermilion;
        ctx.lineWidth = 2.4 - s * 0.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox + mx * 7, oy + my * 7);
        ctx.lineTo(ox, oy);
        ctx.stroke();
      }
    }

    // Ground contact shadow beneath striding boots.
    ctx.fillStyle = 'rgba(26, 23, 21, 0.30)';
    ctx.beginPath();
    ctx.ellipse(1, 14 - bob, 14, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bright carved cream relief halo so Pressman stands out in grayscale & shrunk thumbnails.
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.beginPath();
    ctx.arc(0, -1, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.scale(dirX, 1);

    // Articulated striding legs & printer's boots.
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-9 * stride - 2, 12);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(2, 4);
    ctx.lineTo(9 * stride + 2, 11);
    ctx.lineTo(6 * stride + 2, 14);
    ctx.stroke();

    // Vibrant Pressman Vermilion printer's apron torso.
    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-7, -7);
    ctx.lineTo(7, -7);
    ctx.lineTo(10, 7);
    ctx.lineTo(-8, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = PALETTE.paperHalo;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(4, 4);
    ctx.stroke();

    // Extended forward arm & gleaming steel Paper-Knife blade.
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(5, -3);
    ctx.lineTo(13, -2);
    ctx.stroke();

    ctx.fillStyle = '#FAF6EE';
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(12, -5);
    ctx.lineTo(24, -2);
    ctx.lineTo(13, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head & classic visored letterpress printer's cap.
    ctx.fillStyle = '#F6DFC4';
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(1, -11.5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.heroVermilion;
    ctx.beginPath();
    ctx.arc(0, -13.5, 6.2, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.keyInk;
    ctx.beginPath();
    ctx.moveTo(2, -13.5);
    ctx.lineTo(11, -12.5);
    ctx.lineTo(6, -10.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Upright 'YOU · ×N' badge (tucked neatly below boots when inside EXIT so EXIT ★ pediment stays 100% unobstructed!).
    const atExit = state.maze && r.c === state.maze.exit.c && r.r === state.maze.exit.r;
    const tagText = state.chainCount > 0 ? 'YOU · ×' + state.chainCount : 'YOU';
    const bw = state.chainCount > 0 ? 52 : 34;
    const bh = 14;
    const bx = -bw * 0.5;
    const by = atExit ? 19 : -35;
    ctx.fillStyle = PALETTE.keyInk;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = PALETTE.paperHalo;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '800 9.5px "Inter", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagText, 0, by + bh * 0.5 + 0.5);

    ctx.restore();
  }

  function renderParticlesAndCallouts(ctx, state) {
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === 'shaving') {
        ctx.fillStyle = PALETTE.paperHalo;
        ctx.strokeStyle = PALETTE.keyInk;
        ctx.lineWidth = 1.3;
        ctx.fillRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
        ctx.strokeRect(-p.size * 0.7, -p.size * 0.4, p.size * 1.4, p.size * 0.8);
      } else if (p.kind === 'confetti') {
        ctx.fillStyle = i % 3 === 0 ? PALETTE.exitVerdigris : i % 3 === 1 ? PALETTE.brassOchre : PALETTE.heroVermilion;
        ctx.strokeStyle = PALETTE.keyInk;
        ctx.lineWidth = 1.1;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.4, p.size * 1.2, p.size * 0.8);
        ctx.strokeRect(-p.size * 0.6, -p.size * 0.4, p.size * 1.2, p.size * 0.8);
      } else if (p.kind === 'brass') {
        ctx.fillStyle = PALETTE.brassOchre;
        ctx.strokeStyle = PALETTE.keyInk;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'misprint') {
        ctx.fillStyle = PALETTE.misprintCarmine;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.6, p.size * 1.2, p.size * 1.2);
      } else {
        ctx.fillStyle = PALETTE.heroVermilion;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (let i = 0; i < state.floatingCallouts.length; i++) {
      const fc = state.floatingCallouts[i];
      const ratio = fc.life / fc.maxLife;
      if (ratio < 0.35) continue;
      const alpha = Math.min(1, (ratio - 0.35) / 0.65);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 12px "Inter", "Helvetica Neue", Arial, sans-serif';
      const tw = ctx.measureText(fc.text).width + 14;
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.fillRect(fc.x - tw * 0.5, fc.y - 9, tw, 18);
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(fc.x - tw * 0.5, fc.y - 9, tw, 18);
      ctx.fillStyle = fc.color || PALETTE.keyInk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fc.text, fc.x, fc.y + 0.5);
      ctx.restore();
    }
  }

  function renderMouseTargetReticle(ctx, state) {
    const target = state.hoverTile;
    if (!target || state.screen !== 'playing') return;
    const m = state.maze;
    if (target.r < 0 || target.r >= m.rows || target.c < 0 || target.c >= m.cols) return;
    const tile = m.grid[target.r][target.c];
    if (tile === TILE.WALL) return;

    const tr = tileRect(target.c, target.r);
    ctx.save();
    ctx.translate(tr.cx, tr.cy);

    const rx = 18;
    const ry = 17;
    const arm = 6;
    ctx.strokeStyle =
      tile === TILE.SCORED_WALL ? PALETTE.heroVermilion :
      tile === TILE.TURNTABLE ? PALETTE.brassOchreDark :
      PALETTE.exitVerdigris;
    ctx.lineWidth = 2.4;

    const corners = [
      { sx: -1, sy: -1 },
      { sx: 1, sy: -1 },
      { sx: -1, sy: 1 },
      { sx: 1, sy: 1 }
    ];
    for (let i = 0; i < corners.length; i++) {
      const cx = corners[i].sx * rx;
      const cy = corners[i].sy * ry;
      ctx.beginPath();
      ctx.moveTo(cx - corners[i].sx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy - corners[i].sy * arm);
      ctx.stroke();
    }

    // Crisp vector pointer icon on interactive walls, troughs, or brass turntables.
    if (tile === TILE.SCORED_WALL || tile === TILE.INK_TROUGH || tile === TILE.TURNTABLE) {
      ctx.save();
      ctx.translate(12, 10);
      ctx.fillStyle = PALETTE.paperHalo;
      ctx.strokeStyle = PALETTE.keyInk;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 14);
      ctx.lineTo(4, 10.5);
      ctx.lineTo(7.5, 16);
      ctx.lineTo(10, 14.5);
      ctx.lineTo(6.5, 9);
      ctx.lineTo(11, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  function renderAcrossFrameBanner(ctx, state) {
    const b = state.headlineBanner;
    if (!b || state.screen === 'won' || state.screen === 'lost' || state.screen === 'start') return;

    const ch = FRAME.chase;
    const bw = 640;
    const bh = 68;
    const bx = ch.x + (ch.w - bw) * 0.5;
    // Dock banner cleanly at the bottom of the chase whenever the camera focuses near the top (e.g. Exit Gate climax!)
    // so it NEVER covers the Exit Archway or Pressman!
    const focusTop = state.cameraFocusTile && state.cameraFocusTile.r <= 4;
    const by = focusTop ? (ch.y + ch.h - bh - 28) : (ch.y + 30);

    const accent =
      b.tone === 'emerald' ? PALETTE.exitVerdigris :
      b.tone === 'misprint' ? PALETTE.misprintCarmine :
      b.tone === 'brass' ? PALETTE.brassOchreDark :
      b.tone === 'ink' ? PALETTE.keyInk :
      PALETTE.heroVermilion;

    ctx.save();
    ctx.fillStyle = 'rgba(26, 23, 21, 0.32)';
    ctx.fillRect(bx + 6, by + 6, bw, bh);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = PALETTE.keyInk;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = accent;
    ctx.fillRect(bx + 4, by + 4, bw - 8, 34);

    ctx.fillStyle = PALETTE.paperHalo;
    ctx.font = '900 21px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.title, bx + bw * 0.5, by + 22);

    ctx.fillStyle = PALETTE.keyInk;
    ctx.font = '800 13.5px "Inter", "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(b.subtitle, bx + bw * 0.5, by + 52);
    ctx.restore();
  }

  root.PressmanStampsRenderer = {
    renderMisprintHatching: renderMisprintHatching,
    renderMisprintStampPlaques: renderMisprintStampPlaques,
    renderVermilionTrailAndStamps: renderVermilionTrailAndStamps,
    renderProofGhost: renderProofGhost,
    renderPressmanCharacter: renderPressmanCharacter,
    renderParticlesAndCallouts: renderParticlesAndCallouts,
    renderMouseTargetReticle: renderMouseTargetReticle,
    renderAcrossFrameBanner: renderAcrossFrameBanner
  };
})(window);
