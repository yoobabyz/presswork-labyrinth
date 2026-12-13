// Palette, 1280x720 Swiss letterpress frame geometry, 4 route tool definitions, and 48-plate edition summary.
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
    ghostSlate: '#355E74',
    ghostSlateLight: 'rgba(53, 94, 116, 0.24)',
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
      mapBox: { x: 966, y: 72, w: 296, h: 232 },
      chainBox: { x: 966, y: 312, w: 296, h: 146 },
      toolsBox: { x: 966, y: 466, w: 296, h: 186 }
    },
    bottomBar: { x: 18, y: 660, w: 1244, h: 48 }
  };

  const TILE = {
    FLOOR: 0,
    WALL: 1,
    SCORED_WALL: 2,
    SLIT_OPEN: 3,
    INK_TROUGH: 4,
    LEAD_BRIDGE: 5,
    TURNTABLE: 6
  };

  const ROUTE_TOOLS = [
    { id: 'knife', key: 'Q / Click', name: 'Paper-Knife', action: 'Slit scored CUT wall', maxCharges: 4 },
    { id: 'bridge', key: 'E / R-Clk', name: 'Lead Bridge', action: 'Span wet-ink trough', maxCharges: 3 },
    { id: 'quoin', key: 'F / Click', name: 'Quoin Key', action: 'Rotate brass turntables 90°', infinite: true },
    { id: 'recall', key: 'SPACE', name: 'Stamp Recall', action: 'Warp to last Turn-Stamp', maxCharges: 2 }
  ];

  const EDITION_CATALOG = {
    totalPlates: 48,
    totalEditions: 4,
    totalGenerators: 4,
    totalTools: 4,
    totalModes: 4,
    totalSeals: 144
  };

  root.PressworkConfig = {
    PALETTE: PALETTE,
    FRAME: FRAME,
    TILE: TILE,
    ROUTE_TOOLS: ROUTE_TOOLS,
    EDITION_CATALOG: EDITION_CATALOG
  };
})(window);
