// Pre-renders offscreen cotton-rag paper fibers, halftone shadow dot matrices, and print grain layers.
(function (root) {
  'use strict';

  const { PALETTE } = root.PressworkConfig;
  const { createSeededRandom } = root.SeededRandom;

  function buildPrintTextures() {
    const rng = createSeededRandom(44091);

    // 1. Warm cotton rag paper tile (256x256) with fibers, warm flecks, and subtle laid lines.
    const paperCanvas = document.createElement('canvas');
    paperCanvas.width = 256;
    paperCanvas.height = 256;
    const pctx = paperCanvas.getContext('2d');

    pctx.fillStyle = PALETTE.ragPaper;
    pctx.fillRect(0, 0, 256, 256);

    // Subtle horizontal laid-paper watermark lines.
    pctx.fillStyle = 'rgba(186, 166, 138, 0.13)';
    for (let y = 0; y < 256; y += 4) {
      pctx.fillRect(0, y, 256, 1);
    }

    // Cotton fibers and organic rag flecks.
    for (let i = 0; i < 650; i++) {
      const x = rng.nextFloat() * 256;
      const y = rng.nextFloat() * 256;
      const len = 3 + rng.nextFloat() * 9;
      const ang = rng.nextFloat() * Math.PI;
      pctx.strokeStyle = rng.nextFloat() < 0.5
        ? 'rgba(150, 128, 100, 0.14)'
        : 'rgba(255, 251, 244, 0.38)';
      pctx.lineWidth = 0.8;
      pctx.beginPath();
      pctx.moveTo(x, y);
      pctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      pctx.stroke();
    }

    for (let i = 0; i < 240; i++) {
      const sx = rng.nextFloat() * 256;
      const sy = rng.nextFloat() * 256;
      const sr = 0.6 + rng.nextFloat() * 1.1;
      pctx.fillStyle = rng.nextFloat() < 0.7
        ? 'rgba(120, 98, 72, 0.14)'
        : 'rgba(255, 252, 246, 0.4)';
      pctx.beginPath();
      pctx.arc(sx, sy, sr, 0, Math.PI * 2);
      pctx.fill();
    }

    // 2. Buff stock pattern (128x128) for HUD cards and uninked galley stock.
    const buffCanvas = document.createElement('canvas');
    buffCanvas.width = 128;
    buffCanvas.height = 128;
    const bctx = buffCanvas.getContext('2d');
    bctx.fillStyle = PALETTE.buffStock;
    bctx.fillRect(0, 0, 128, 128);
    bctx.fillStyle = 'rgba(138, 116, 86, 0.12)';
    for (let y = 0; y < 128; y += 3) {
      bctx.fillRect(0, y, 128, 1);
    }
    for (let i = 0; i < 180; i++) {
      bctx.fillStyle = rng.nextFloat() < 0.5 ? 'rgba(110, 88, 62, 0.14)' : 'rgba(255, 248, 236, 0.28)';
      bctx.fillRect(rng.nextFloat() * 128, rng.nextFloat() * 128, 1.5, 1.5);
    }

    // 3. Misregistered letterpress halftone dot pattern (12x12) for carved block cast shadows.
    const halftoneCanvas = document.createElement('canvas');
    halftoneCanvas.width = 6;
    halftoneCanvas.height = 6;
    const hctx = halftoneCanvas.getContext('2d');
    hctx.fillStyle = 'rgba(26, 23, 21, 0.10)';
    hctx.fillRect(0, 0, 6, 6);
    hctx.fillStyle = 'rgba(26, 23, 21, 0.34)';
    hctx.beginPath();
    hctx.arc(1.5, 1.5, 1.15, 0, Math.PI * 2);
    hctx.arc(4.5, 4.5, 1.05, 0, Math.PI * 2);
    hctx.fill();

    // 4. Full-frame dry-ink relief press grain overlay (1280x720) drawn once offscreen.
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 1280;
    grainCanvas.height = 720;
    const gctx = grainCanvas.getContext('2d');
    for (let i = 0; i < 2400; i++) {
      const gx = rng.nextFloat() * 1280;
      const gy = rng.nextFloat() * 720;
      gctx.fillStyle = rng.nextFloat() < 0.55
        ? 'rgba(250, 244, 234, 0.16)'
        : 'rgba(26, 23, 21, 0.045)';
      gctx.fillRect(gx, gy, 1.3, 1.3);
    }

    return {
      paperCanvas: paperCanvas,
      buffCanvas: buffCanvas,
      halftoneCanvas: halftoneCanvas,
      grainCanvas: grainCanvas
    };
  }

  root.PaperTextures = {
    buildPrintTextures: buildPrintTextures
  };
})(window);
