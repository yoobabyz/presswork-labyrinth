// Mechanical letterpress maze obstacles: Rotating Brass Quoin Turntables ([F] Quoin Key) and Patrolling Ink-Brayer Rollers.
(function (root) {
  'use strict';

  function findTurntable(maze, c, r) {
    if (!maze || !maze.turntables) return null;
    for (let i = 0; i < maze.turntables.length; i++) {
      if (maze.turntables[i].c === c && maze.turntables[i].r === r) {
        return maze.turntables[i];
      }
    }
    return null;
  }

  // A Brass Quoin Turntable allows travel only along its currently aligned axis (vertical N-S or horizontal E-W).
  function canEnterTurntable(maze, c, r, stepDc, stepDr) {
    const tt = findTurntable(maze, c, r);
    if (!tt) return true;
    if (tt.axis === 'vertical') return stepDr !== 0;
    return stepDc !== 0;
  }

  function canLeaveTurntable(maze, fromC, fromR, stepDc, stepDr) {
    const tt = findTurntable(maze, fromC, fromR);
    if (!tt) return true;
    if (tt.axis === 'vertical') return stepDr !== 0;
    return stepDc !== 0;
  }

  function rotateAllTurntables(maze) {
    if (!maze || !maze.turntables || maze.turntables.length === 0) return 0;
    for (let i = 0; i < maze.turntables.length; i++) {
      const tt = maze.turntables[i];
      tt.axis = tt.axis === 'vertical' ? 'horizontal' : 'vertical';
      tt.targetAngleRad += Math.PI * 0.5;
    }
    return maze.turntables.length;
  }

  function updateMechanisms(maze, dt) {
    if (!maze) return;
    if (maze.turntables) {
      for (let i = 0; i < maze.turntables.length; i++) {
        const tt = maze.turntables[i];
        tt.angleRad += (tt.targetAngleRad - tt.angleRad) * Math.min(1, dt * 16);
      }
    }
    if (maze.brayers) {
      for (let i = 0; i < maze.brayers.length; i++) {
        const b = maze.brayers[i];
        if (b.axis === 'horizontal') {
          b.x += b.dir * b.speed * dt;
          if (b.x >= b.c1) {
            b.x = b.c1;
            b.dir = -1;
          } else if (b.x <= b.c0) {
            b.x = b.c0;
            b.dir = 1;
          }
        } else {
          b.y += b.dir * b.speed * dt;
          if (b.y >= b.r1) {
            b.y = b.r1;
            b.dir = -1;
          } else if (b.y <= b.r0) {
            b.y = b.r0;
            b.dir = 1;
          }
        }
      }
    }
  }

  function checkBrayerCollision(maze, runnerX, runnerY) {
    if (!maze || !maze.brayers) return null;
    for (let i = 0; i < maze.brayers.length; i++) {
      const b = maze.brayers[i];
      if (Math.hypot(b.x - runnerX, b.y - runnerY) < 0.54) {
        return b;
      }
    }
    return null;
  }

  root.PressMechanisms = {
    findTurntable: findTurntable,
    canEnterTurntable: canEnterTurntable,
    canLeaveTurntable: canLeaveTurntable,
    rotateAllTurntables: rotateAllTurntables,
    updateMechanisms: updateMechanisms,
    checkBrayerCollision: checkBrayerCollision
  };
})(window);
