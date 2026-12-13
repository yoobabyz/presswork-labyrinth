// Unified keyboard + mouse controller with direction buffering, canvas coordinate mapping, and clickable HUD/Atlas hitboxes.
(function (root) {
  'use strict';

  const { FRAME } = root.PressworkConfig;

  function attachInputController(canvas, sim, audio, getUiButtons) {
    const dirMap = {
      ArrowUp: { dc: 0, dr: -1 },
      KeyW: { dc: 0, dr: -1 },
      ArrowDown: { dc: 0, dr: 1 },
      KeyS: { dc: 0, dr: 1 },
      ArrowLeft: { dc: -1, dr: 0 },
      KeyA: { dc: -1, dr: 0 },
      ArrowRight: { dc: 1, dr: 0 },
      KeyD: { dc: 1, dr: 0 }
    };

    function canvasPointFromEvent(ev) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = FRAME.width / Math.max(1, rect.width);
      const scaleY = FRAME.height / Math.max(1, rect.height);
      return {
        x: (ev.clientX - rect.left) * scaleX,
        y: (ev.clientY - rect.top) * scaleY
      };
    }

    function tileFromCanvasPoint(x, y) {
      const mo = FRAME.mazeOrigin;
      const c = Math.floor((x - mo.x) / mo.tileW);
      const r = Math.floor((y - mo.y) / mo.tileH);
      if (c >= 0 && c < mo.cols && r >= 0 && r < mo.rows) {
        return { c: c, r: r };
      }
      return null;
    }

    function findHitButton(x, y) {
      const buttons = getUiButtons();
      const curScreen = sim.state.screen;
      for (let i = buttons.length - 1; i >= 0; i--) {
        const b = buttons[i];
        if (b.screen && b.screen !== curScreen) continue;
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          return b;
        }
      }
      return null;
    }

    function handleKeyDown(ev) {
      const code = ev.code;
      const st = sim.state;

      if (code === 'KeyM') {
        audio.toggleMute();
        ev.preventDefault();
        return;
      }

      if (code === 'Tab' || code === 'Escape') {
        ev.preventDefault();
        if (st.screen === 'playing') {
          st.screen = 'atlas';
        } else if (st.screen === 'atlas' || st.screen === 'start') {
          st.screen = 'playing';
        }
        return;
      }

      if (code === 'Enter') {
        ev.preventDefault();
        if (st.screen === 'start') {
          st.screen = 'playing';
        } else if (st.screen === 'won') {
          const nextPlate = st.plateId > 0 && st.plateId < 48 ? st.plateId + 1 : 1;
          sim.loadPlate(nextPlate, st.modeId === 'daily' ? 'campaign' : st.modeId, 'playing');
        } else if (st.screen === 'lost') {
          sim.loadPlate(st.plateId, st.modeId, 'playing');
        } else if (st.screen === 'atlas') {
          sim.loadPlate(st.plateId, st.modeId, 'playing');
        }
        return;
      }

      if (code === 'KeyR') {
        ev.preventDefault();
        sim.loadPlate(st.plateId, st.modeId, 'playing');
        return;
      }

      if (st.screen !== 'playing') return;

      if (code === 'KeyQ') {
        ev.preventDefault();
        sim.usePaperKnife(st.hoverTile);
        return;
      }

      if (code === 'KeyE') {
        ev.preventDefault();
        sim.useLeadBridge(st.hoverTile);
        return;
      }

      if (code === 'KeyF') {
        ev.preventDefault();
        sim.useQuoinKey();
        return;
      }

      if (code === 'Space') {
        ev.preventDefault();
        sim.useStampRecall();
        return;
      }

      const dir = dirMap[code];
      if (dir) {
        ev.preventDefault();
        const exists = st.heldDirs.some(function (d) { return d.code === code; });
        if (!exists) {
          st.heldDirs.push({ code: code, dc: dir.dc, dr: dir.dr });
        }
        sim.queueDirection(dir.dc, dir.dr);
      }
    }

    function handleKeyUp(ev) {
      const code = ev.code;
      const st = sim.state;
      for (let i = st.heldDirs.length - 1; i >= 0; i--) {
        if (st.heldDirs[i].code === code) {
          st.heldDirs.splice(i, 1);
        }
      }
    }

    function handleMouseMove(ev) {
      const pt = canvasPointFromEvent(ev);
      const hit = findHitButton(pt.x, pt.y);
      sim.state.hoveredUiId = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'default';

      if (sim.state.screen === 'playing' && !hit) {
        sim.state.hoverTile = tileFromCanvasPoint(pt.x, pt.y);
        if (sim.state.hoverTile) canvas.style.cursor = 'crosshair';
      } else {
        sim.state.hoverTile = null;
      }
    }

    function handleMouseDown(ev) {
      const pt = canvasPointFromEvent(ev);
      const isRight = ev.button === 2;
      const hit = findHitButton(pt.x, pt.y);

      if (hit && !isRight) {
        ev.preventDefault();
        hit.onClick();
        return;
      }

      if (sim.state.screen === 'playing') {
        const tile = tileFromCanvasPoint(pt.x, pt.y);
        if (tile) {
          ev.preventDefault();
          sim.commandMouseTileClick(tile.c, tile.r, isRight);
        }
      }
    }

    function handleContextMenu(ev) {
      ev.preventDefault();
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('contextmenu', handleContextMenu);

    return function detach() {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('contextmenu', handleContextMenu);
    };
  }

  root.InputController = {
    attachInputController: attachInputController
  };
})(window);
