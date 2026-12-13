// Main game bootstrap: fixed-timestep loop, layered rendering with dynamic chase zoom, and deterministic replay shots.
(function (root) {
  'use strict';

  const { FRAME } = root.PressworkConfig;

  function buildReplayCommandsForShot(shotName) {
    // Every shot runs real movement & tool commands through PressworkSimulation on Plate 07!
    const toSlitApproach = [
      // Early scouting & dead-end Misprint at (3,11), then backing out to (5,13):
      { type: 'move', dc: 1, dr: 0 }, // 2,13
      { type: 'move', dc: 1, dr: 0 }, // 3,13
      { type: 'move', dc: 1, dr: 0 }, // 4,13
      { type: 'move', dc: 1, dr: 0 }, // 5,13
      { type: 'move', dc: 0, dr: -1 }, // 5,12
      { type: 'move', dc: 0, dr: -1 }, // 5,11
      { type: 'move', dc: -1, dr: 0 }, // 4,11
      { type: 'move', dc: -1, dr: 0 }, // 3,11 -> MISPRINT +10s!
      { type: 'move', dc: 1, dr: 0 }, // 4,11
      { type: 'move', dc: 1, dr: 0 }, // 5,11
      { type: 'move', dc: 0, dr: 1 }, // 5,12
      { type: 'move', dc: 0, dr: 1 }, // 5,13
      // Express Turn-Stamp chain east -> north -> east (Proof I) -> north (Lead Bridge!) -> east (Paper-Knife!):
      { type: 'move', dc: 1, dr: 0 }, // 6,13
      { type: 'move', dc: 1, dr: 0 }, // 7,13
      { type: 'move', dc: 0, dr: -1 }, // 7,12 (Stamp 1 at 7,13!)
      { type: 'move', dc: 0, dr: -1 }, // 7,11
      { type: 'move', dc: 1, dr: 0 }, // 8,11 (Stamp 2 at 7,11!)
      { type: 'move', dc: 1, dr: 0 }, // 9,11 (Collect Proof I!)
      { type: 'move', dc: 1, dr: 0 }, // 10,11
      { type: 'move', dc: 1, dr: 0 }, // 11,11
      { type: 'move', dc: 0, dr: -1 }, // 11,10 (Stamp 3 at 11,11!)
      { type: 'bridge', tile: { c: 11, r: 9 } }, // [E] Lead Bridge across trough at 11,9!
      { type: 'move', dc: 0, dr: -1 }, // 11,9
      { type: 'move', dc: 0, dr: -1 }, // 11,8
      { type: 'move', dc: 0, dr: -1 }, // 11,7
      { type: 'move', dc: 0, dr: -1 }, // 11,6
      { type: 'move', dc: 0, dr: -1 }  // 11,5
    ];

    if (shotName === 'payoff') {
      // Mid-zoom action shot at the exact moment of slicing [Q] Paper-Knife into Chain x5!
      return toSlitApproach.concat([
        { type: 'knife', tile: { c: 12, r: 5 } },
        { type: 'move', dc: 1, dr: 0 }, // 12,5 (sprinting right through the curled flaps!)
        { type: 'move', dc: 1, dr: 0 }, // 13,5
        { type: 'wait', sec: 0.08 }
      ]);
    }

    const toCoverPosition = toSlitApproach.concat([
      { type: 'knife', tile: { c: 12, r: 5 } },
      { type: 'move', dc: 1, dr: 0 }, // 12,5
      { type: 'move', dc: 1, dr: 0 }, // 13,5
      { type: 'move', dc: 1, dr: 0 }, // 14,5
      { type: 'move', dc: 1, dr: 0 }, // 15,5
      { type: 'wait', sec: 0.85 }     // Let action zoom settle back to wide 1.0x view for crisp full-maze cover!
    ]);

    if (shotName === 'cover') {
      return toCoverPosition;
    }

    // Continue from (15,5) -> north up (17,1) -> collect Proof II at (19,3) -> burst through EXIT ★ at (21,1)!
    const toExitBurst = toCoverPosition.concat([
      { type: 'move', dc: 1, dr: 0 }, // 16,5
      { type: 'move', dc: 1, dr: 0 }, // 17,5
      { type: 'move', dc: 0, dr: -1 }, // 17,4
      { type: 'move', dc: 0, dr: -1 }, // 17,3
      { type: 'move', dc: 0, dr: -1 }, // 17,2
      { type: 'move', dc: 0, dr: -1 }, // 17,1
      { type: 'move', dc: 1, dr: 0 }, // 18,1
      { type: 'move', dc: 1, dr: 0 }, // 19,1
      { type: 'move', dc: 1, dr: 0 }, // 20,1
      { type: 'move', dc: 1, dr: 0 }, // 21,1 (wait: collect Proof II at 19,3 first!)
    ]);

    // Exact connected path from (15,5) to Proof II (19,3) then to EXIT (21,1):
    // From (17,1)->(21,1)->(21,2)->(21,3)->(20,3)->(19,3)[Proof II!]->(20,3)->(21,3)->(21,2)->(21,1)[EXIT ★!]
    const collectProof2AndWin = toCoverPosition.concat([
      // Collect Proof II at (19,3) -> burst through EXIT ★ at (21,1), rotating the Brass Quoin Turntable [F] along the way!
      { type: 'move', dc: 1, dr: 0 }, // 16,5
      { type: 'move', dc: 1, dr: 0 }, // 17,5
      { type: 'move', dc: 0, dr: -1 }, // 17,4
      { type: 'move', dc: 0, dr: -1 }, // 17,3 (passes through Brass Quoin Turntable!)
      { type: 'move', dc: 0, dr: -1 }, // 17,2
      { type: 'move', dc: 0, dr: -1 }, // 17,1
      { type: 'move', dc: 1, dr: 0 }, // 18,1
      { type: 'move', dc: 1, dr: 0 }, // 19,1
      { type: 'move', dc: 1, dr: 0 }, // 20,1
      { type: 'move', dc: 1, dr: 0 }, // 21,1 (checks lock -> south for Proof II)
      { type: 'move', dc: 0, dr: 1 }, // 21,2
      { type: 'move', dc: 0, dr: 1 }, // 21,3
      { type: 'move', dc: -1, dr: 0 }, // 20,3
      { type: 'move', dc: -1, dr: 0 }, // 19,3 -> COLLECT PROOF II!
      { type: 'quoin' },               // Demonstrate [F] Quoin Key turning the Brass Turntable!
      { type: 'move', dc: 1, dr: 0 }, // 20,3
      { type: 'move', dc: 1, dr: 0 }, // 21,3
      { type: 'move', dc: 0, dr: -1 }, // 21,2
      { type: 'move', dc: 0, dr: -1 }  // 21,1 -> EXIT ★ VICTORY!
    ]);

    if (shotName === 'climax') {
      return collectProof2AndWin.concat([{ type: 'wait', sec: 0.24 }]);
    }

    if (shotName === 'result') {
      return collectProof2AndWin.concat([{ type: 'wait', sec: 1.0 }]);
    }

    return toExitBurst;
  }

  function bootPressworkGame() {
    const canvas = document.getElementById('press-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const textures = root.PaperTextures.buildPrintTextures();
    const audio = root.AudioSynth.createAudioSynth();
    const progressStore = root.CampaignProgress.createProgressStore();
    const sim = root.PressworkSimulation.createSimulation(audio, progressStore);

    let uiButtons = [];
    root.InputController.attachInputController(canvas, sim, audio, function () {
      return uiButtons;
    });

    // Optional deterministic URL query (`?shot=cover|payoff|climax|result|start|lost`) drives the real simulation for reproducible captures.
    const params = new URLSearchParams(root.location.search || '');
    const shotParam = params.get('shot');
    const plateParam = parseInt(params.get('plate') || '7', 10);

    if (shotParam) {
      // Seed realistic earlier Edition I clears (Plates 1-6) in memory so the campaign progression atlas shows real earned seals!
      progressStore.seedPreviewRecords({
        '1': { plateId: 1, bestTime: 44.2, bestScore: 3180, bestTier: 3, bestMisprints: 0, clears: 2 },
        '2': { plateId: 2, bestTime: 51.6, bestScore: 3040, bestTier: 3, bestMisprints: 0, clears: 1 },
        '3': { plateId: 3, bestTime: 59.8, bestScore: 2890, bestTier: 2, bestMisprints: 1, clears: 1 },
        '4': { plateId: 4, bestTime: 63.4, bestScore: 3120, bestTier: 3, bestMisprints: 0, clears: 1 },
        '5': { plateId: 5, bestTime: 66.1, bestScore: 2940, bestTier: 2, bestMisprints: 1, clears: 1 },
        '6': { plateId: 6, bestTime: 68.5, bestScore: 3360, bestTier: 3, bestMisprints: 0, clears: 1 }
      });

      if (shotParam === 'start') {
        sim.loadPlate(plateParam || 7, 'campaign', 'start');
      } else if (shotParam === 'lost') {
        sim.loadPlate(7, 'flawless', 'playing');
        sim.runDeterministicScript([
          { type: 'move', dc: 1, dr: 0 },
          { type: 'move', dc: 1, dr: 0 },
          { type: 'move', dc: 1, dr: 0 },
          { type: 'move', dc: 1, dr: 0 },
          { type: 'move', dc: 0, dr: -1 },
          { type: 'move', dc: 0, dr: -1 },
          { type: 'move', dc: -1, dr: 0 },
          { type: 'move', dc: -1, dr: 0 }
        ]);
      } else {
        sim.loadPlate(7, 'campaign', 'playing');
        sim.runDeterministicScript(buildReplayCommandsForShot(shotParam));
        if (shotParam === 'cover') {
          // Hover the intact scored wall at (17,6) to show live mouse-aim reticle on cover.
          sim.state.hoverTile = { c: 17, r: 6 };
          sim.state.headlineBanner = null;
        }
      }
    }

    function renderFrame() {
      const state = sim.state;
      uiButtons = [];

      // Layer 1: Print sheet margin, corner registration marks, press swatches.
      root.LetterpressHud.renderSheetRegistrationMarks(ctx, textures);

      // Layer 2: Wooden chase frame & coordinates (stationary outer frame).
      root.LinocutMazeRenderer.renderChaseFrame(ctx, textures);

      // Layers 3-9 clipped cleanly inside the inner maze galley with live camera zoom & micro screen shake!
      const mo = FRAME.mazeOrigin;
      const clipX = mo.x;
      const clipY = mo.y;
      const clipW = mo.cols * mo.tileW;
      const clipH = mo.rows * mo.tileH;

      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, clipY, clipW, clipH);
      ctx.clip();

      // Subtle screen shake on Misprint or Paper-Knife slice.
      if (state.shakeTimer > 0) {
        const sx = Math.sin(state.timeTick * 95) * state.shakeMagnitude * (state.shakeTimer / 0.24);
        const sy = Math.cos(state.timeTick * 115) * state.shakeMagnitude * (state.shakeTimer / 0.24);
        ctx.translate(sx, sy);
      }

      // Dynamic action zoom centered on Paper-Knife shortcut or Exit Gate climax!
      if (state.cameraZoom > 1.005 && state.cameraFocusTile) {
        const z = state.cameraZoom;
        const focusPx = {
          x: mo.x + (state.cameraFocusTile.c + 0.5) * mo.tileW,
          y: mo.y + (state.cameraFocusTile.r + 0.5) * mo.tileH
        };
        const targetCx = clipX + clipW * 0.5;
        const targetCy = clipY + clipH * 0.5;
        let tx = targetCx - focusPx.x * z;
        let ty = targetCy - focusPx.y * z;
        // Clamp camera inside the galley bounds so we never expose blank void!
        const minTx = clipX + clipW - (clipX + clipW) * z;
        const maxTx = clipX - clipX * z;
        const minTy = clipY + clipH - (clipY + clipH) * z;
        const maxTy = clipY - clipY * z;
        tx = Math.max(minTx, Math.min(maxTx, tx));
        ty = Math.max(minTy, Math.min(maxTy, ty));
        ctx.translate(tx, ty);
        ctx.scale(z, z);
      }

      root.LinocutMazeRenderer.renderCorridorPaperFloor(ctx, state.maze, textures);
      root.LinocutMazeRenderer.renderDeadEndWarningTicks(ctx, state.maze, state.warnings, state);
      root.PressmanStampsRenderer.renderMisprintHatching(ctx, state);
      root.LinocutMazeRenderer.renderTroughsAndBridges(ctx, state.maze);
      root.LinocutMazeRenderer.renderQuoinTurntables(ctx, state.maze);
      root.LinocutMazeRenderer.renderWallHalftoneShadows(ctx, state.maze, textures);
      root.PressmanStampsRenderer.renderVermilionTrailAndStamps(ctx, state);
      root.LinocutMazeRenderer.renderCarvedWalls(ctx, state.maze, state);
      root.PressmanStampsRenderer.renderMisprintStampPlaques(ctx, state);
      root.LinocutMazeRenderer.renderBrayerRollers(ctx, state.maze);
      root.LinocutMazeRenderer.renderLandmarksAndExitGate(ctx, state.maze, state);
      root.PressmanStampsRenderer.renderProofGhost(ctx, state);
      root.PressmanStampsRenderer.renderPressmanCharacter(ctx, state);
      root.PressmanStampsRenderer.renderMouseTargetReticle(ctx, state);
      root.PressmanStampsRenderer.renderParticlesAndCallouts(ctx, state);
      ctx.restore();

      // Across-frame dramatic headline banner over the chase on key tool/chain/exit payoffs.
      root.PressmanStampsRenderer.renderAcrossFrameBanner(ctx, state);

      // Layer 10: Swiss letterpress HUD (always crisp & legible outside zoom clip).
      root.LetterpressHud.renderTopColophonBar(ctx, sim, audio, progressStore, textures, uiButtons);
      root.LetterpressHud.renderGalleyAutomapBox(ctx, sim, textures);
      root.LetterpressHud.renderStampChainBox(ctx, sim, textures);
      root.LetterpressHud.renderToolsAndProofsBox(ctx, sim, textures, uiButtons);
      root.LetterpressHud.renderBottomControlsBar(ctx, sim, textures, uiButtons);

      // Layer 11: Modal overlays (Start folio, 24-Plate Atlas, Proof Approved Finish, Rejected Sheet Loss).
      if (state.screen === 'start') {
        root.OverlaysAndAtlas.renderStartOverlay(ctx, sim, progressStore, textures, uiButtons);
      } else if (state.screen === 'atlas') {
        root.OverlaysAndAtlas.renderAtlasModal(ctx, sim, progressStore, textures, uiButtons);
      } else if (state.screen === 'won') {
        root.OverlaysAndAtlas.renderFinishResultOverlay(ctx, sim, progressStore, textures, uiButtons);
      } else if (state.screen === 'lost') {
        root.OverlaysAndAtlas.renderLoseOverlay(ctx, sim, textures, uiButtons);
      }

      // Tag every registered UI hitbox with the screen it was rendered for so rapid screen transitions never hit stale buttons.
      for (let i = 0; i < uiButtons.length; i++) {
        uiButtons[i].screen = state.screen;
      }

      // Layer 12: Subtle dry-ink print grain across the entire sheet.
      ctx.drawImage(textures.grainCanvas, 0, 0);
    }

    // Expose read-only handle for browser automated play-testing and deterministic verification.
    root.__presswork = {
      sim: sim,
      audio: audio,
      progressStore: progressStore,
      renderNow: renderFrame
    };

    if (shotParam) {
      // Static deterministic capture frame: render immediately without advancing real wall clock.
      renderFrame();
      root.__pressworkReady = true;
      return;
    }

    const FIXED_DT = 1 / 60;
    let accumulator = 0;
    let lastTs = performance.now();

    function frameLoop(now) {
      const elapsed = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      accumulator += elapsed;
      while (accumulator >= FIXED_DT) {
        sim.step(FIXED_DT);
        accumulator -= FIXED_DT;
      }
      renderFrame();
      root.requestAnimationFrame(frameLoop);
    }

    renderFrame();
    root.__pressworkReady = true;
    root.requestAnimationFrame(frameLoop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPressworkGame);
  } else {
    bootPressworkGame();
  }
})(window);
