(() => {
  'use strict';

  // ============================================================================
  // 1. CONFIGURATION & CONSTANTS
  // ============================================================================
  const CONFIG = {
    WIDTH: 1280,
    HEIGHT: 720,
    ARENA_PADDING: 24,
    GRID_SIZE: 40,
    TOTAL_LAPS: 3,
    MAX_DT: 0.05,
    PLAYER: {
      RADIUS: 15,
      ACCELERATION: 780,
      REVERSE_ACCEL: 460,
      MAX_SPEED: 430,
      TURN_SPEED: 4.1,
      LINEAR_DAMPING: 2.4,
      WALL_RESTITUTION: 0.35,
      TRAIL_LENGTH: 22
    },
    COLORS: {
      BG: '#050916',
      GRID: 'rgba(34, 211, 238, 0.07)',
      GRID_MAJOR: 'rgba(34, 211, 238, 0.14)',
      TRACK_FILL: 'rgba(13, 25, 54, 0.72)',
      TRACK_EDGE: 'rgba(34, 211, 238, 0.42)',
      WALL_FILL: '#0c1631',
      WALL_BORDER: '#22d3ee',
      WALL_ACCENT: '#f43f98',
      START_GATE: '#34d399',
      CP_NEXT: '#fbbf24',
      CP_DONE: '#34d399',
      CP_IDLE: 'rgba(148, 163, 184, 0.45)',
      PLAYER_PRIMARY: '#22d3ee',
      PLAYER_CORE: '#ffffff',
      PLAYER_THRUST: '#f43f98'
    }
  };

  const GAME_MODES = {
    START: 'START',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED'
  };

  // ============================================================================
  // 2. ARENA LEVEL DEFINITIONS (Single-Screen Futuristic Circuits)
  // ============================================================================
  const LEVELS = [
    {
      id: 1,
      code: 'SECTOR 01',
      name: 'Neon Circuit Alpha',
      difficulty: 'Standard',
      diffClass: 'diff-standard',
      description: 'Wide high-speed cyber oval with twin chicanes and a cross-arena portal link.',
      accent: '#22d3ee',
      trackPath: [
        { x: 135, y: 115 },
        { x: 1145, y: 115 },
        { x: 1145, y: 605 },
        { x: 135, y: 605 }
      ],
      trackWidth: 160,
      start: { x: 560, y: 605, angle: 0 },
      finishGate: { x: 640, y: 515, w: 16, h: 181, orientation: 'vertical' },
      walls: [
        { x: 260, y: 205, w: 760, h: 310, style: 'core' },
        { x: 420, y: 24, w: 36, h: 65, style: 'pylon' },
        { x: 824, y: 24, w: 36, h: 65, style: 'pylon' }
      ],
      checkpoints: [
        { id: 1, x: 1145, y: 360, r: 34 },
        { id: 2, x: 640, y: 115, r: 34 },
        { id: 3, x: 135, y: 360, r: 34 },
        { id: 4, x: 360, y: 605, r: 34 }
      ],
      portals: [
        { id: 'A1', pairId: 'A2', x: 960, y: 605, r: 26, color: '#22d3ee' },
        { id: 'A2', pairId: 'A1', x: 320, y: 115, r: 26, color: '#f43f98' }
      ]
    },
    {
      id: 2,
      code: 'SECTOR 02',
      name: 'Quantum Split',
      difficulty: 'Tactical',
      diffClass: 'diff-tactical',
      description: 'Twin-chamber arena split by a central energy spine and dual quantum portals.',
      accent: '#fbbf24',
      trackPath: [
        { x: 115, y: 100 },
        { x: 640, y: 100 },
        { x: 640, y: 620 },
        { x: 1165, y: 620 },
        { x: 1165, y: 100 },
        { x: 640, y: 100 },
        { x: 640, y: 620 },
        { x: 115, y: 620 }
      ],
      trackWidth: 145,
      start: { x: 115, y: 530, angle: -Math.PI / 2 },
      finishGate: { x: 24, y: 452, w: 186, h: 16, orientation: 'horizontal' },
      walls: [
        { x: 210, y: 175, w: 330, h: 370, style: 'core' },
        { x: 740, y: 175, w: 330, h: 370, style: 'core' },
        { x: 622, y: 24, w: 36, h: 135, style: 'pylon' },
        { x: 622, y: 561, w: 36, h: 135, style: 'pylon' }
      ],
      checkpoints: [
        { id: 1, x: 375, y: 100, r: 32 },
        { id: 2, x: 640, y: 360, r: 34 },
        { id: 3, x: 905, y: 100, r: 32 },
        { id: 4, x: 905, y: 620, r: 32 }
      ],
      portals: [
        { id: 'A1', pairId: 'A2', x: 1165, y: 360, r: 26, color: '#22d3ee' },
        { id: 'A2', pairId: 'A1', x: 640, y: 225, r: 26, color: '#22d3ee' },
        { id: 'B1', pairId: 'B2', x: 640, y: 495, r: 26, color: '#a855f7' },
        { id: 'B2', pairId: 'B1', x: 115, y: 620, r: 26, color: '#a855f7' }
      ]
    },
    {
      id: 3,
      code: 'SECTOR 03',
      name: 'Hypercore Labyrinth',
      difficulty: 'Extreme',
      diffClass: 'diff-extreme',
      description: 'Precision multi-corridor grid around the Hypercore monolith with 4 portal nodes.',
      accent: '#f43f98',
      trackPath: [
        { x: 105, y: 88 },
        { x: 512, y: 88 },
        { x: 512, y: 632 },
        { x: 768, y: 632 },
        { x: 768, y: 88 },
        { x: 1175, y: 88 },
        { x: 1175, y: 632 },
        { x: 105, y: 632 }
      ],
      trackWidth: 120,
      start: { x: 105, y: 530, angle: -Math.PI / 2 },
      finishGate: { x: 24, y: 455, w: 166, h: 16, orientation: 'horizontal' },
      walls: [
        { x: 190, y: 150, w: 260, h: 150, style: 'core' },
        { x: 190, y: 420, w: 260, h: 150, style: 'core' },
        { x: 575, y: 245, w: 130, h: 230, style: 'monolith' },
        { x: 830, y: 150, w: 260, h: 150, style: 'core' },
        { x: 830, y: 420, w: 260, h: 150, style: 'core' },
        { x: 624, y: 24, w: 32, h: 95, style: 'pylon' },
        { x: 624, y: 601, w: 32, h: 95, style: 'pylon' }
      ],
      checkpoints: [
        { id: 1, x: 105, y: 88, r: 30 },
        { id: 2, x: 512, y: 185, r: 30 },
        { id: 3, x: 768, y: 535, r: 30 },
        { id: 4, x: 1175, y: 360, r: 30 },
        { id: 5, x: 512, y: 632, r: 30 }
      ],
      portals: [
        { id: 'A1', pairId: 'A2', x: 320, y: 360, r: 24, color: '#22d3ee' },
        { id: 'A2', pairId: 'A1', x: 960, y: 88, r: 24, color: '#22d3ee' },
        { id: 'B1', pairId: 'B2', x: 960, y: 360, r: 24, color: '#f43f98' },
        { id: 'B2', pairId: 'B1', x: 320, y: 632, r: 24, color: '#f43f98' }
      ]
    }
  ];

  // ============================================================================
  // 3. GAME STATE & PLAYER STATE
  // ============================================================================
  const gameState = {
    mode: GAME_MODES.START,
    selectedLevelIndex: 0,
    currentLevel: LEVELS[0],
    elapsedTime: 0,
    animTime: 0,
    lap: 1,
    totalLaps: CONFIG.TOTAL_LAPS,
    nextCheckpointIndex: 0,
    keys: Object.create(null),
    lastCollisionTime: -1,
    activePortalId: null
  };

  const playerState = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    speed: 0,
    radius: CONFIG.PLAYER.RADIUS,
    thrusting: false,
    reversing: false,
    trail: [],
    portalCooldown: 0
  };

  function resetPlayerToStart(level) {
    playerState.x = level.start.x;
    playerState.y = level.start.y;
    playerState.vx = 0;
    playerState.vy = 0;
    playerState.angle = level.start.angle;
    playerState.speed = 0;
    playerState.thrusting = false;
    playerState.reversing = false;
    playerState.trail = [];
    playerState.portalCooldown = 0;

    gameState.elapsedTime = 0;
    gameState.lap = 1;
    gameState.nextCheckpointIndex = 0;
    gameState.lastCollisionTime = -1;
    gameState.activePortalId = null;
  }

  // ============================================================================
  // 4. COLLISION SYSTEM
  // ============================================================================
  const CollisionSystem = {
    clamp(val, min, max) {
      return Math.max(min, Math.min(max, val));
    },

    circleIntersectsCircle(ax, ay, ar, bx, by, br) {
      const dx = ax - bx;
      const dy = ay - by;
      const sumR = ar + br;
      return dx * dx + dy * dy <= sumR * sumR;
    },

    circleIntersectsRect(cx, cy, cr, rect) {
      const closestX = this.clamp(cx, rect.x, rect.x + rect.w);
      const closestY = this.clamp(cy, rect.y, rect.y + rect.h);
      const dx = cx - closestX;
      const dy = cy - closestY;
      return dx * dx + dy * dy < cr * cr;
    },

    resolveArenaBounds(player) {
      const minX = CONFIG.ARENA_PADDING + player.radius;
      const maxX = CONFIG.WIDTH - CONFIG.ARENA_PADDING - player.radius;
      const minY = CONFIG.ARENA_PADDING + player.radius;
      const maxY = CONFIG.HEIGHT - CONFIG.ARENA_PADDING - player.radius;
      let collided = false;

      if (player.x < minX) {
        player.x = minX;
        player.vx = Math.abs(player.vx) * CONFIG.PLAYER.WALL_RESTITUTION;
        collided = true;
      } else if (player.x > maxX) {
        player.x = maxX;
        player.vx = -Math.abs(player.vx) * CONFIG.PLAYER.WALL_RESTITUTION;
        collided = true;
      }

      if (player.y < minY) {
        player.y = minY;
        player.vy = Math.abs(player.vy) * CONFIG.PLAYER.WALL_RESTITUTION;
        collided = true;
      } else if (player.y > maxY) {
        player.y = maxY;
        player.vy = -Math.abs(player.vy) * CONFIG.PLAYER.WALL_RESTITUTION;
        collided = true;
      }

      return collided;
    },

    resolveWallRect(player, rect) {
      const closestX = this.clamp(player.x, rect.x, rect.x + rect.w);
      const closestY = this.clamp(player.y, rect.y, rect.y + rect.h);
      let dx = player.x - closestX;
      let dy = player.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq >= player.radius * player.radius) {
        return false;
      }

      let nx = 0;
      let ny = 0;
      let penetration = 0;

      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        ny = dy / dist;
        penetration = player.radius - dist;
      } else {
        // Center is inside the rect: push out through the nearest face
        const leftPen = player.x - rect.x;
        const rightPen = rect.x + rect.w - player.x;
        const topPen = player.y - rect.y;
        const bottomPen = rect.y + rect.h - player.y;
        const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

        if (minPen === leftPen) {
          nx = -1;
          penetration = leftPen + player.radius;
        } else if (minPen === rightPen) {
          nx = 1;
          penetration = rightPen + player.radius;
        } else if (minPen === topPen) {
          ny = -1;
          penetration = topPen + player.radius;
        } else {
          ny = 1;
          penetration = bottomPen + player.radius;
        }
      }

      player.x += nx * penetration;
      player.y += ny * penetration;

      const normalVel = player.vx * nx + player.vy * ny;
      if (normalVel < 0) {
        const impulse = -(1 + CONFIG.PLAYER.WALL_RESTITUTION) * normalVel;
        player.vx += impulse * nx;
        player.vy += impulse * ny;
      }

      return true;
    },

    resolveAll(player, level) {
      let hitWall = this.resolveArenaBounds(player);

      for (let i = 0; i < level.walls.length; i++) {
        if (this.resolveWallRect(player, level.walls[i])) {
          hitWall = true;
        }
      }

      if (hitWall) {
        gameState.lastCollisionTime = gameState.animTime;
      }

      // Checkpoint trigger check
      const targetCp = level.checkpoints[gameState.nextCheckpointIndex];
      if (targetCp && this.circleIntersectsCircle(player.x, player.y, player.radius, targetCp.x, targetCp.y, targetCp.r)) {
        gameState.nextCheckpointIndex++;
      }

      // Finish gate check when all checkpoints in current lap are cleared
      if (
        gameState.nextCheckpointIndex >= level.checkpoints.length &&
        this.circleIntersectsRect(player.x, player.y, player.radius, level.finishGate)
      ) {
        gameState.nextCheckpointIndex = 0;
        gameState.lap = gameState.lap < gameState.totalLaps ? gameState.lap + 1 : 1;
      }

      // Portal location proximity check (hooked for Phase 2+ portal mechanics)
      let insidePortal = null;
      for (let i = 0; i < level.portals.length; i++) {
        const portal = level.portals[i];
        if (this.circleIntersectsCircle(player.x, player.y, player.radius, portal.x, portal.y, portal.r)) {
          insidePortal = portal.id;
          break;
        }
      }
      gameState.activePortalId = insidePortal;
    }
  };

  // ============================================================================
  // 5. DOM REFERENCES & UI CONTROLLERS
  // ============================================================================
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const ui = {
    hudBar: document.getElementById('hudBar'),
    hudLevelName: document.getElementById('hudLevelName'),
    hudCheckpoints: document.getElementById('hudCheckpoints'),
    hudLap: document.getElementById('hudLap'),
    hudTimer: document.getElementById('hudTimer'),
    hudSpeed: document.getElementById('hudSpeed'),
    startScreen: document.getElementById('startScreen'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    levelGrid: document.getElementById('levelGrid'),
    selectedLevelSummary: document.getElementById('selectedLevelSummary'),
    playBtn: document.getElementById('playBtn'),
    menuBtn: document.getElementById('menuBtn'),
    resetBtn: document.getElementById('resetBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    quitToMenuBtn: document.getElementById('quitToMenuBtn')
  };

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const centis = Math.floor((seconds * 100) % 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
  }

  function drawLevelPreview(previewCanvas, level) {
    const pctx = previewCanvas.getContext('2d');
    const w = previewCanvas.width;
    const h = previewCanvas.height;
    const sx = w / CONFIG.WIDTH;
    const sy = h / CONFIG.HEIGHT;

    pctx.clearRect(0, 0, w, h);
    pctx.fillStyle = '#050a18';
    pctx.fillRect(0, 0, w, h);

    // Subtle track path
    pctx.save();
    pctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
    pctx.lineWidth = level.trackWidth * sx * 0.55;
    pctx.lineJoin = 'round';
    pctx.lineCap = 'round';
    pctx.beginPath();
    level.trackPath.forEach((pt, idx) => {
      if (idx === 0) pctx.moveTo(pt.x * sx, pt.y * sy);
      else pctx.lineTo(pt.x * sx, pt.y * sy);
    });
    pctx.closePath();
    pctx.stroke();
    pctx.restore();

    // Arena border
    pctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    pctx.lineWidth = 1.5;
    pctx.strokeRect(
      CONFIG.ARENA_PADDING * sx,
      CONFIG.ARENA_PADDING * sy,
      (CONFIG.WIDTH - CONFIG.ARENA_PADDING * 2) * sx,
      (CONFIG.HEIGHT - CONFIG.ARENA_PADDING * 2) * sy
    );

    // Walls
    level.walls.forEach((wall) => {
      pctx.fillStyle = '#112248';
      pctx.strokeStyle = level.accent;
      pctx.lineWidth = 1.2;
      pctx.fillRect(wall.x * sx, wall.y * sy, wall.w * sx, wall.h * sy);
      pctx.strokeRect(wall.x * sx, wall.y * sy, wall.w * sx, wall.h * sy);
    });

    // Checkpoints
    level.checkpoints.forEach((cp) => {
      pctx.fillStyle = '#fbbf24';
      pctx.beginPath();
      pctx.arc(cp.x * sx, cp.y * sy, 3, 0, Math.PI * 2);
      pctx.fill();
    });

    // Portals
    level.portals.forEach((portal) => {
      pctx.strokeStyle = portal.color;
      pctx.lineWidth = 1.8;
      pctx.beginPath();
      pctx.arc(portal.x * sx, portal.y * sy, 4.2, 0, Math.PI * 2);
      pctx.stroke();
    });

    // Start marker
    pctx.fillStyle = '#34d399';
    pctx.beginPath();
    pctx.arc(level.start.x * sx, level.start.y * sy, 4, 0, Math.PI * 2);
    pctx.fill();
  }

  function buildLevelSelector() {
    ui.levelGrid.innerHTML = '';

    LEVELS.forEach((level, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `level-card${index === gameState.selectedLevelIndex ? ' selected' : ''}`;
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', String(index === gameState.selectedLevelIndex));

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-code">${level.code}</span>
          <span class="level-diff ${level.diffClass}">${level.difficulty}</span>
        </div>
        <canvas class="level-preview-canvas" width="256" height="144"></canvas>
        <div class="level-name">${level.name}</div>
        <div class="level-desc">${level.description}</div>
        <div class="level-specs">
          <span>CP: ${level.checkpoints.length}</span>
          <span>PORTALS: ${level.portals.length / 2} PAIR${level.portals.length > 2 ? 'S' : ''}</span>
          <span>WALLS: ${level.walls.length}</span>
        </div>
      `;

      const previewCanvas = card.querySelector('.level-preview-canvas');
      drawLevelPreview(previewCanvas, level);

      card.addEventListener('click', () => selectLevel(index));
      ui.levelGrid.appendChild(card);
    });

    updateSelectedLevelUI();
  }

  function updateSelectedLevelUI() {
    const cards = ui.levelGrid.querySelectorAll('.level-card');
    cards.forEach((card, idx) => {
      const isSelected = idx === gameState.selectedLevelIndex;
      card.classList.toggle('selected', isSelected);
      card.setAttribute('aria-selected', String(isSelected));
    });

    const selected = LEVELS[gameState.selectedLevelIndex];
    ui.selectedLevelSummary.textContent = `${selected.code} // ${selected.name.toUpperCase()}`;
  }

  function selectLevel(index) {
    gameState.selectedLevelIndex = index;
    gameState.currentLevel = LEVELS[index];
    resetPlayerToStart(gameState.currentLevel);
    updateSelectedLevelUI();
  }

  function startGame() {
    gameState.currentLevel = LEVELS[gameState.selectedLevelIndex];
    resetPlayerToStart(gameState.currentLevel);
    gameState.mode = GAME_MODES.PLAYING;

    ui.startScreen.classList.add('hidden');
    ui.pauseOverlay.classList.add('hidden');
    ui.hudBar.classList.remove('hidden');
    updateHUD();
  }

  function returnToStartScreen() {
    gameState.mode = GAME_MODES.START;
    ui.pauseOverlay.classList.add('hidden');
    ui.hudBar.classList.add('hidden');
    ui.startScreen.classList.remove('hidden');
    resetPlayerToStart(gameState.currentLevel);
  }

  function togglePause() {
    if (gameState.mode === GAME_MODES.PLAYING) {
      gameState.mode = GAME_MODES.PAUSED;
      ui.pauseOverlay.classList.remove('hidden');
    } else if (gameState.mode === GAME_MODES.PAUSED) {
      gameState.mode = GAME_MODES.PLAYING;
      ui.pauseOverlay.classList.add('hidden');
    }
  }

  function updateHUD() {
    const level = gameState.currentLevel;
    ui.hudLevelName.textContent = `${level.code} // ${level.name.toUpperCase()}`;
    ui.hudCheckpoints.textContent = `${gameState.nextCheckpointIndex} / ${level.checkpoints.length}`;
    ui.hudLap.textContent = `${gameState.lap} / ${gameState.totalLaps}`;
    ui.hudTimer.textContent = formatTime(gameState.elapsedTime);
    ui.hudSpeed.textContent = `${String(Math.round(playerState.speed)).padStart(3, '0')} u/s`;
  }

  // ============================================================================
  // 6. INPUT HANDLING
  // ============================================================================
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    gameState.keys[code] = true;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'Escape') {
      if (gameState.mode === GAME_MODES.PLAYING || gameState.mode === GAME_MODES.PAUSED) {
        togglePause();
      }
    } else if (code === 'KeyR' && gameState.mode === GAME_MODES.PLAYING) {
      resetPlayerToStart(gameState.currentLevel);
      updateHUD();
    } else if (code === 'Enter' && gameState.mode === GAME_MODES.START) {
      startGame();
    }
  });

  window.addEventListener('keyup', (e) => {
    gameState.keys[e.code] = false;
  });

  window.addEventListener('blur', () => {
    Object.keys(gameState.keys).forEach((k) => {
      gameState.keys[k] = false;
    });
  });

  ui.playBtn.addEventListener('click', startGame);
  ui.menuBtn.addEventListener('click', returnToStartScreen);
  ui.resetBtn.addEventListener('click', () => {
    resetPlayerToStart(gameState.currentLevel);
    updateHUD();
  });
  ui.resumeBtn.addEventListener('click', togglePause);
  ui.quitToMenuBtn.addEventListener('click', returnToStartScreen);

  // ============================================================================
  // 7. UPDATE & PHYSICS LOOP
  // ============================================================================
  function updatePlayer(dt) {
    const keys = gameState.keys;
    const up = keys.KeyW || keys.ArrowUp;
    const down = keys.KeyS || keys.ArrowDown;
    const left = keys.KeyA || keys.ArrowLeft;
    const right = keys.KeyD || keys.ArrowRight;

    const turnInput = (right ? 1 : 0) - (left ? 1 : 0);
    playerState.angle += turnInput * CONFIG.PLAYER.TURN_SPEED * dt;

    const dirX = Math.cos(playerState.angle);
    const dirY = Math.sin(playerState.angle);

    playerState.thrusting = Boolean(up);
    playerState.reversing = Boolean(down && !up);

    if (up) {
      playerState.vx += dirX * CONFIG.PLAYER.ACCELERATION * dt;
      playerState.vy += dirY * CONFIG.PLAYER.ACCELERATION * dt;
    } else if (down) {
      playerState.vx -= dirX * CONFIG.PLAYER.REVERSE_ACCEL * dt;
      playerState.vy -= dirY * CONFIG.PLAYER.REVERSE_ACCEL * dt;
    }

    // Exponential velocity damping for crisp arcade control
    const damping = Math.exp(-CONFIG.PLAYER.LINEAR_DAMPING * dt);
    playerState.vx *= damping;
    playerState.vy *= damping;

    // Clamp max velocity
    const rawSpeed = Math.hypot(playerState.vx, playerState.vy);
    if (rawSpeed > CONFIG.PLAYER.MAX_SPEED) {
      const scale = CONFIG.PLAYER.MAX_SPEED / rawSpeed;
      playerState.vx *= scale;
      playerState.vy *= scale;
    }

    playerState.x += playerState.vx * dt;
    playerState.y += playerState.vy * dt;

    CollisionSystem.resolveAll(playerState, gameState.currentLevel);

    playerState.speed = Math.hypot(playerState.vx, playerState.vy);

    // Record neon thruster trail
    playerState.trail.push({ x: playerState.x, y: playerState.y });
    if (playerState.trail.length > CONFIG.PLAYER.TRAIL_LENGTH) {
      playerState.trail.shift();
    }
  }

  function update(dt) {
    gameState.animTime += dt;

    if (gameState.mode !== GAME_MODES.PLAYING) {
      return;
    }

    gameState.elapsedTime += dt;
    updatePlayer(dt);
    updateHUD();
  }

  // ============================================================================
  // 8. CANVAS RENDERING SYSTEM
  // ============================================================================
  function renderBackgroundGrid() {
    ctx.fillStyle = CONFIG.COLORS.BG;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Subtle radial arena glow
    const bgGrad = ctx.createRadialGradient(
      CONFIG.WIDTH * 0.5,
      CONFIG.HEIGHT * 0.5,
      60,
      CONFIG.WIDTH * 0.5,
      CONFIG.HEIGHT * 0.5,
      760
    );
    bgGrad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    bgGrad.addColorStop(1, 'rgba(5, 9, 22, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Cyber grid lines
    ctx.lineWidth = 1;
    for (let x = 0; x <= CONFIG.WIDTH; x += CONFIG.GRID_SIZE) {
      ctx.strokeStyle = x % 160 === 0 ? CONFIG.COLORS.GRID_MAJOR : CONFIG.COLORS.GRID;
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, CONFIG.HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += CONFIG.GRID_SIZE) {
      ctx.strokeStyle = y % 160 === 0 ? CONFIG.COLORS.GRID_MAJOR : CONFIG.COLORS.GRID;
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(CONFIG.WIDTH, y + 0.5);
      ctx.stroke();
    }
  }

  function renderNeonTrack(level) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Outer neon track border glow
    ctx.shadowColor = level.accent;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = CONFIG.COLORS.TRACK_EDGE;
    ctx.lineWidth = level.trackWidth + 6;
    ctx.beginPath();
    level.trackPath.forEach((pt, i) => {
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.stroke();

    // Inner track asphalt/energy surface
    ctx.shadowBlur = 0;
    ctx.strokeStyle = CONFIG.COLORS.TRACK_FILL;
    ctx.lineWidth = level.trackWidth;
    ctx.stroke();

    // Dashed centerline guide
    ctx.setLineDash([18, 22]);
    ctx.lineDashOffset = -gameState.animTime * 48;
    ctx.strokeStyle = 'rgba(226, 240, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function renderArenaBoundary(level) {
    const pad = CONFIG.ARENA_PADDING;
    const w = CONFIG.WIDTH - pad * 2;
    const h = CONFIG.HEIGHT - pad * 2;

    const recentlyHit = gameState.animTime - gameState.lastCollisionTime < 0.16;

    ctx.save();
    ctx.strokeStyle = recentlyHit ? '#f43f98' : level.accent;
    ctx.shadowColor = recentlyHit ? '#f43f98' : level.accent;
    ctx.shadowBlur = recentlyHit ? 20 : 12;
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, w, h);

    // Corner brackets
    const b = 18;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#eef6ff';
    const corners = [
      [pad, pad, 1, 1],
      [pad + w, pad, -1, 1],
      [pad, pad + h, 1, -1],
      [pad + w, pad + h, -1, -1]
    ];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * b);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * b, cy);
      ctx.stroke();
    });
    ctx.restore();
  }

  function renderWalls(level) {
    level.walls.forEach((wall) => {
      const borderColor =
        wall.style === 'monolith'
          ? '#f43f98'
          : wall.style === 'pylon'
            ? '#fbbf24'
            : level.accent;

      ctx.save();
      ctx.fillStyle = CONFIG.COLORS.WALL_FILL;
      ctx.shadowColor = borderColor;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 2.5;

      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);

      // Subtle inner tech bevel
      ctx.shadowBlur = 0;
      if (wall.w > 48 && wall.h > 48) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(wall.x + 8, wall.y + 8, wall.w - 16, wall.h - 16);
      }
      ctx.restore();
    });
  }

  function renderStartAndFinish(level) {
    const gate = level.finishGate;
    ctx.save();

    // Checkered laser finish line
    const cell = 16;
    const cols = Math.max(1, Math.floor(gate.w / cell));
    const rows = Math.max(1, Math.floor(gate.h / cell));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const light = (r + c) % 2 === 0;
        ctx.fillStyle = light ? 'rgba(52, 211, 153, 0.78)' : 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(
          gate.x + (c * gate.w) / cols,
          gate.y + (r * gate.h) / rows,
          gate.w / cols,
          gate.h / rows
        );
      }
    }

    ctx.strokeStyle = CONFIG.COLORS.START_GATE;
    ctx.shadowColor = CONFIG.COLORS.START_GATE;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2;
    ctx.strokeRect(gate.x, gate.y, gate.w, gate.h);

    // Starting grid pad
    const { x, y, angle } = level.start;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.shadowBlur = 10;
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-24, -18, 48, 36);

    // Launch direction chevron
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(20, 0);
    ctx.lineTo(10, 8);
    ctx.stroke();

    ctx.restore();
  }

  function renderCheckpoints(level) {
    level.checkpoints.forEach((cp, index) => {
      const isDone = index < gameState.nextCheckpointIndex;
      const isNext = index === gameState.nextCheckpointIndex;
      const color = isDone
        ? CONFIG.COLORS.CP_DONE
        : isNext
          ? CONFIG.COLORS.CP_NEXT
          : CONFIG.COLORS.CP_IDLE;

      const pulse = isNext ? 1 + Math.sin(gameState.animTime * 6) * 0.1 : 1;

      ctx.save();
      ctx.translate(cp.x, cp.y);

      // Outer ring
      ctx.strokeStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = isNext ? 18 : isDone ? 10 : 0;
      ctx.lineWidth = isNext ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, cp.r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Inner dashed ring
      ctx.setLineDash([6, 6]);
      ctx.rotate(gameState.animTime * (isNext ? 1.4 : 0.4));
      ctx.beginPath();
      ctx.arc(0, 0, cp.r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Label
      ctx.save();
      ctx.fillStyle = color;
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`C${cp.id}`, cp.x, cp.y);
      ctx.restore();
    });
  }

  function renderPortals(level) {
    // Draw subtle link lines between paired portals
    const drawnPairs = new Set();
    level.portals.forEach((portal) => {
      const pairKey = [portal.id, portal.pairId].sort().join('-');
      if (drawnPairs.has(pairKey)) return;
      drawnPairs.add(pairKey);

      const target = level.portals.find((p) => p.id === portal.pairId);
      if (!target) return;

      ctx.save();
      ctx.setLineDash([4, 10]);
      ctx.lineDashOffset = -gameState.animTime * 35;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(portal.x, portal.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    });

    // Draw portal rings
    level.portals.forEach((portal) => {
      const isHovered = gameState.activePortalId === portal.id;
      const rot = gameState.animTime * 2.6;

      ctx.save();
      ctx.translate(portal.x, portal.y);

      // Vortex core gradient
      const core = ctx.createRadialGradient(0, 0, 2, 0, 0, portal.r);
      core.addColorStop(0, '#ffffff');
      core.addColorStop(0.35, portal.color);
      core.addColorStop(1, 'rgba(5, 9, 22, 0)');
      ctx.fillStyle = core;
      ctx.globalAlpha = isHovered ? 0.95 : 0.65;
      ctx.beginPath();
      ctx.arc(0, 0, portal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Rotating segmented energy ring
      ctx.rotate(rot);
      ctx.strokeStyle = portal.color;
      ctx.shadowColor = portal.color;
      ctx.shadowBlur = isHovered ? 24 : 16;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const startA = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r, startA, startA + 1.25);
        ctx.stroke();
      }
      ctx.restore();

      // Portal ID tag
      ctx.save();
      ctx.fillStyle = '#eef6ff';
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(portal.id, portal.x, portal.y - portal.r - 8);
      ctx.restore();
    });
  }

  function renderPlayer() {
    // Thruster trail
    if (playerState.trail.length > 1) {
      for (let i = 1; i < playerState.trail.length; i++) {
        const prev = playerState.trail[i - 1];
        const curr = playerState.trail[i];
        const alpha = (i / playerState.trail.length) * 0.45;
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
        ctx.lineWidth = (i / playerState.trail.length) * 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
    }

    ctx.save();
    ctx.translate(playerState.x, playerState.y);
    ctx.rotate(playerState.angle);

    // Thruster flame
    if (playerState.thrusting) {
      const flameLen = 14 + Math.sin(gameState.animTime * 45) * 4;
      ctx.fillStyle = CONFIG.COLORS.PLAYER_THRUST;
      ctx.shadowColor = CONFIG.COLORS.PLAYER_THRUST;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(-11, -5);
      ctx.lineTo(-11 - flameLen, 0);
      ctx.lineTo(-11, 5);
      ctx.closePath();
      ctx.fill();
    }

    // Racer craft hull
    ctx.shadowColor = CONFIG.COLORS.PLAYER_PRIMARY;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#0f274a';
    ctx.strokeStyle = CONFIG.COLORS.PLAYER_PRIMARY;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-13, -11);
    ctx.lineTo(-8, 0);
    ctx.lineTo(-13, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Canopy core
    ctx.shadowBlur = 0;
    ctx.fillStyle = CONFIG.COLORS.PLAYER_CORE;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function render() {
    const level = gameState.currentLevel;
    renderBackgroundGrid();
    renderNeonTrack(level);
    renderArenaBoundary(level);
    renderStartAndFinish(level);
    renderWalls(level);
    renderCheckpoints(level);
    renderPortals(level);
    renderPlayer();
  }

  // ============================================================================
  // 9. MAIN GAME LOOP & INITIALIZATION
  // ============================================================================
  let lastTimestamp = 0;

  function gameLoop(timestamp) {
    if (!lastTimestamp) {
      lastTimestamp = timestamp;
    }
    const dt = Math.min((timestamp - lastTimestamp) / 1000, CONFIG.MAX_DT);
    lastTimestamp = timestamp;

    update(dt);
    render();

    window.requestAnimationFrame(gameLoop);
  }

  function init() {
    selectLevel(0);
    buildLevelSelector();
    window.requestAnimationFrame(gameLoop);
  }

  init();
})();
