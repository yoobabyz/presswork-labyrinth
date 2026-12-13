// Palette, 1280x720 Swiss letterpress frame geometry, tool definitions, and 24-plate edition catalog.
(function (root) {
  'use strict';

  const PALETTE = {
    ragPaper: '#F4ECE0',
    ragPaperDark: '#E3D6C3',
    paperHalo: '#FAF5EC',
    buffStock: '#DFD1BC',
    buffStockDark: '#C5B398',
    keyInk: '#1A1715',
    keyInkDeep: '#0C0A09',
    woodUmber: '#3A322D',
    woodRib: '#27211E',
    woodBevel: '#63564D',
    gougeCream: '#EAE0D0',
    heroVermilion: '#E63218',
    heroVermilionDark: '#9E1F0E',
    vermilionWash: '#F5C9BE',
    misprintCarmine: '#8F241B',
    misprintWash: 'rgba(143, 36, 27, 0.14)',
    exitVerdigris: '#0E8A6C',
    exitVerdigrisDark: '#075743',
    exitMintTint: '#D3EFE6',
    brassOchre: '#D4952A',
    brassOchreDark: '#8F5F10',
    mutedInk: '#594F46'
  };

  const FRAME = {
    width: 1280,
    height: 720,
    topBar: { x: 18, y: 12, w: 1244, h: 52 },
    chase: { x: 18, y: 72, w: 936, h: 580 },
    mazeOrigin: { x: 46, y: 94, cols: 23, rows: 15, tileW: 38, tileH: 36 },
    sidebar: {
      x: 966,
      w: 296,
      mapBox: { x: 966, y: 72, w: 296, h: 246 },
      chainBox: { x: 966, y: 328, w: 296, h: 160 },
      toolsBox: { x: 966, y: 498, w: 296, h: 154 }
    },
    bottomBar: { x: 18, y: 660, w: 1244, h: 48 }
  };

  const TILE = {
    FLOOR: 0,
    WALL: 1,
    SCORED_WALL: 2,
    SLIT_OPEN: 3,
    INK_TROUGH: 4,
    LEAD_BRIDGE: 5
  };

  const ROUTE_TOOLS = [
    { id: 'knife', key: 'Q / L-Click', name: 'Paper-Knife', action: 'Slit scored wall shortcut', maxCharges: 3 },
    { id: 'bridge', key: 'E / R-Click', name: 'Lead Bridge', action: 'Span wet-ink trough', maxCharges: 2 },
    { id: 'recall', key: 'SPACE', name: 'Stamp Recall', action: 'Snap back to last stamp', maxCharges: 1 }
  ];

  const EDITION_CATALOG = {
    totalPlates: 24,
    editions: [
      { id: 1, name: 'I · Broadsheet Folio', plates: 6, mechanic: 'Braided Galleries' },
      { id: 2, name: 'II · Scored Galley', plates: 6, mechanic: 'Paper-Knife Partitions & Troughs' },
      { id: 3, name: 'III · Turntable Chase', plates: 6, mechanic: 'Rotating Quoin Locks' },
      { id: 4, name: 'IV · Master Quarto', plates: 6, mechanic: 'Fast-Dry Misprint Rush' }
    ],
    inkConditions: ['Crisp Proof', 'Wet Ink', 'Heavy Impression', 'Fast-Dry Rush'],
    playModes: ['Edition Campaign', 'Speed Proof', 'Zero-Misprint Trial'],
    totalSeals: 72
  };

  root.PressworkConfig = {
    PALETTE: PALETTE,
    FRAME: FRAME,
    TILE: TILE,
    ROUTE_TOOLS: ROUTE_TOOLS,
    EDITION_CATALOG: EDITION_CATALOG
  };
})(window);
