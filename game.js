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
    MAX_PARTICLES: 180,
    PLAYER: {
      RADIUS: 15,
      ACCELERATION: 880,
      BRAKE_DECEL: 1100,
      REVERSE_ACCEL: 460,
      MAX_SPEED: 450,
      MAX_REVERSE_SPEED: 190,
      TURN_ACCEL: 24,
      MAX_TURN_SPEED: 4.3,
      TURN_DAMPING: 11,
      LINEAR_DAMPING: 1.55,
      LATERAL_GRIP: 5.8,
      WALL_RESTITUTION: 0.35,
      OBSTACLE_RESTITUTION: 0.65,
      PORTAL_INTERACT_RADIUS: 16,
      PORTAL_TRIGGER_RATIO: 0.75,
      PORTAL_COOLDOWN: 0.85,
      TRAIL_LENGTH: 26,
      MAX_SHIELD: 100,
      HIT_INVULN_TIME: 0.75,
      SHIELD_REGEN_DELAY: 3.5,
      SHIELD_REGEN_RATE: 10
    },
    HAZARDS: {
      LASER_DAMAGE: 22,
      ROTATOR_DAMAGE: 18,
      ELECTRIC_DAMAGE: 25,
      WAVE_DAMAGE: 16,
      DANGER_ZONE_DAMAGE: 24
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
    PAUSED: 'PAUSED',
    COMPLETE: 'COMPLETE',
    FAILED: 'FAILED'
  };

  const PROGRESS_STORAGE_KEY = 'portal_racer_unlocked_level';

  function loadUnlockedLevel() {
    try {
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      const parsed = Number.parseInt(raw, 10);
      return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
    } catch (_) {
      return 1;
    }
  }

  function saveUnlockedLevel(levelId) {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, String(levelId));
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
  }

  // ============================================================================
  // 2. ARENA LEVEL DEFINITIONS (Single-Screen Futuristic Circuits)
  // ============================================================================
  const LEVELS = [
    {
      id: 1,
      code: 'SECTOR 01',
      name: 'Training Circuit Alpha',
      difficulty: 'Tutorial',
      diffClass: 'diff-standard',
      isTutorial: true,
      totalLaps: 1,
      description: 'Guided training: master thrust, steering, braking, checkpoints, 1 basic hazard, and Safe Portal S-IN.',
      accent: '#22d3ee',
      trackPath: [
        { x: 110, y: 110 },
        { x: 1145, y: 110 },
        { x: 1145, y: 615 },
        { x: 110, y: 615 }
      ],
      trackWidth: 160,
      routes: [
        {
          type: 'safe',
          label: 'SAFE TRAINING LOOP',
          labelPos: { x: 1145, y: 545 },
          color: '#22d3ee',
          points: [
            { x: 960, y: 615 },
            { x: 1145, y: 615 },
            { x: 1145, y: 215 }
          ]
        }
      ],
      start: { x: 175, y: 615, angle: 0 },
      finishGate: { x: 245, y: 530, w: 16, h: 166, orientation: 'vertical' },
      walls: [
        { x: 240, y: 205, w: 800, h: 310, style: 'core' }
      ],
      obstacles: [],
      checkpoints: [
        { id: 1, x: 960, y: 615, r: 34 },
        { id: 2, x: 210, y: 110, r: 34 }
      ],
      portals: [
        {
          id: 'S-IN',
          role: 'entrance',
          route: 'safe',
          targetId: 'DEST',
          x: 1145,
          y: 215,
          r: 28,
          color: '#22d3ee',
          speedMultiplier: 1.06,
          minExitSpeed: 240,
          dest: { x: 430, y: 110, angle: Math.PI }
        },
        {
          id: 'DEST',
          role: 'exit',
          x: 430,
          y: 110,
          r: 28,
          color: '#34d399',
          exitAngle: Math.PI
        }
      ],
      hazards: [
        {
          id: 'H1-TUTORIAL',
          type: 'dangerZone',
          shape: 'rect',
          x: 1095,
          y: 390,
          w: 100,
          h: 95,
          safeDuration: 2.2,
          warnDuration: 1.1,
          activeDuration: 1.2,
          phase: 0.1
        }
      ]
    },
    {
      id: 2,
      code: 'SECTOR 02',
      name: 'Quantum Split',
      difficulty: 'Tactical',
      diffClass: 'diff-tactical',
      objectiveMode: 'reachExitPortal',
      totalLaps: 1,
      description: 'Read competing moving lasers, twin rotators, and timed energy gates. Enter Risk or Safe portal to reach DEST.',
      accent: '#fbbf24',
      trackPath: [
        { x: 110, y: 108 },
        { x: 1170, y: 108 },
        { x: 1170, y: 615 },
        { x: 110, y: 615 }
      ],
      trackWidth: 145,
      routes: [
        {
          type: 'risky',
          label: 'RISK SHORTCUT',
          labelPos: { x: 480, y: 278 },
          color: '#f43f98',
          points: [
            { x: 480, y: 108 },
            { x: 480, y: 360 },
            { x: 945, y: 360 }
          ]
        },
        {
          type: 'safe',
          label: 'SAFE ROUTE',
          labelPos: { x: 1170, y: 245 },
          color: '#22d3ee',
          points: [
            { x: 480, y: 108 },
            { x: 1170, y: 108 },
            { x: 1170, y: 470 }
          ]
        }
      ],
      start: { x: 110, y: 525, angle: -Math.PI / 2 },
      finishGate: { x: 24, y: 445, w: 176, h: 16, orientation: 'horizontal' },
      walls: [
        { x: 200, y: 195, w: 220, h: 330, style: 'core' },
        { x: 540, y: 195, w: 360, h: 48, style: 'core' },
        { x: 540, y: 485, w: 360, h: 48, style: 'core' },
        { x: 1040, y: 195, w: 48, h: 330, style: 'pylon' }
      ],
      obstacles: [
        // Risky shortcut dense vault bumpers (5)
        { type: 'circle', x: 458, y: 392, r: 15, style: 'bumper' },
        { type: 'circle', x: 735, y: 270, r: 15, style: 'bumper' },
        { type: 'circle', x: 735, y: 452, r: 15, style: 'bumper' },
        { type: 'circle', x: 968, y: 276, r: 15, style: 'bumper' },
        { type: 'circle', x: 968, y: 444, r: 15, style: 'bumper' },
        // Safe route sparse pylon (1)
        { type: 'circle', x: 760, y: 108, r: 18, style: 'bumper' }
      ],
      checkpoints: [
        { id: 1, x: 110, y: 120, r: 34 },
        { id: 2, x: 480, y: 108, r: 34 }
      ],
      portals: [
        {
          id: 'R-IN',
          role: 'entrance',
          route: 'risky',
          targetId: 'DEST',
          x: 945,
          y: 360,
          r: 25,
          color: '#f43f98',
          speedMultiplier: 1.32,
          minExitSpeed: 310,
          dest: { x: 660, y: 615, angle: Math.PI }
        },
        {
          id: 'S-IN',
          role: 'entrance',
          route: 'safe',
          targetId: 'DEST',
          x: 1170,
          y: 470,
          r: 25,
          color: '#22d3ee',
          speedMultiplier: 1.08,
          minExitSpeed: 245,
          dest: { x: 660, y: 615, angle: Math.PI }
        },
        {
          id: 'DEST',
          role: 'exit',
          x: 660,
          y: 615,
          r: 30,
          color: '#34d399',
          exitAngle: Math.PI
        }
      ],
      hazards: [
        // 1. Opening straight moving laser
        {
          id: 'H2-LASER-ENTRY',
          type: 'movingLaser',
          ax: 30,
          ay: 250,
          bx: 194,
          by: 250,
          sweepX: 0,
          sweepY: 135,
          period: 2.5,
          phase: 0.0,
          thickness: 6
        },
        // 2. Top approach timed plasma zone (staggered with opening laser)
        {
          id: 'H2-ZONE-APPROACH',
          type: 'dangerZone',
          shape: 'rect',
          x: 235,
          y: 56,
          w: 120,
          h: 108,
          safeDuration: 1.65,
          warnDuration: 0.9,
          activeDuration: 1.1,
          phase: 0.2
        },
        // 3. Risky shortcut entry electric gate
        {
          id: 'H2-ELEC-ENTRY',
          type: 'electricBarrier',
          x1: 428,
          y1: 252,
          x2: 532,
          y2: 252,
          safeDuration: 1.35,
          warnDuration: 0.85,
          activeDuration: 1.1,
          phase: 0.0
        },
        // 4. Risky vault sweeping laser (competes with electric gate & Rotator A)
        {
          id: 'H2-LASER-VAULT-A',
          type: 'movingLaser',
          ax: 552,
          ay: 250,
          bx: 552,
          by: 478,
          sweepX: 195,
          sweepY: 0,
          period: 2.4,
          phase: 0.15,
          thickness: 6
        },
        // 5. Risky vault primary rotating barrier
        {
          id: 'H2-ROT-A',
          type: 'rotator',
          cx: 635,
          cy: 360,
          armCount: 3,
          armLength: 64,
          armWidth: 8,
          angularSpeed: 2.0,
          phase: 0.0
        },
        // 6. Central vault timed energy wave (bridges Rotator A and Rotator B)
        {
          id: 'H2-WAVE-VAULT',
          type: 'energyWave',
          cx: 735,
          cy: 360,
          minR: 14,
          maxR: 108,
          speed: 112,
          interval: 3.1,
          warnDuration: 0.75,
          phase: 0.45,
          thickness: 11
        },
        // 7. Risky vault counter-rotating barrier before R-IN
        {
          id: 'H2-ROT-B',
          type: 'rotator',
          cx: 835,
          cy: 360,
          armCount: 4,
          armLength: 62,
          armWidth: 8,
          angularSpeed: -1.85,
          phase: 0.35
        },
        // 8. Safe route timed electric barrier
        {
          id: 'H2-ELEC-SAFE',
          type: 'electricBarrier',
          x1: 930,
          y1: 30,
          x2: 930,
          y2: 188,
          safeDuration: 1.5,
          warnDuration: 0.85,
          activeDuration: 1.05,
          phase: 0.4
        },
        // 9. Safe route corner pulsing energy wave
        {
          id: 'H2-WAVE-SAFE',
          type: 'energyWave',
          cx: 1170,
          cy: 175,
          minR: 14,
          maxR: 98,
          speed: 96,
          interval: 3.4,
          warnDuration: 0.85,
          phase: 0.05,
          thickness: 12
        },
        // 10. Safe route sweeping moving laser above S-IN
        {
          id: 'H2-LASER-SAFE',
          type: 'movingLaser',
          ax: 1094,
          ay: 250,
          bx: 1250,
          by: 250,
          sweepX: 0,
          sweepY: 135,
          period: 2.7,
          phase: 0.45,
          thickness: 6
        },
        // 11. Lower exit corridor timed plasma zone
        {
          id: 'H2-ZONE-EXIT',
          type: 'dangerZone',
          shape: 'rect',
          x: 820,
          y: 564,
          w: 110,
          h: 102,
          safeDuration: 1.85,
          warnDuration: 0.9,
          activeDuration: 1.15,
          phase: 0.3
        }
      ]
    },
    {
      id: 3,
      code: 'SECTOR 03',
      name: 'Hypercore Labyrinth',
      difficulty: 'Extreme',
      diffClass: 'diff-extreme',
      routeChoiceMode: true,
      totalLaps: 1,
      description: 'Strategic split: brave the short vault (Hyperdrive + -2.5s) or take the longer outer loop (Aegis armor + grip).',
      accent: '#f43f98',
      trackPath: [
        { x: 105, y: 92 },
        { x: 1171, y: 92 },
        { x: 1171, y: 628 },
        { x: 105, y: 628 }
      ],
      trackWidth: 124,
      routes: [
        {
          type: 'risky',
          label: 'RISK SHORTCUT (+SPD / -2.5s)',
          labelPos: { x: 492, y: 185 },
          color: '#f43f98',
          points: [
            { x: 492, y: 92 },
            { x: 492, y: 360 },
            { x: 985, y: 360 }
          ]
        },
        {
          type: 'safe',
          label: 'SAFE ROUTE (+ARMOR / +GRIP)',
          labelPos: { x: 860, y: 46 },
          color: '#22d3ee',
          points: [
            { x: 492, y: 92 },
            { x: 1171, y: 92 },
            { x: 1171, y: 470 }
          ]
        }
      ],
      start: { x: 105, y: 530, angle: -Math.PI / 2 },
      finishGate: { x: 24, y: 455, w: 166, h: 16, orientation: 'horizontal' },
      walls: [
        { x: 190, y: 160, w: 240, h: 400, style: 'core' },
        { x: 555, y: 160, w: 495, h: 44, style: 'monolith' },
        { x: 555, y: 516, w: 495, h: 44, style: 'core' },
        { x: 1050, y: 160, w: 36, h: 400, style: 'pylon' }
      ],
      obstacles: [
        // Risky shortcut dense obstacles (5)
        { type: 'circle', x: 518, y: 448, r: 16, style: 'bumper' },
        { type: 'rect', x: 695, y: 230, w: 28, h: 48, style: 'barrier' },
        { type: 'rect', x: 695, y: 442, w: 28, h: 48, style: 'barrier' },
        { type: 'circle', x: 895, y: 256, r: 16, style: 'bumper' },
        { type: 'circle', x: 895, y: 464, r: 16, style: 'bumper' },
        // Safe route sparse obstacle (1)
        { type: 'circle', x: 830, y: 92, r: 17, style: 'bumper' }
      ],
      checkpoints: [
        { id: 1, x: 105, y: 95, r: 34, stage: 'shared' },
        { id: 2, x: 492, y: 92, r: 34, stage: 'shared' },
        { id: '3R', x: 492, y: 268, r: 46, route: 'risky', stage: 'branch' },
        { id: '4R', x: 920, y: 360, r: 36, route: 'risky', stage: 'branch' },
        { id: '3S', x: 990, y: 92, r: 48, route: 'safe', stage: 'branch' },
        { id: '4S', x: 1171, y: 310, r: 52, route: 'safe', stage: 'branch' },
        { id: 5, x: 105, y: 628, r: 40, stage: 'postPortal' }
      ],
      portals: [
        {
          id: 'R-IN',
          role: 'entrance',
          route: 'risky',
          targetId: 'DEST',
          x: 985,
          y: 360,
          r: 25,
          color: '#f43f98',
          speedMultiplier: 1.38,
          minExitSpeed: 360,
          dest: { x: 740, y: 628, angle: Math.PI },
          timed: {
            openDuration: 2.35,
            warnDuration: 0.75,
            closedDuration: 1.35,
            phase: 0.0
          },
          reward: {
            id: 'HYPERDRIVE',
            label: 'HYPERDRIVE +28% SPD / -2.5s',
            shieldBonus: 40,
            speedCapMultiplier: 1.28,
            accelMultiplier: 1.25,
            duration: 6.5,
            timeBonus: 2.5,
            color: '#f43f98'
          }
        },
        {
          id: 'S-IN',
          role: 'entrance',
          route: 'safe',
          targetId: 'DEST',
          x: 1171,
          y: 470,
          r: 25,
          color: '#22d3ee',
          speedMultiplier: 1.1,
          minExitSpeed: 245,
          dest: { x: 740, y: 628, angle: Math.PI },
          timed: {
            openDuration: 3.2,
            warnDuration: 0.85,
            closedDuration: 1.05,
            phase: 0.3
          },
          reward: {
            id: 'AEGIS',
            label: 'AEGIS +50% ARMOR & +28% GRIP',
            shieldBonus: 35,
            damageScale: 0.5,
            gripMultiplier: 1.28,
            duration: 7.0,
            timeBonus: 0,
            color: '#22d3ee'
          }
        },
        {
          id: 'DEST',
          role: 'exit',
          x: 740,
          y: 628,
          r: 28,
          color: '#34d399',
          exitAngle: Math.PI
        }
      ],
      hazards: [
        // Opening lane moving laser
        {
          id: 'H3-LASER-OPEN',
          type: 'movingLaser',
          ax: 30,
          ay: 225,
          bx: 184,
          by: 225,
          sweepX: 0,
          sweepY: 145,
          period: 2.4,
          phase: 0.0,
          thickness: 6
        },
        // Risky vault entry electric barrier
        {
          id: 'H3-ELEC-RISK',
          type: 'electricBarrier',
          x1: 438,
          y1: 210,
          x2: 548,
          y2: 210,
          safeDuration: 1.2,
          warnDuration: 0.8,
          activeDuration: 1.15,
          phase: 0.2
        },
        // Risky vault horizontal moving laser
        {
          id: 'H3-LASER-VAULT',
          type: 'movingLaser',
          ax: 560,
          ay: 210,
          bx: 560,
          by: 510,
          sweepX: 205,
          sweepY: 0,
          period: 2.35,
          phase: 0.1,
          thickness: 6
        },
        // Risky vault primary rotating barrier
        {
          id: 'H3-ROT-A',
          type: 'rotator',
          cx: 625,
          cy: 360,
          armCount: 3,
          armLength: 64,
          armWidth: 8,
          angularSpeed: 2.15,
          phase: 0.0
        },
        // Risky vault timed danger zone
        {
          id: 'H3-ZONE-VAULT',
          type: 'dangerZone',
          shape: 'rect',
          x: 730,
          y: 212,
          w: 96,
          h: 78,
          safeDuration: 1.35,
          warnDuration: 0.8,
          activeDuration: 1.2,
          phase: 0.5
        },
        // Risky vault counter-rotating barrier before 4R & R-IN
        {
          id: 'H3-ROT-B',
          type: 'rotator',
          cx: 815,
          cy: 360,
          armCount: 4,
          armLength: 60,
          armWidth: 8,
          angularSpeed: -2.25,
          phase: 0.25
        },
        // Safe route moving laser
        {
          id: 'H3-LASER-SAFE',
          type: 'movingLaser',
          ax: 675,
          ay: 30,
          bx: 675,
          by: 154,
          sweepX: 115,
          sweepY: 0,
          period: 3.3,
          phase: 0.2,
          thickness: 6
        },
        // Safe route expanding energy wave
        {
          id: 'H3-WAVE-SAFE',
          type: 'energyWave',
          cx: 1171,
          cy: 175,
          minR: 15,
          maxR: 105,
          speed: 98,
          interval: 3.2,
          warnDuration: 0.8,
          phase: 0.15,
          thickness: 11
        },
        // Final sprint plasma danger zone
        {
          id: 'H3-ZONE-EXIT',
          type: 'dangerZone',
          shape: 'rect',
          x: 340,
          y: 580,
          w: 110,
          h: 98,
          safeDuration: 1.65,
          warnDuration: 0.85,
          activeDuration: 1.25,
          phase: 0.25
        }
      ]
    },
    {
      id: 4,
      code: 'SECTOR 04',
      name: 'Singularity Matrix',
      difficulty: 'Extreme',
      diffClass: 'diff-extreme',
      advancedPortalMode: true,
      routeChoiceMode: true,
      objectiveMode: 'reachExitPortal',
      limitedHealth: true,
      maxHealth: 65,
      disableShieldRegen: true,
      totalLaps: 1,
      description: 'Connected multi-portal circuit with rotating lasers, shifting safe zones, interference, and limited 65 HP.',
      accent: '#a855f7',
      trackPath: [
        { x: 96, y: 114 },
        { x: 1175, y: 114 },
        { x: 1175, y: 616 },
        { x: 105, y: 616 }
      ],
      trackWidth: 118,
      routes: [
        {
          type: 'alpha',
          label: 'BRANCH ALPHA // CORE SLALOM',
          labelPos: { x: 488, y: 175 },
          color: '#f43f98',
          points: [
            { x: 388, y: 114 },
            { x: 388, y: 370 },
            { x: 595, y: 370 }
          ]
        },
        {
          type: 'beta',
          label: 'BRANCH BETA // SHIFTING SAFE ZONES',
          labelPos: { x: 825, y: 46 },
          color: '#22d3ee',
          points: [
            { x: 388, y: 114 },
            { x: 1175, y: 114 },
            { x: 1175, y: 130 }
          ]
        }
      ],
      start: { x: 96, y: 445, angle: -Math.PI / 2 },
      finishGate: { x: 24, y: 540, w: 16, h: 152, orientation: 'vertical' },
      walls: [
        // West-center core divider separating west lane & reactor
        { x: 170, y: 205, w: 150, h: 295, style: 'core' },
        // Branch A vault upper lip
        { x: 455, y: 205, w: 235, h: 36, style: 'core' },
        // Branch A vault right seal (isolates Branch A -> NEXUS)
        { x: 654, y: 205, w: 36, h: 295, style: 'monolith' },
        // Nexus chamber top divider (isolates Branch B -> NEXUS)
        { x: 690, y: 225, w: 566, h: 36, style: 'monolith' },
        // Full-width south gauntlet divider (isolates OMEGA -> DEST)
        { x: 24, y: 500, w: 1232, h: 36, style: 'monolith' }
      ],
      obstacles: [
        // Branch A reactor slalom bumpers
        { type: 'circle', x: 375, y: 315, r: 16, style: 'bumper' },
        { type: 'circle', x: 375, y: 430, r: 16, style: 'bumper' },
        // Branch B chicane bumpers
        { type: 'circle', x: 515, y: 120, r: 16, style: 'bumper' },
        { type: 'circle', x: 1095, y: 72, r: 16, style: 'bumper' },
        // Nexus chamber gate barriers
        { type: 'rect', x: 845, y: 280, w: 24, h: 52, style: 'barrier' },
        { type: 'rect', x: 845, y: 428, w: 24, h: 52, style: 'barrier' },
        // South gauntlet final chicane bumpers
        { type: 'circle', x: 915, y: 575, r: 15, style: 'bumper' },
        { type: 'circle', x: 915, y: 658, r: 15, style: 'bumper' }
      ],
      checkpoints: [
        { id: 1, x: 96, y: 114, r: 34, stage: 'shared' },
        { id: 2, x: 388, y: 114, r: 34, stage: 'shared' },
        { id: '3A', x: 388, y: 246, r: 46, route: 'alpha', stage: 'branch' },
        { id: '3B', x: 1055, y: 130, r: 44, route: 'beta', stage: 'branch' },
        { id: 4, x: 1085, y: 380, r: 42, stage: 'nexus' },
        { id: 5, x: 255, y: 616, r: 42, stage: 'final' }
      ],
      portals: [
        {
          id: 'P1-ALPHA',
          role: 'entrance',
          route: 'alpha',
          targetId: 'NEXUS',
          nextPortalStage: 1,
          x: 595,
          y: 370,
          r: 24,
          color: '#f43f98',
          speedMultiplier: 1.25,
          minExitSpeed: 285,
          dest: { x: 755, y: 380, angle: 0 },
          timed: { openDuration: 2.2, warnDuration: 0.65, closedDuration: 1.15, phase: 0.0 },
          interference: { interval: 5.0, warnDuration: 0.85, jamDuration: 1.35, phase: 0.1 }
        },
        {
          id: 'P1-BETA',
          role: 'entrance',
          route: 'beta',
          targetId: 'NEXUS',
          nextPortalStage: 1,
          x: 1175,
          y: 130,
          r: 24,
          color: '#22d3ee',
          speedMultiplier: 1.15,
          minExitSpeed: 265,
          dest: { x: 755, y: 380, angle: 0 },
          timed: { openDuration: 2.45, warnDuration: 0.7, closedDuration: 1.0, phase: 0.35 },
          interference: { interval: 5.2, warnDuration: 0.85, jamDuration: 1.3, phase: 0.5 }
        },
        {
          id: 'NEXUS',
          role: 'relay',
          x: 755,
          y: 380,
          r: 25,
          color: '#fbbf24',
          exitAngle: 0
        },
        {
          id: 'P2-JUMP',
          role: 'entrance',
          requiredStage: 1,
          targetId: 'OMEGA',
          nextPortalStage: 2,
          x: 1185,
          y: 380,
          r: 24,
          color: '#a855f7',
          speedMultiplier: 1.22,
          minExitSpeed: 280,
          dest: { x: 1175, y: 616, angle: Math.PI },
          timed: { openDuration: 2.1, warnDuration: 0.65, closedDuration: 1.1, phase: 0.2 },
          interference: { interval: 4.8, warnDuration: 0.85, jamDuration: 1.25, phase: 0.25 }
        },
        {
          id: 'OMEGA',
          role: 'relay',
          x: 1175,
          y: 616,
          r: 25,
          color: '#fbbf24',
          exitAngle: Math.PI
        },
        {
          id: 'DEST',
          role: 'exit',
          x: 105,
          y: 616,
          r: 28,
          color: '#34d399',
          exitAngle: Math.PI
        }
      ],
      hazards: [
        // 1. Faster opening lane moving laser
        {
          id: 'H4-LASER-OPEN',
          type: 'movingLaser',
          ax: 30,
          ay: 225,
          bx: 164,
          by: 225,
          sweepX: 0,
          sweepY: 135,
          period: 1.65,
          phase: 0.0,
          thickness: 6
        },
        // 2. Rotating laser guarding upper approach to split C2
        {
          id: 'H4-ROTLASER-1',
          type: 'rotatingLaser',
          cx: 240,
          cy: 114,
          beamCount: 2,
          beamLength: 74,
          angularSpeed: 2.35,
          phase: 0.1,
          thickness: 5
        },
        // 3. Branch Alpha fast electric barrier
        {
          id: 'H4-ELEC-ALPHA',
          type: 'electricBarrier',
          x1: 326,
          y1: 292,
          x2: 448,
          y2: 292,
          safeDuration: 0.95,
          warnDuration: 0.65,
          activeDuration: 0.95,
          phase: 0.15
        },
        // 4. Branch Alpha 3-beam rotating laser inside Reactor Chamber
        {
          id: 'H4-ROTLASER-2',
          type: 'rotatingLaser',
          cx: 485,
          cy: 370,
          beamCount: 3,
          beamLength: 78,
          angularSpeed: -2.55,
          phase: 0.3,
          thickness: 5
        },
        // 5. Branch Beta changing safe zone bay #1
        {
          id: 'H4-SAFEZONE-1',
          type: 'changingSafeZone',
          x: 560,
          y: 34,
          w: 220,
          h: 180,
          split: 'horizontal',
          slots: 2,
          holdDuration: 1.45,
          warnDuration: 0.75,
          phase: 0.0
        },
        // 6. Branch Beta changing safe zone bay #2 (staggered phase)
        {
          id: 'H4-SAFEZONE-2',
          type: 'changingSafeZone',
          x: 810,
          y: 34,
          w: 205,
          h: 180,
          split: 'horizontal',
          slots: 2,
          holdDuration: 1.45,
          warnDuration: 0.75,
          phase: 0.5
        },
        // 7. Nexus chamber rotating laser before P2-JUMP
        {
          id: 'H4-ROTLASER-3',
          type: 'rotatingLaser',
          cx: 965,
          cy: 380,
          beamCount: 2,
          beamLength: 82,
          angularSpeed: 2.7,
          phase: 0.0,
          thickness: 5
        },
        // 8. South gauntlet fast moving laser
        {
          id: 'H4-LASER-SOUTH',
          type: 'movingLaser',
          ax: 790,
          ay: 542,
          bx: 790,
          by: 690,
          sweepX: 195,
          sweepY: 0,
          period: 1.6,
          phase: 0.2,
          thickness: 6
        },
        // 9. South gauntlet rotating laser
        {
          id: 'H4-ROTLASER-4',
          type: 'rotatingLaser',
          cx: 680,
          cy: 616,
          beamCount: 2,
          beamLength: 64,
          angularSpeed: -2.85,
          phase: 0.4,
          thickness: 5
        },
        // 10. South gauntlet shifting safe zone before final DEST exit
        {
          id: 'H4-SAFEZONE-3',
          type: 'changingSafeZone',
          x: 335,
          y: 544,
          w: 240,
          h: 144,
          split: 'horizontal',
          slots: 2,
          holdDuration: 1.35,
          warnDuration: 0.7,
          phase: 0.25
        }
      ]
    },
    {
      id: 5,
      code: 'SECTOR 05',
      name: 'Omega Core',
      difficulty: 'Ultimate',
      diffClass: 'diff-extreme',
      isFinalChallenge: true,
      advancedPortalMode: true,
      routeChoiceMode: true,
      limitedHealth: true,
      maxHealth: 75,
      disableShieldRegen: true,
      totalLaps: 1,
      description: 'Ultimate multi-stage gauntlet: all hazard types, Risk vs Safe rewards, timed interference portals, and final finish dash.',
      accent: '#fbbf24',
      trackPath: [
        { x: 96, y: 108 },
        { x: 1175, y: 108 },
        { x: 1175, y: 616 },
        { x: 96, y: 616 }
      ],
      trackWidth: 118,
      routes: [
        {
          type: 'risky',
          label: 'RISK CORE (+SPD / -3.0s)',
          labelPos: { x: 475, y: 170 },
          color: '#f43f98',
          points: [
            { x: 380, y: 108 },
            { x: 380, y: 365 },
            { x: 592, y: 365 }
          ]
        },
        {
          type: 'safe',
          label: 'SAFE LOOP (+ARMOR / +GRIP)',
          labelPos: { x: 840, y: 42 },
          color: '#22d3ee',
          points: [
            { x: 380, y: 108 },
            { x: 1175, y: 108 },
            { x: 1175, y: 118 }
          ]
        }
      ],
      start: { x: 96, y: 445, angle: -Math.PI / 2 },
      finishGate: { x: 64, y: 536, w: 16, h: 160, orientation: 'vertical' },
      walls: [
        // West core divider separating opening lane and Risky Core chamber
        { x: 170, y: 190, w: 145, h: 310, style: 'core' },
        // Risky Core upper lip
        { x: 445, y: 190, w: 235, h: 36, style: 'monolith' },
        // Risky Core right seal -> NEXUS
        { x: 644, y: 190, w: 36, h: 310, style: 'monolith' },
        // Nexus Chamber top seal -> NEXUS
        { x: 680, y: 215, w: 576, h: 36, style: 'core' },
        // South Peak Gauntlet full-width divider -> OMEGA
        { x: 24, y: 500, w: 1232, h: 36, style: 'monolith' },
        // Sealed Final Finish-Line Chamber wall (requires P3-APEX -> APEX-OUT)
        { x: 310, y: 536, w: 32, h: 160, style: 'monolith' }
      ],
      obstacles: [
        // Risky Core slalom bumpers
        { type: 'circle', x: 365, y: 345, r: 15, style: 'bumper' },
        { type: 'circle', x: 365, y: 442, r: 15, style: 'bumper' },
        // Safe Route single obstacle
        { type: 'circle', x: 520, y: 110, r: 16, style: 'bumper' },
        // Nexus Chamber gate barriers
        { type: 'rect', x: 790, y: 268, w: 22, h: 48, style: 'barrier' },
        { type: 'rect', x: 790, y: 432, w: 22, h: 48, style: 'barrier' },
        // South Gauntlet chicane bumpers ahead of OMEGA exit lane
        { type: 'circle', x: 1095, y: 565, r: 14, style: 'bumper' },
        { type: 'circle', x: 1095, y: 668, r: 14, style: 'bumper' }
      ],
      checkpoints: [
        { id: 1, x: 96, y: 108, r: 34, stage: 'shared' },
        { id: 2, x: 380, y: 108, r: 34, stage: 'shared' },
        { id: '3R', x: 380, y: 240, r: 46, route: 'risky', stage: 'branch' },
        { id: '3S', x: 1055, y: 118, r: 44, route: 'safe', stage: 'branch' },
        { id: 4, x: 1095, y: 375, r: 40, stage: 'nexus' },
        { id: 5, x: 520, y: 616, r: 42, stage: 'south' },
        { id: 6, x: 172, y: 616, r: 36, stage: 'final' }
      ],
      portals: [
        {
          id: 'P1-RISK',
          role: 'entrance',
          route: 'risky',
          targetId: 'NEXUS',
          nextPortalStage: 1,
          x: 592,
          y: 365,
          r: 24,
          color: '#f43f98',
          speedMultiplier: 1.32,
          minExitSpeed: 315,
          dest: { x: 745, y: 375, angle: 0 },
          timed: { openDuration: 2.25, warnDuration: 0.65, closedDuration: 1.1, phase: 0.0 },
          interference: { interval: 5.0, warnDuration: 0.85, jamDuration: 1.25, phase: 0.1 },
          reward: {
            id: 'HYPERDRIVE',
            label: 'HYPERDRIVE +30 HP / +28% SPD / -3.0s',
            shieldBonus: 30,
            speedCapMultiplier: 1.28,
            accelMultiplier: 1.24,
            duration: 7.5,
            timeBonus: 3.0,
            color: '#f43f98'
          }
        },
        {
          id: 'P1-SAFE',
          role: 'entrance',
          route: 'safe',
          targetId: 'NEXUS',
          nextPortalStage: 1,
          x: 1175,
          y: 118,
          r: 24,
          color: '#22d3ee',
          speedMultiplier: 1.12,
          minExitSpeed: 265,
          dest: { x: 745, y: 375, angle: 0 },
          timed: { openDuration: 2.75, warnDuration: 0.7, closedDuration: 0.95, phase: 0.3 },
          reward: {
            id: 'AEGIS',
            label: 'AEGIS +25 HP / 50% ARMOR & GRIP',
            shieldBonus: 25,
            damageScale: 0.5,
            gripMultiplier: 1.28,
            duration: 8.5,
            timeBonus: 0,
            color: '#22d3ee'
          }
        },
        {
          id: 'NEXUS',
          role: 'relay',
          x: 745,
          y: 375,
          r: 24,
          color: '#fbbf24',
          exitAngle: 0
        },
        {
          id: 'P2-CORE',
          role: 'entrance',
          stage: 'nexus',
          requiredStage: 1,
          targetId: 'OMEGA',
          nextPortalStage: 2,
          x: 1185,
          y: 375,
          r: 24,
          color: '#a855f7',
          speedMultiplier: 1.24,
          minExitSpeed: 290,
          dest: { x: 1175, y: 616, angle: Math.PI },
          timed: { openDuration: 2.15, warnDuration: 0.65, closedDuration: 1.05, phase: 0.15 },
          interference: { interval: 4.9, warnDuration: 0.85, jamDuration: 1.2, phase: 0.25 }
        },
        {
          id: 'OMEGA',
          role: 'relay',
          x: 1175,
          y: 616,
          r: 24,
          color: '#fbbf24',
          exitAngle: Math.PI
        },
        {
          id: 'P3-APEX',
          role: 'entrance',
          stage: 'south',
          requiredStage: 2,
          targetId: 'APEX-OUT',
          nextPortalStage: 3,
          x: 415,
          y: 616,
          r: 24,
          color: '#34d399',
          speedMultiplier: 1.28,
          minExitSpeed: 310,
          dest: { x: 260, y: 616, angle: Math.PI },
          timed: { openDuration: 2.2, warnDuration: 0.65, closedDuration: 1.0, phase: 0.05 },
          interference: { interval: 4.8, warnDuration: 0.8, jamDuration: 1.15, phase: 0.35 }
        },
        {
          id: 'APEX-OUT',
          role: 'relay',
          x: 260,
          y: 616,
          r: 24,
          color: '#34d399',
          exitAngle: Math.PI
        }
      ],
      hazards: [
        // Stage 0: Opening ascent moving laser + danger zone
        {
          id: 'H5-LASER-OPEN',
          type: 'movingLaser',
          ax: 30,
          ay: 215,
          bx: 164,
          by: 215,
          sweepX: 0,
          sweepY: 140,
          period: 1.7,
          phase: 0.0,
          thickness: 6
        },
        {
          id: 'H5-ZONE-SPLIT',
          type: 'dangerZone',
          shape: 'rect',
          x: 205,
          y: 48,
          w: 105,
          h: 112,
          safeDuration: 1.15,
          warnDuration: 0.7,
          activeDuration: 1.05,
          phase: 0.2
        },
        // Stage 1 (Risky): Competing fast electric barrier + 3-beam rotating laser
        {
          id: 'H5-ELEC-RISK',
          type: 'electricBarrier',
          x1: 322,
          y1: 282,
          x2: 438,
          y2: 282,
          safeDuration: 0.9,
          warnDuration: 0.6,
          activeDuration: 0.9,
          phase: 0.1
        },
        {
          id: 'H5-ROTLASER-RISK',
          type: 'rotatingLaser',
          cx: 492,
          cy: 365,
          beamCount: 3,
          beamLength: 70,
          angularSpeed: -2.65,
          phase: 0.25,
          thickness: 5
        },
        // Stage 1 (Safe): Timed energy wave + changing safe zone bay
        {
          id: 'H5-WAVE-SAFE',
          type: 'energyWave',
          cx: 635,
          cy: 110,
          minR: 15,
          maxR: 98,
          speed: 105,
          interval: 2.9,
          warnDuration: 0.75,
          phase: 0.05,
          thickness: 11
        },
        {
          id: 'H5-SAFEZONE-SAFE',
          type: 'changingSafeZone',
          x: 785,
          y: 34,
          w: 215,
          h: 172,
          split: 'horizontal',
          slots: 2,
          holdDuration: 1.4,
          warnDuration: 0.7,
          phase: 0.15
        },
        // Stage 2 (Nexus Escalation): Competing rotator + moving laser + energy wave
        {
          id: 'H5-ROT-NEXUS',
          type: 'rotator',
          cx: 850,
          cy: 375,
          armCount: 3,
          armLength: 62,
          armWidth: 8,
          angularSpeed: 2.35,
          phase: 0.0
        },
        {
          id: 'H5-LASER-NEXUS',
          type: 'movingLaser',
          ax: 900,
          ay: 256,
          bx: 900,
          by: 494,
          sweepX: 125,
          sweepY: 0,
          period: 1.5,
          phase: 0.25,
          thickness: 6
        },
        {
          id: 'H5-WAVE-NEXUS',
          type: 'energyWave',
          cx: 985,
          cy: 375,
          minR: 14,
          maxR: 110,
          speed: 120,
          interval: 2.6,
          warnDuration: 0.7,
          phase: 0.45,
          thickness: 11
        },
        // Stage 3 (South Finale): Fast moving laser + 3-beam rotating laser + shifting safe zone
        {
          id: 'H5-LASER-SOUTH',
          type: 'movingLaser',
          ax: 925,
          ay: 542,
          bx: 925,
          by: 690,
          sweepX: 145,
          sweepY: 0,
          period: 1.4,
          phase: 0.0,
          thickness: 6
        },
        {
          id: 'H5-ROTLASER-SOUTH',
          type: 'rotatingLaser',
          cx: 815,
          cy: 616,
          beamCount: 3,
          beamLength: 62,
          angularSpeed: -3.0,
          phase: 0.15,
          thickness: 5
        },
        {
          id: 'H5-SAFEZONE-SOUTH',
          type: 'changingSafeZone',
          x: 575,
          y: 542,
          w: 165,
          h: 148,
          split: 'horizontal',
          slots: 2,
          holdDuration: 1.2,
          warnDuration: 0.6,
          phase: 0.3
        },
        // Final Finish-Line Objective Guard (between C6 and Checkered Finish Line)
        {
          id: 'H5-ELEC-FINISH',
          type: 'electricBarrier',
          x1: 118,
          y1: 542,
          x2: 118,
          y2: 690,
          safeDuration: 0.9,
          warnDuration: 0.55,
          activeDuration: 0.9,
          phase: 0.35
        }
      ]
    }
  ];

  // ============================================================================
  // 3. GAME STATE & PLAYER STATE
  // ============================================================================
  const gameState = {
    mode: GAME_MODES.START,
    selectedLevelIndex: 0,
    unlockedLevel: loadUnlockedLevel(),
    currentLevel: LEVELS[0],
    elapsedTime: 0,
    animTime: 0,
    hazardTime: 0,
    lap: 1,
    totalLaps: CONFIG.TOTAL_LAPS,
    nextCheckpointIndex: 0,
    keys: Object.create(null),
    lastCollisionTime: -1,
    activePortalId: null,
    lastRouteTaken: null,
    chosenRoute: null,
    clearedCheckpointIds: [],
    routePortalCompleted: false,
    portalStage: 0,
    portalChainHistory: [],
    damageHits: 0,
    totalDamageTaken: 0,
    activeReward: null,
    timeBonus: 0,
    portalNoticeCooldown: 0,
    pendingExitComplete: 0,
    exitHintCooldown: 0,
    warpFlash: 0,
    damageFlash: 0,
    screenShake: 0,
    warpRings: [],
    floatingTexts: [],
    particles: [],
    tutorial: {
      stepIndex: 0,
      accelTime: 0,
      brakeTime: 0,
      steerTime: 0,
      passedHazard: false,
      portalWarped: false
    }
  };

  const playerState = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    angularVelocity: 0,
    speed: 0,
    bankAngle: 0,
    thrustFactor: 0,
    radius: CONFIG.PLAYER.RADIUS,
    thrusting: false,
    braking: false,
    reversing: false,
    hitFlash: 0,
    shield: CONFIG.PLAYER.MAX_SHIELD,
    maxShield: CONFIG.PLAYER.MAX_SHIELD,
    invulnTimer: 0,
    timeSinceDamage: 0,
    trail: [],
    portalCooldown: 0
  };

  function resetPlayerToStart(level) {
    playerState.x = level.start.x;
    playerState.y = level.start.y;
    playerState.vx = 0;
    playerState.vy = 0;
    playerState.angle = level.start.angle;
    playerState.angularVelocity = 0;
    playerState.speed = 0;
    playerState.bankAngle = 0;
    playerState.thrustFactor = 0;
    playerState.thrusting = false;
    playerState.braking = false;
    playerState.reversing = false;
    playerState.hitFlash = 0;
    playerState.shield = level.maxHealth || CONFIG.PLAYER.MAX_SHIELD;
    playerState.maxShield = level.maxHealth || CONFIG.PLAYER.MAX_SHIELD;
    playerState.invulnTimer = 0;
    playerState.timeSinceDamage = 0;
    playerState.trail = [];
    playerState.portalCooldown = 0;

    gameState.elapsedTime = 0;
    gameState.hazardTime = 0;
    gameState.lap = 1;
    gameState.totalLaps = level.totalLaps || CONFIG.TOTAL_LAPS;
    gameState.nextCheckpointIndex = 0;
    gameState.lastCollisionTime = -1;
    gameState.activePortalId = null;
    gameState.lastRouteTaken = null;
    gameState.chosenRoute = null;
    gameState.clearedCheckpointIds = [];
    gameState.routePortalCompleted = false;
    gameState.portalStage = 0;
    gameState.portalChainHistory = [];
    gameState.damageHits = 0;
    gameState.totalDamageTaken = 0;
    gameState.activeReward = null;
    gameState.timeBonus = 0;
    gameState.portalNoticeCooldown = 0;
    gameState.pendingExitComplete = 0;
    gameState.exitHintCooldown = 0;
    gameState.warpFlash = 0;
    gameState.damageFlash = 0;
    gameState.screenShake = 0;
    gameState.warpRings = [];
    gameState.floatingTexts = [];
    gameState.particles = [];
    gameState.tutorial = {
      stepIndex: 0,
      accelTime: 0,
      brakeTime: 0,
      steerTime: 0,
      passedHazard: false,
      portalWarped: false
    };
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

    pointToSegmentInfo(px, py, ax, ay, bx, by) {
      const abx = bx - ax;
      const aby = by - ay;
      const abLenSq = abx * abx + aby * aby;
      const t = abLenSq > 1e-6 ? this.clamp(((px - ax) * abx + (py - ay) * aby) / abLenSq, 0, 1) : 0;
      const closestX = ax + abx * t;
      const closestY = ay + aby * t;
      const dx = px - closestX;
      const dy = py - closestY;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);
      let nx = 0;
      let ny = -1;
      if (dist > 1e-6) {
        nx = dx / dist;
        ny = dy / dist;
      } else if (abLenSq > 1e-6) {
        const len = Math.sqrt(abLenSq);
        nx = -aby / len;
        ny = abx / len;
      }
      return { distSq, dist, closestX, closestY, nx, ny };
    },

    resolveArenaBounds(player) {
      const minX = CONFIG.ARENA_PADDING + player.radius;
      const maxX = CONFIG.WIDTH - CONFIG.ARENA_PADDING - player.radius;
      const minY = CONFIG.ARENA_PADDING + player.radius;
      const maxY = CONFIG.HEIGHT - CONFIG.ARENA_PADDING - player.radius;
      const impacts = [];

      if (player.x < minX) {
        const impactSpeed = Math.abs(player.vx);
        player.x = minX;
        player.vx = impactSpeed * CONFIG.PLAYER.WALL_RESTITUTION;
        impacts.push({ x: minX - player.radius, y: player.y, nx: 1, ny: 0, speed: impactSpeed });
      } else if (player.x > maxX) {
        const impactSpeed = Math.abs(player.vx);
        player.x = maxX;
        player.vx = -impactSpeed * CONFIG.PLAYER.WALL_RESTITUTION;
        impacts.push({ x: maxX + player.radius, y: player.y, nx: -1, ny: 0, speed: impactSpeed });
      }

      if (player.y < minY) {
        const impactSpeed = Math.abs(player.vy);
        player.y = minY;
        player.vy = impactSpeed * CONFIG.PLAYER.WALL_RESTITUTION;
        impacts.push({ x: player.x, y: minY - player.radius, nx: 0, ny: 1, speed: impactSpeed });
      } else if (player.y > maxY) {
        const impactSpeed = Math.abs(player.vy);
        player.y = maxY;
        player.vy = -impactSpeed * CONFIG.PLAYER.WALL_RESTITUTION;
        impacts.push({ x: player.x, y: maxY + player.radius, nx: 0, ny: -1, speed: impactSpeed });
      }

      return impacts;
    },

    resolveRectCollision(player, rect, restitution = CONFIG.PLAYER.WALL_RESTITUTION) {
      const closestX = this.clamp(player.x, rect.x, rect.x + rect.w);
      const closestY = this.clamp(player.y, rect.y, rect.y + rect.h);
      const dx = player.x - closestX;
      const dy = player.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq >= player.radius * player.radius) {
        return null;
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

      let impactSpeed = 0;
      const normalVel = player.vx * nx + player.vy * ny;
      if (normalVel < 0) {
        impactSpeed = -normalVel;
        const impulse = -(1 + restitution) * normalVel;
        player.vx += impulse * nx;
        player.vy += impulse * ny;
      }

      return { x: closestX, y: closestY, nx, ny, speed: impactSpeed };
    },

    resolveCircleCollision(player, circle, restitution = CONFIG.PLAYER.OBSTACLE_RESTITUTION) {
      const dx = player.x - circle.x;
      const dy = player.y - circle.y;
      const minDist = player.radius + circle.r;
      const distSq = dx * dx + dy * dy;

      if (distSq >= minDist * minDist) {
        return null;
      }

      const dist = Math.sqrt(distSq);
      const nx = dist > 1e-6 ? dx / dist : 1;
      const ny = dist > 1e-6 ? dy / dist : 0;
      const penetration = minDist - dist;

      player.x += nx * penetration;
      player.y += ny * penetration;

      let impactSpeed = 0;
      const normalVel = player.vx * nx + player.vy * ny;
      if (normalVel < 0) {
        impactSpeed = -normalVel;
        const impulse = -(1 + restitution) * normalVel;
        player.vx += impulse * nx;
        player.vy += impulse * ny;
      }

      return {
        x: circle.x + nx * circle.r,
        y: circle.y + ny * circle.r,
        nx,
        ny,
        speed: impactSpeed
      };
    },

    resolveAll(player, level) {
      const impacts = this.resolveArenaBounds(player);
      const px = player.x;
      const py = player.y;
      const pr = player.radius;

      for (let i = 0; i < level.walls.length; i++) {
        const w = level.walls[i];
        // Fast AABB broad-phase rejection before nearest-point math
        if (px + pr < w.x || px - pr > w.x + w.w || py + pr < w.y || py - pr > w.y + w.h) {
          continue;
        }
        const hit = this.resolveRectCollision(player, w, CONFIG.PLAYER.WALL_RESTITUTION);
        if (hit) impacts.push(hit);
      }

      const obstacles = level.obstacles || [];
      for (let i = 0; i < obstacles.length; i++) {
        const obs = obstacles[i];
        if (obs.type === 'circle') {
          const sumR = pr + obs.r;
          if (Math.abs(px - obs.x) >= sumR || Math.abs(py - obs.y) >= sumR) continue;
          const hit = this.resolveCircleCollision(player, obs, CONFIG.PLAYER.OBSTACLE_RESTITUTION);
          if (hit) impacts.push(hit);
        } else {
          if (px + pr < obs.x || px - pr > obs.x + obs.w || py + pr < obs.y || py - pr > obs.y + obs.h) {
            continue;
          }
          const hit = this.resolveRectCollision(player, obs, CONFIG.PLAYER.OBSTACLE_RESTITUTION);
          if (hit) impacts.push(hit);
        }
      }

      if (impacts.length > 0) {
        gameState.lastCollisionTime = gameState.animTime;
        const maxImpact = impacts.reduce((m, item) => Math.max(m, item.speed), 0);
        if (maxImpact > 45) {
          player.hitFlash = Math.min(1, maxImpact / 260);
          impacts.forEach((impact) => {
            if (impact.speed > 45) {
              spawnCollisionSparks(impact.x, impact.y, impact.nx, impact.ny, impact.speed);
            }
          });
        }
      }

      // Checkpoint trigger check
      if (level.routeChoiceMode) {
        const cpStatus = getRouteCheckpointProgress(level);
        cpStatus.activeCheckpoints.forEach((cp) => {
          if (this.circleIntersectsCircle(player.x, player.y, player.radius, cp.x, cp.y, cp.r)) {
            if (!gameState.clearedCheckpointIds.includes(cp.id)) {
              gameState.clearedCheckpointIds.push(cp.id);
              if (cp.route && !gameState.chosenRoute) {
                gameState.chosenRoute = cp.route;
                const tag = cp.route === 'risky' ? 'ROUTE: RISK SHORTCUT' : 'ROUTE: SAFE LOOP';
                spawnFloatingText(cp.x, cp.y - 34, tag, cp.route === 'risky' ? '#f43f98' : '#22d3ee');
              } else {
                spawnFloatingText(cp.x, cp.y - 28, `C${cp.id} CLEARED`, '#34d399');
              }
            }
          }
        });
      } else {
        const targetCp = level.checkpoints[gameState.nextCheckpointIndex];
        if (targetCp && this.circleIntersectsCircle(player.x, player.y, player.radius, targetCp.x, targetCp.y, targetCp.r)) {
          gameState.nextCheckpointIndex++;
        }
      }

      // Objective check: finale finish line / advanced multi-portal / exit-portal / route-choice / multi-lap
      if (level.isFinalChallenge) {
        const cpStatus = getRouteCheckpointProgress(level);
        if (
          cpStatus.readyForFinish &&
          this.circleIntersectsRect(player.x, player.y, player.radius, level.finishGate)
        ) {
          completeLevel();
          return;
        }
      } else if (level.advancedPortalMode) {
        const exitPortal = level.portals.find((p) => p.role === 'exit');
        const cpStatus = getRouteCheckpointProgress(level);
        if (
          exitPortal &&
          this.circleIntersectsCircle(player.x, player.y, player.radius, exitPortal.x, exitPortal.y, exitPortal.r)
        ) {
          if (cpStatus.readyForFinish) {
            completeLevel();
            return;
          }
          if (gameState.exitHintCooldown <= 0) {
            spawnFloatingText(exitPortal.x, exitPortal.y - 34, 'COMPLETE PORTAL CHAIN FIRST', '#fbbf24');
            gameState.exitHintCooldown = 1.1;
          }
        }
      } else if (level.objectiveMode === 'reachExitPortal') {
        const exitPortal = level.portals.find((p) => p.role === 'exit');
        if (
          exitPortal &&
          this.circleIntersectsCircle(player.x, player.y, player.radius, exitPortal.x, exitPortal.y, exitPortal.r)
        ) {
          if (gameState.nextCheckpointIndex >= level.checkpoints.length) {
            completeLevel();
            return;
          }
          if (gameState.exitHintCooldown <= 0) {
            spawnFloatingText(exitPortal.x, exitPortal.y - 34, 'CLEAR CHECKPOINTS FIRST', '#fbbf24');
            gameState.exitHintCooldown = 1.1;
          }
        }
      } else if (level.routeChoiceMode) {
        const cpStatus = getRouteCheckpointProgress(level);
        if (
          cpStatus.readyForFinish &&
          this.circleIntersectsRect(player.x, player.y, player.radius, level.finishGate)
        ) {
          completeLevel();
          return;
        }
      } else if (
        gameState.nextCheckpointIndex >= level.checkpoints.length &&
        this.circleIntersectsRect(player.x, player.y, player.radius, level.finishGate)
      ) {
        if (gameState.lap >= gameState.totalLaps) {
          completeLevel();
        } else {
          gameState.nextCheckpointIndex = 0;
          gameState.lap += 1;
          spawnFloatingText(player.x, player.y - 26, `LAP ${gameState.lap} / ${gameState.totalLaps}`, '#34d399');
        }
      }

      // Portal location interaction & sprite collision check
      let insidePortal = null;
      let triggeredPortal = null;
      let bestDistSq = Infinity;
      const portalTime = gameState.mode === GAME_MODES.PLAYING ? gameState.hazardTime : gameState.animTime;
      for (let i = 0; i < level.portals.length; i++) {
        const portal = level.portals[i];
        if (portal.role !== 'entrance') continue;

        const timing = getPortalTimingState(portal, portalTime);
        const interactR = portal.r + CONFIG.PLAYER.PORTAL_INTERACT_RADIUS;
        if (this.circleIntersectsCircle(player.x, player.y, player.radius, portal.x, portal.y, interactR)) {
          const dSq = (player.x - portal.x) ** 2 + (player.y - portal.y) ** 2;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            insidePortal = portal.id;
          }
        }

        const triggerR = portal.r * CONFIG.PLAYER.PORTAL_TRIGGER_RATIO;
        if (
          player.portalCooldown <= 0 &&
          this.circleIntersectsCircle(player.x, player.y, player.radius, portal.x, portal.y, triggerR)
        ) {
          if (timing.state === 'jammed') {
            if (gameState.portalNoticeCooldown <= 0) {
              spawnFloatingText(portal.x, portal.y - 34, `INTERFERENCE (${timing.remaining.toFixed(1)}s)`, '#ff2a6d');
              gameState.portalNoticeCooldown = 0.85;
            }
          } else if (timing.state === 'closed') {
            if (gameState.portalNoticeCooldown <= 0) {
              spawnFloatingText(portal.x, portal.y - 34, `PORTAL LOCKED (${timing.remaining.toFixed(1)}s)`, '#fbbf24');
              gameState.portalNoticeCooldown = 0.85;
            }
          } else if (level.routeChoiceMode && !isRouteReadyForPortal(portal, level)) {
            if (gameState.portalNoticeCooldown <= 0) {
              spawnFloatingText(portal.x, portal.y - 34, 'CLEAR ROUTE CHECKPOINTS', '#fbbf24');
              gameState.portalNoticeCooldown = 0.95;
            }
          } else {
            triggeredPortal = portal;
          }
        }
      }
      gameState.activePortalId = insidePortal;

      if (triggeredPortal) {
        activatePortal(triggeredPortal);
      }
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
    hudLapLabel: document.getElementById('hudLapLabel'),
    hudLap: document.getElementById('hudLap'),
    hudTimer: document.getElementById('hudTimer'),
    hudScore: document.getElementById('hudScore'),
    hudShieldLabel: document.getElementById('hudShieldLabel'),
    hudShield: document.getElementById('hudShield'),
    hudPortal: document.getElementById('hudPortal'),
    hudSpeed: document.getElementById('hudSpeed'),
    startScreen: document.getElementById('startScreen'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    completeOverlay: document.getElementById('completeOverlay'),
    completeTitle: document.getElementById('completeTitle'),
    completeSubtitle: document.getElementById('completeSubtitle'),
    completeUnlockBanner: document.getElementById('completeUnlockBanner'),
    completeTime: document.getElementById('completeTime'),
    completeScore: document.getElementById('completeScore'),
    completeShield: document.getElementById('completeShield'),
    nextLevelBtn: document.getElementById('nextLevelBtn'),
    replayBtn: document.getElementById('replayBtn'),
    completeMenuBtn: document.getElementById('completeMenuBtn'),
    failOverlay: document.getElementById('failOverlay'),
    failTitle: document.getElementById('failTitle'),
    failSubtitle: document.getElementById('failSubtitle'),
    failCheckpoints: document.getElementById('failCheckpoints'),
    failScore: document.getElementById('failScore'),
    failRetryBtn: document.getElementById('failRetryBtn'),
    failMenuBtn: document.getElementById('failMenuBtn'),
    victoryOverlay: document.getElementById('victoryOverlay'),
    victoryGrade: document.getElementById('victoryGrade'),
    victoryPerformance: document.getElementById('victoryPerformance'),
    victoryScore: document.getElementById('victoryScore'),
    victoryTime: document.getElementById('victoryTime'),
    victoryCheckpoints: document.getElementById('victoryCheckpoints'),
    victoryHealth: document.getElementById('victoryHealth'),
    victoryRoutes: document.getElementById('victoryRoutes'),
    victoryReplayBtn: document.getElementById('victoryReplayBtn'),
    victoryMenuBtn: document.getElementById('victoryMenuBtn'),
    tutorialBanner: document.getElementById('tutorialBanner'),
    tutorialStepBadge: document.getElementById('tutorialStepBadge'),
    tutorialStepTitle: document.getElementById('tutorialStepTitle'),
    tutorialDots: document.getElementById('tutorialDots'),
    tutorialStepText: document.getElementById('tutorialStepText'),
    levelGrid: document.getElementById('levelGrid'),
    selectedLevelSummary: document.getElementById('selectedLevelSummary'),
    playBtn: document.getElementById('playBtn'),
    menuBtn: document.getElementById('menuBtn'),
    resetBtn: document.getElementById('resetBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    pauseRestartBtn: document.getElementById('pauseRestartBtn'),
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

    // Route branches (Risky vs Safe -> Shared Destination)
    (level.routes || []).forEach((route) => {
      pctx.save();
      pctx.strokeStyle = route.color;
      pctx.globalAlpha = 0.55;
      pctx.lineWidth = route.type === 'risky' ? 2.2 : 1.8;
      pctx.setLineDash(route.type === 'risky' ? [3, 2] : []);
      pctx.beginPath();
      route.points.forEach((pt, idx) => {
        if (idx === 0) pctx.moveTo(pt.x * sx, pt.y * sy);
        else pctx.lineTo(pt.x * sx, pt.y * sy);
      });
      pctx.stroke();
      pctx.restore();
    });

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

    // Obstacles
    (level.obstacles || []).forEach((obs) => {
      pctx.fillStyle = '#f43f98';
      if (obs.type === 'circle') {
        pctx.beginPath();
        pctx.arc(obs.x * sx, obs.y * sy, Math.max(2.2, obs.r * sx), 0, Math.PI * 2);
        pctx.fill();
      } else {
        pctx.fillRect(obs.x * sx, obs.y * sy, obs.w * sx, obs.h * sy);
      }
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
      const isLocked = level.id > gameState.unlockedLevel;
      const card = document.createElement('button');
      card.type = 'button';
      card.disabled = isLocked;
      card.className = `level-card${index === gameState.selectedLevelIndex ? ' selected' : ''}${isLocked ? ' locked' : ''}`;
      card.setAttribute('role', 'option');
      card.setAttribute('aria-selected', String(index === gameState.selectedLevelIndex));

      const routeLabel = level.isTutorial
        ? '1 SAFE PORTAL'
        : level.isFinalChallenge
          ? 'FINALE // SCORE'
          : level.advancedPortalMode
            ? `${level.maxHealth} HP // CHAIN`
            : level.routeChoiceMode
              ? 'TIMED + REWARDS'
              : '2 ROUTES &#8594; DEST';
      const cpDisplay = level.isFinalChallenge
        ? '6'
        : level.advancedPortalMode
          ? '5'
          : level.routeChoiceMode
            ? '4-5'
            : String(level.checkpoints.length);
      const hazardCount = (level.hazards || []).length + (level.obstacles || []).length;

      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-code">${level.code}</span>
          ${
            isLocked
              ? `<span class="lock-pill">LOCKED // CLEAR 0${level.id - 1}</span>`
              : `<span class="level-diff ${level.diffClass}">${level.difficulty}</span>`
          }
        </div>
        <canvas class="level-preview-canvas" width="256" height="144"></canvas>
        <div class="level-name">${level.name}</div>
        <div class="level-desc">${level.description}</div>
        <div class="level-specs">
          <span>CP: ${cpDisplay}</span>
          <span>${routeLabel}</span>
          <span>HAZARDS: ${hazardCount}</span>
        </div>
      `;

      const previewCanvas = card.querySelector('.level-preview-canvas');
      drawLevelPreview(previewCanvas, level);

      if (!isLocked) {
        card.addEventListener('click', () => selectLevel(index));
      }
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
    if (LEVELS[index].id > gameState.unlockedLevel) return;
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
    ui.completeOverlay.classList.add('hidden');
    ui.failOverlay.classList.add('hidden');
    ui.victoryOverlay.classList.add('hidden');
    ui.hudBar.classList.remove('hidden');
    TutorialSystem.syncUI();
    updateHUD();
  }

  function returnToStartScreen() {
    gameState.mode = GAME_MODES.START;
    ui.pauseOverlay.classList.add('hidden');
    ui.completeOverlay.classList.add('hidden');
    ui.failOverlay.classList.add('hidden');
    ui.victoryOverlay.classList.add('hidden');
    ui.tutorialBanner.classList.add('hidden');
    ui.hudBar.classList.add('hidden');
    ui.startScreen.classList.remove('hidden');
    resetPlayerToStart(gameState.currentLevel);
    buildLevelSelector();
  }

  function computeLiveScore(level, effectiveTime) {
    const clearedCps = level.routeChoiceMode
      ? getRouteCheckpointProgress(level).clearedCount
      : (gameState.lap - 1) * level.checkpoints.length + gameState.nextCheckpointIndex;
    const baseProgress = clearedCps * 250 + gameState.portalChainHistory.length * 180;
    const routeBonus =
      gameState.chosenRoute === 'risky' || gameState.lastRouteTaken === 'risky' || gameState.chosenRoute === 'alpha'
        ? 650
        : gameState.chosenRoute
          ? 300
          : 0;
    const shieldBonus = Math.round((playerState.shield / Math.max(1, playerState.maxShield)) * 800);
    const timeBonus = Math.round(Math.max(100, 1400 - effectiveTime * 28));
    const precisionBonus = Math.max(0, 500 - gameState.damageHits * 150);
    return baseProgress + routeBonus + shieldBonus + timeBonus + precisionBonus;
  }

  function failLevel(reason) {
    const level = gameState.currentLevel;
    gameState.mode = GAME_MODES.FAILED;
    ui.tutorialBanner.classList.add('hidden');
    const effectiveTime = Math.max(0.01, gameState.elapsedTime - gameState.timeBonus);
    const cpStatus = level.routeChoiceMode
      ? getRouteCheckpointProgress(level)
      : { clearedCount: gameState.nextCheckpointIndex, totalCount: level.checkpoints.length };
    ui.failTitle.textContent = 'HEALTH EXHAUSTED';
    ui.failSubtitle.textContent = reason || `${level.code} hull integrity depleted before reaching DEST.`;
    ui.failCheckpoints.textContent = `${cpStatus.clearedCount} / ${cpStatus.totalCount}`;
    ui.failScore.textContent = computeLiveScore(level, effectiveTime).toLocaleString();
    ui.failOverlay.classList.remove('hidden');
  }

  function calculateVictoryStats(level, effectiveTime) {
    const cpStatus = getRouteCheckpointProgress(level);
    const healthRatio = playerState.shield / Math.max(1, playerState.maxShield);
    const baseScore = 2500;
    const cpScore = cpStatus.clearedCount * 250;
    const routeBonus = gameState.chosenRoute === 'risky' ? 850 : gameState.chosenRoute === 'safe' ? 400 : 250;
    const timeScore = Math.round(Math.max(200, 2600 - effectiveTime * 42));
    const healthScore = Math.round(healthRatio * 1200);
    const precisionScore = Math.max(0, 800 - gameState.damageHits * 200);
    const totalScore = baseScore + cpScore + routeBonus + timeScore + healthScore + precisionScore;

    let rank = 'RANK B // OMEGA SURVIVOR';
    if (totalScore >= 8000) rank = 'RANK S+ // APEX GRANDMASTER';
    else if (totalScore >= 6800) rank = 'RANK S // QUANTUM CHAMPION';
    else if (totalScore >= 5500) rank = 'RANK A // ELITE NAVIGATOR';

    const routeName =
      gameState.chosenRoute === 'risky'
        ? 'RISK SHORTCUT (+SPD / -3.0s)'
        : gameState.chosenRoute === 'safe'
          ? 'SAFE LOOP (+ARMOR / +GRIP)'
          : 'DIRECT VECTOR';
    const chainStr = gameState.portalChainHistory.length
      ? gameState.portalChainHistory.join('  >>  ')
      : 'COMPLETED';

    return {
      totalScore,
      rank,
      effectiveTime,
      checkpointsText: `${cpStatus.clearedCount} / ${cpStatus.totalCount} CLEARED`,
      healthText: `${Math.round(playerState.shield)} / ${playerState.maxShield} HP (${Math.round(healthRatio * 100)}%)`,
      routesText: `${routeName}  |  ${chainStr}`,
      performanceText: `Hits Taken: ${gameState.damageHits} (${gameState.totalDamageTaken} DMG)  •  ${gameState.timeBonus > 0 ? `-${gameState.timeBonus.toFixed(1)}s Chronoshift Applied` : 'No Chronoshift Bonus'}`
    };
  }

  function completeLevel() {
    const level = gameState.currentLevel;
    gameState.mode = GAME_MODES.COMPLETE;
    ui.tutorialBanner.classList.add('hidden');

    const prevUnlocked = gameState.unlockedLevel;
    if (level.id >= gameState.unlockedLevel && level.id < LEVELS.length) {
      gameState.unlockedLevel = level.id + 1;
      saveUnlockedLevel(gameState.unlockedLevel);
    }
    const unlockedNewSector = gameState.unlockedLevel > prevUnlocked;
    const nextLevel = LEVELS[level.id] || null;

    const effectiveTime = Math.max(0.01, gameState.elapsedTime - gameState.timeBonus);

    if (level.isFinalChallenge) {
      const stats = calculateVictoryStats(level, effectiveTime);
      ui.victoryGrade.textContent = stats.rank;
      ui.victoryPerformance.textContent = stats.performanceText;
      ui.victoryScore.textContent = stats.totalScore.toLocaleString();
      ui.victoryTime.textContent = formatTime(stats.effectiveTime);
      ui.victoryCheckpoints.textContent = stats.checkpointsText;
      ui.victoryHealth.textContent = stats.healthText;
      ui.victoryRoutes.textContent = stats.routesText;
      buildLevelSelector();
      ui.victoryOverlay.classList.remove('hidden');
      return;
    }
    const routeSummary =
      gameState.lastRouteTaken === 'risky'
        ? 'via the Risky Shortcut'
        : gameState.lastRouteTaken === 'safe'
          ? 'via the Safe Route'
          : `across ${level.code}`;

    let subtitleText = `${level.name} cleared across all ${gameState.totalLaps} laps.`;
    if (level.isTutorial) {
      subtitleText = 'Training complete. You have mastered movement, braking, checkpoints, hazards, and portal entry.';
    } else if (level.advancedPortalMode) {
      subtitleText = `Singularity portal network navigated with ${Math.round(playerState.shield)}/${playerState.maxShield} HP remaining!`;
    } else if (level.objectiveMode === 'reachExitPortal') {
      subtitleText = `Exit Portal DEST reached ${routeSummary}. Competing hazard patterns navigated!`;
    } else if (level.routeChoiceMode) {
      subtitleText =
        gameState.lastRouteTaken === 'risky'
          ? `Risky Shortcut completed! Hyperdrive Reward applied (-${gameState.timeBonus.toFixed(1)}s chronoshift bonus).`
          : 'Safe Route completed! Aegis Stabilizer secured your outer-loop finish.';
    }

    ui.completeTitle.textContent = `${level.code} COMPLETE`;
    ui.completeSubtitle.textContent = subtitleText;

    if (unlockedNewSector && nextLevel) {
      ui.completeUnlockBanner.textContent = `UNLOCKED: ${nextLevel.code} // ${nextLevel.name.toUpperCase()}`;
      ui.completeUnlockBanner.classList.remove('hidden');
    } else {
      ui.completeUnlockBanner.classList.add('hidden');
    }

    ui.completeTime.textContent = formatTime(effectiveTime);
    ui.completeScore.textContent = (1000 + computeLiveScore(level, effectiveTime)).toLocaleString();
    ui.completeShield.textContent = `${Math.round((playerState.shield / playerState.maxShield) * 100)}%`;

    if (nextLevel && nextLevel.id <= gameState.unlockedLevel) {
      ui.nextLevelBtn.classList.remove('hidden');
    } else {
      ui.nextLevelBtn.classList.add('hidden');
    }

    buildLevelSelector();
    ui.completeOverlay.classList.remove('hidden');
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
    if (level.isFinalChallenge) {
      const cpStatus = getRouteCheckpointProgress(level);
      ui.hudCheckpoints.textContent = `${cpStatus.clearedCount} / ${cpStatus.totalCount}`;
      ui.hudLapLabel.textContent = gameState.activeReward ? 'REWARD' : 'FINALE';
      if (gameState.activeReward) {
        ui.hudLap.textContent = `${gameState.activeReward.id} ${gameState.activeReward.remaining.toFixed(1)}s`;
      } else {
        ui.hudLap.textContent =
          gameState.portalStage === 0
            ? 'BRANCH -> NEXUS'
            : gameState.portalStage === 1
              ? 'NEXUS -> OMEGA'
              : gameState.portalStage === 2
                ? 'OMEGA -> P3-APEX'
                : 'THREAD FINISH';
      }
    } else if (level.advancedPortalMode) {
      const cpStatus = getRouteCheckpointProgress(level);
      ui.hudCheckpoints.textContent = `${cpStatus.clearedCount} / ${cpStatus.totalCount}`;
      ui.hudLapLabel.textContent = 'CHAIN';
      ui.hudLap.textContent =
        gameState.portalStage === 0
          ? 'BRANCH -> NEXUS'
          : gameState.portalStage === 1
            ? 'NEXUS -> OMEGA'
            : 'OMEGA -> DEST';
    } else if (level.routeChoiceMode) {
      const cpStatus = getRouteCheckpointProgress(level);
      ui.hudCheckpoints.textContent = `${cpStatus.clearedCount} / ${cpStatus.totalCount}`;
      ui.hudLapLabel.textContent = 'ROUTE';
      if (gameState.activeReward) {
        ui.hudLap.textContent = `${gameState.activeReward.id} ${gameState.activeReward.remaining.toFixed(1)}s`;
      } else if (gameState.chosenRoute === 'risky') {
        ui.hudLap.textContent = 'RISK SHORTCUT';
      } else if (gameState.chosenRoute === 'safe') {
        ui.hudLap.textContent = 'SAFE ROUTE';
      } else {
        ui.hudLap.textContent = 'CHOOSE AT C2';
      }
    } else {
      ui.hudCheckpoints.textContent = `${gameState.nextCheckpointIndex} / ${level.checkpoints.length}`;
      if (level.objectiveMode === 'reachExitPortal') {
        ui.hudLapLabel.textContent = 'OBJECTIVE';
        ui.hudLap.textContent =
          gameState.nextCheckpointIndex >= level.checkpoints.length ? 'REACH DEST' : 'CP -> DEST';
      } else {
        ui.hudLapLabel.textContent = 'LAP';
        ui.hudLap.textContent = `${gameState.lap} / ${gameState.totalLaps}`;
      }
    }
    const effectiveHudTime = Math.max(0, gameState.elapsedTime - gameState.timeBonus);
    ui.hudTimer.textContent = formatTime(effectiveHudTime);
    ui.hudScore.textContent = computeLiveScore(level, effectiveHudTime).toLocaleString();
    ui.hudSpeed.textContent = `${String(Math.round(playerState.speed)).padStart(3, '0')} u/s`;

    const shieldPct = Math.round((playerState.shield / playerState.maxShield) * 100);
    if (level.limitedHealth) {
      ui.hudShieldLabel.textContent = 'HEALTH';
      ui.hudShield.textContent = `${Math.round(playerState.shield)} / ${playerState.maxShield}`;
    } else {
      ui.hudShieldLabel.textContent = 'SHIELD';
      ui.hudShield.textContent = `${shieldPct}%`;
    }
    ui.hudShield.classList.remove('ready', 'armed', 'cooldown');
    if (shieldPct > 60) {
      ui.hudShield.classList.add('ready');
    } else if (shieldPct > 30) {
      ui.hudShield.classList.add('armed');
    } else {
      ui.hudShield.classList.add('cooldown');
    }

    const portalTime = gameState.mode === GAME_MODES.PLAYING ? gameState.hazardTime : gameState.animTime;
    const hoveredPortal = gameState.activePortalId
      ? level.portals.find((p) => p.id === gameState.activePortalId)
      : null;
    const hoveredTiming = hoveredPortal ? getPortalTimingState(hoveredPortal, portalTime) : null;

    ui.hudPortal.classList.remove('ready', 'armed', 'cooldown');
    if (playerState.portalCooldown > 0) {
      ui.hudPortal.textContent = `CD ${playerState.portalCooldown.toFixed(1)}s`;
      ui.hudPortal.classList.add('cooldown');
    } else if (hoveredTiming && hoveredTiming.state === 'jammed') {
      ui.hudPortal.textContent = `JAM ${hoveredTiming.remaining.toFixed(1)}s`;
      ui.hudPortal.classList.add('cooldown');
    } else if (gameState.activePortalId) {
      ui.hudPortal.textContent = `WARP [${gameState.activePortalId}]`;
      ui.hudPortal.classList.add('armed');
    } else {
      ui.hudPortal.textContent = 'READY';
      ui.hudPortal.classList.add('ready');
    }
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
    } else if (code === 'Space' && !e.repeat && gameState.mode === GAME_MODES.PLAYING) {
      interactWithPortal();
    } else if (
      code === 'KeyR' &&
      (gameState.mode === GAME_MODES.PLAYING ||
        gameState.mode === GAME_MODES.PAUSED ||
        gameState.mode === GAME_MODES.FAILED)
    ) {
      startGame();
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
    TutorialSystem.syncUI();
    updateHUD();
  });
  ui.resumeBtn.addEventListener('click', togglePause);
  ui.pauseRestartBtn.addEventListener('click', startGame);
  ui.quitToMenuBtn.addEventListener('click', returnToStartScreen);
  ui.nextLevelBtn.addEventListener('click', () => {
    const nextIndex = Math.min(LEVELS.length - 1, gameState.selectedLevelIndex + 1);
    selectLevel(nextIndex);
    startGame();
  });
  ui.replayBtn.addEventListener('click', startGame);
  ui.completeMenuBtn.addEventListener('click', returnToStartScreen);
  ui.failRetryBtn.addEventListener('click', startGame);
  ui.failMenuBtn.addEventListener('click', returnToStartScreen);
  ui.victoryReplayBtn.addEventListener('click', startGame);
  ui.victoryMenuBtn.addEventListener('click', returnToStartScreen);

  // ============================================================================
  // 7. PARTICLES, PORTAL INTERACTION & VEHICLE PHYSICS LOOP
  // ============================================================================
  function spawnParticle(x, y, vx, vy, life, size, color) {
    if (gameState.particles.length >= CONFIG.MAX_PARTICLES) {
      gameState.particles.shift();
    }
    gameState.particles.push({
      x,
      y,
      vx,
      vy,
      life,
      maxLife: life,
      size,
      color
    });
  }

  function spawnCollisionSparks(x, y, nx, ny, impactSpeed) {
    const count = Math.min(14, 5 + Math.floor(impactSpeed / 45));
    const baseAngle = Math.atan2(ny, nx);
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 1.9;
      const speed = 70 + Math.random() * Math.min(240, impactSpeed * 0.9);
      const angle = baseAngle + spread;
      const color = i % 2 === 0 ? '#fbbf24' : '#f43f98';
      spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        0.22 + Math.random() * 0.2,
        2 + Math.random() * 2.5,
        color
      );
    }
  }

  function spawnPortalBurst(x, y, color) {
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + Math.random() * 0.2;
      const speed = 90 + Math.random() * 170;
      spawnParticle(
        x,
        y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
        0.3 + Math.random() * 0.2,
        2.5 + Math.random() * 2.5,
        i % 3 === 0 ? '#ffffff' : color
      );
    }
  }

  function spawnWarpRing(x, y, maxRadius, color) {
    gameState.warpRings.push({
      x,
      y,
      radius: 8,
      maxRadius,
      life: 0.42,
      maxLife: 0.42,
      color
    });
  }

  function getPortalTimingState(portal, time) {
    if (!portal) {
      return { state: 'open', progress: 0, remaining: Infinity, interferenceWarn: false };
    }

    // Check temporary portal interference cycle first (EM jamming supersedes normal open state)
    let interferenceWarn = false;
    let warnRemaining = Infinity;
    if (portal.interference) {
      const { interval, jamDuration, warnDuration = 0.8, phase = 0 } = portal.interference;
      const shifted = (((time + phase * interval) % interval) + interval) % interval;
      if (shifted < jamDuration) {
        return {
          state: 'jammed',
          progress: shifted / jamDuration,
          remaining: jamDuration - shifted,
          interferenceWarn: false
        };
      }
      const untilJam = interval - shifted;
      if (untilJam <= warnDuration) {
        interferenceWarn = true;
        warnRemaining = untilJam;
      }
    }

    if (!portal.timed) {
      return { state: 'open', progress: 0, remaining: Infinity, interferenceWarn, warnRemaining };
    }
    const { openDuration, warnDuration, closedDuration, phase = 0 } = portal.timed;
    const total = openDuration + warnDuration + closedDuration;
    const shifted = (((time + phase * total) % total) + total) % total;

    if (shifted < openDuration) {
      return {
        state: 'open',
        progress: shifted / openDuration,
        remaining: openDuration - shifted,
        interferenceWarn,
        warnRemaining
      };
    }
    if (shifted < openDuration + warnDuration) {
      const w = shifted - openDuration;
      return {
        state: 'warn',
        progress: w / warnDuration,
        remaining: warnDuration - w,
        interferenceWarn,
        warnRemaining
      };
    }
    const c = shifted - openDuration - warnDuration;
    return {
      state: 'closed',
      progress: c / closedDuration,
      remaining: closedDuration - c,
      interferenceWarn,
      warnRemaining
    };
  }

  function getRouteCheckpointProgress(level) {
    const cleared = gameState.clearedCheckpointIds;
    const hasC1 = cleared.includes(1);
    const hasC2 = cleared.includes(2);
    const activeCheckpoints = [];

    if (level.advancedPortalMode) {
      if (!hasC1) {
        const cp1 = level.checkpoints.find((c) => c.id === 1);
        if (cp1) activeCheckpoints.push(cp1);
      } else if (!hasC2) {
        const cp2 = level.checkpoints.find((c) => c.id === 2);
        if (cp2) activeCheckpoints.push(cp2);
      } else if (gameState.portalStage === 0) {
        if (!gameState.chosenRoute) {
          level.checkpoints.filter((c) => c.stage === 'branch').forEach((c) => activeCheckpoints.push(c));
        } else {
          const nextBranch = level.checkpoints.find(
            (c) => c.route === gameState.chosenRoute && !cleared.includes(c.id)
          );
          if (nextBranch) activeCheckpoints.push(nextBranch);
        }
      } else if (gameState.portalStage === 1) {
        const cpNexus = level.checkpoints.find((c) => c.stage === 'nexus' && !cleared.includes(c.id));
        if (cpNexus) activeCheckpoints.push(cpNexus);
      } else if (level.isFinalChallenge && gameState.portalStage === 2) {
        const cpSouth = level.checkpoints.find((c) => c.stage === 'south' && !cleared.includes(c.id));
        if (cpSouth) activeCheckpoints.push(cpSouth);
      } else {
        const cpFinal = level.checkpoints.find((c) => c.stage === 'final' && !cleared.includes(c.id));
        if (cpFinal) activeCheckpoints.push(cpFinal);
      }

      const cpFinal = level.checkpoints.find((c) => c.stage === 'final');
      const requiredStage = level.isFinalChallenge ? 3 : 2;
      const readyForFinish = Boolean(gameState.portalStage >= requiredStage && cpFinal && cleared.includes(cpFinal.id));
      return {
        activeCheckpoints,
        clearedCount: cleared.length,
        totalCount: level.isFinalChallenge ? 6 : 5,
        readyForFinish
      };
    }

    if (!hasC1) {
      const cp1 = level.checkpoints.find((c) => c.id === 1);
      if (cp1) activeCheckpoints.push(cp1);
    } else if (!hasC2) {
      const cp2 = level.checkpoints.find((c) => c.id === 2);
      if (cp2) activeCheckpoints.push(cp2);
    } else if (!gameState.routePortalCompleted) {
      if (!gameState.chosenRoute) {
        level.checkpoints.filter((c) => c.id === '3R' || c.id === '3S').forEach((c) => activeCheckpoints.push(c));
      } else {
        const nextBranch = level.checkpoints.find(
          (c) => c.route === gameState.chosenRoute && !cleared.includes(c.id)
        );
        if (nextBranch) activeCheckpoints.push(nextBranch);
      }
    } else {
      const cpExit = level.checkpoints.find((c) => c.stage === 'postPortal');
      if (cpExit && !cleared.includes(cpExit.id)) {
        activeCheckpoints.push(cpExit);
      }
    }

    const totalCount = 5;
    const cpExit = level.checkpoints.find((c) => c.stage === 'postPortal');
    const readyForFinish = Boolean(gameState.routePortalCompleted && cpExit && cleared.includes(cpExit.id));

    return {
      activeCheckpoints,
      clearedCount: cleared.length,
      totalCount,
      readyForFinish
    };
  }

  function isRouteReadyForPortal(portal, level) {
    if (!level.routeChoiceMode) return true;
    const cleared = gameState.clearedCheckpointIds;
    if (!cleared.includes(1) || !cleared.includes(2)) return false;

    if (level.advancedPortalMode) {
      if ((portal.requiredStage || 0) > gameState.portalStage) {
        return false;
      }
      if (portal.route) {
        return level.checkpoints.filter((c) => c.route === portal.route).every((c) => cleared.includes(c.id));
      }
      const reqStage = portal.stage || 'nexus';
      return level.checkpoints.filter((c) => c.stage === reqStage).every((c) => cleared.includes(c.id));
    }

    const branchCps = level.checkpoints.filter((c) => c.route === portal.route);
    return branchCps.every((c) => cleared.includes(c.id));
  }

  function activatePortal(entryPortal) {
    if (!entryPortal || entryPortal.role !== 'entrance' || playerState.portalCooldown > 0) {
      return false;
    }

    const level = gameState.currentLevel;
    const portalTime = gameState.mode === GAME_MODES.PLAYING ? gameState.hazardTime : gameState.animTime;
    const timing = getPortalTimingState(entryPortal, portalTime);
    if (timing.state === 'jammed') {
      spawnFloatingText(entryPortal.x, entryPortal.y - 34, `INTERFERENCE (${timing.remaining.toFixed(1)}s)`, '#ff2a6d');
      return false;
    }
    if (timing.state === 'closed') {
      spawnFloatingText(entryPortal.x, entryPortal.y - 34, `PORTAL LOCKED (${timing.remaining.toFixed(1)}s)`, '#fbbf24');
      return false;
    }
    if (level.routeChoiceMode && !isRouteReadyForPortal(entryPortal, level)) {
      spawnFloatingText(entryPortal.x, entryPortal.y - 34, 'CLEAR ROUTE CHECKPOINTS', '#fbbf24');
      return false;
    }

    const exitPortal = level.portals.find((p) => p.id === entryPortal.targetId);
    const dest = entryPortal.dest || (exitPortal ? { x: exitPortal.x, y: exitPortal.y, angle: exitPortal.exitAngle } : null);
    if (!dest) return false;

    const exitColor = exitPortal ? exitPortal.color : '#34d399';
    spawnPortalBurst(playerState.x, playerState.y, entryPortal.color);
    spawnWarpRing(entryPortal.x, entryPortal.y, entryPortal.r * 2.4, entryPortal.color);

    // Apply route-specific reward before velocity projection so speed cap applies immediately
    let rewardBoostCap = 1;
    if (entryPortal.reward && !gameState.routePortalCompleted) {
      const rw = entryPortal.reward;
      if (rw.shieldBonus) {
        playerState.shield = Math.min(playerState.maxShield, playerState.shield + rw.shieldBonus);
      }
      if (rw.timeBonus) {
        gameState.timeBonus += rw.timeBonus;
      }
      gameState.activeReward = {
        id: rw.id,
        label: rw.label,
        speedCapMultiplier: rw.speedCapMultiplier || 1,
        accelMultiplier: rw.accelMultiplier || 1,
        damageScale: typeof rw.damageScale === 'number' ? rw.damageScale : 1,
        gripMultiplier: rw.gripMultiplier || 1,
        remaining: rw.duration || 6.0,
        color: rw.color || entryPortal.color
      };
      rewardBoostCap = rw.speedCapMultiplier || 1;
    }

    // Velocity adjustment: boost/preserve speed & orient cleanly along destination exit axis
    const currentSpeed = Math.hypot(playerState.vx, playerState.vy);
    const multiplier = entryPortal.speedMultiplier || 1.1;
    const minExit = entryPortal.minExitSpeed || 220;
    const effectiveMaxSpeed = CONFIG.PLAYER.MAX_SPEED * rewardBoostCap;
    const adjustedSpeed = CollisionSystem.clamp(
      Math.max(currentSpeed * multiplier, minExit),
      minExit,
      effectiveMaxSpeed
    );

    const exitAngle = typeof dest.angle === 'number' ? dest.angle : playerState.angle;
    const dirX = Math.cos(exitAngle);
    const dirY = Math.sin(exitAngle);

    playerState.x = dest.x + dirX * 10;
    playerState.y = dest.y + dirY * 10;
    playerState.angle = exitAngle;
    playerState.angularVelocity = 0;
    playerState.vx = dirX * adjustedSpeed;
    playerState.vy = dirY * adjustedSpeed;
    playerState.speed = adjustedSpeed;
    playerState.trail = [];
    playerState.portalCooldown = CONFIG.PLAYER.PORTAL_COOLDOWN;

    gameState.lastRouteTaken = entryPortal.route || null;
    if (entryPortal.route && !gameState.chosenRoute) {
      gameState.chosenRoute = entryPortal.route;
    }
    if (level.routeChoiceMode) {
      gameState.routePortalCompleted = true;
    }
    if (typeof entryPortal.nextPortalStage === 'number') {
      gameState.portalStage = Math.max(gameState.portalStage, entryPortal.nextPortalStage);
    }
    gameState.portalChainHistory.push(`${entryPortal.id} -> ${exitPortal ? exitPortal.id : 'EXIT'}`);
    gameState.warpFlash = 0.85;
    gameState.activePortalId = null;
    gameState.tutorial.portalWarped = true;

    spawnPortalBurst(playerState.x, playerState.y, exitColor);
    spawnWarpRing(dest.x, dest.y, (exitPortal ? exitPortal.r : 26) * 2.7, exitColor);

    if (entryPortal.reward && gameState.activeReward) {
      spawnFloatingText(dest.x, dest.y - 36, gameState.activeReward.label, gameState.activeReward.color);
    } else if (level.advancedPortalMode && exitPortal) {
      spawnFloatingText(dest.x, dest.y - 32, `LINKED -> ${exitPortal.id}`, exitColor);
    }

    if (!level.advancedPortalMode && level.objectiveMode === 'reachExitPortal') {
      if (gameState.nextCheckpointIndex >= level.checkpoints.length) {
        playerState.invulnTimer = 1.0;
        gameState.pendingExitComplete = 0.38;
        spawnFloatingText(dest.x, dest.y - 34, 'EXIT PORTAL REACHED!', '#34d399');
      } else {
        spawnFloatingText(dest.x, dest.y - 34, 'CLEAR CHECKPOINTS FIRST', '#fbbf24');
      }
    }
    return true;
  }

  function interactWithPortal() {
    if (!gameState.activePortalId || playerState.portalCooldown > 0) {
      return false;
    }
    const entryPortal = gameState.currentLevel.portals.find((p) => p.id === gameState.activePortalId);
    return activatePortal(entryPortal);
  }

  function spawnFloatingText(x, y, text, color) {
    gameState.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 0.95,
      maxLife: 0.95
    });
  }

  // ============================================================================
  // 7B. DYNAMIC HAZARD SYSTEM (Independent of Portal Activation)
  // ============================================================================
  const HazardSystem = {
    getCycleState(safeDuration, warnDuration, activeDuration, phase, time) {
      const total = safeDuration + warnDuration + activeDuration;
      const shifted = (((time + phase * total) % total) + total) % total;

      if (shifted < safeDuration) {
        return { state: 'safe', progress: shifted / safeDuration, remaining: safeDuration - shifted };
      }
      if (shifted < safeDuration + warnDuration) {
        const w = shifted - safeDuration;
        return { state: 'warn', progress: w / warnDuration, remaining: warnDuration - w };
      }
      const a = shifted - safeDuration - warnDuration;
      return { state: 'active', progress: a / activeDuration, remaining: activeDuration - a };
    },

    evaluate(hazard, time) {
      if (hazard.type === 'movingLaser') {
        const u = 0.5 - 0.5 * Math.cos(((time / hazard.period) + (hazard.phase || 0)) * Math.PI * 2);
        return {
          state: 'active',
          nearTurn: u < 0.08 || u > 0.92,
          x1: hazard.ax + hazard.sweepX * u,
          y1: hazard.ay + hazard.sweepY * u,
          x2: hazard.bx + hazard.sweepX * u,
          y2: hazard.by + hazard.sweepY * u
        };
      }

      if (hazard.type === 'rotator' || hazard.type === 'rotatingLaser') {
        const baseAngle = time * hazard.angularSpeed + (hazard.phase || 0) * Math.PI * 2;
        const count = hazard.type === 'rotatingLaser' ? hazard.beamCount : hazard.armCount;
        const reach = hazard.type === 'rotatingLaser' ? hazard.beamLength : hazard.armLength;
        const arms = [];
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (i * Math.PI * 2) / count;
          arms.push({
            x2: hazard.cx + Math.cos(a) * reach,
            y2: hazard.cy + Math.sin(a) * reach
          });
        }
        return { state: 'active', baseAngle, arms };
      }

      if (hazard.type === 'changingSafeZone') {
        const slots = hazard.slots || 2;
        const hold = hazard.holdDuration || 1.4;
        const warn = hazard.warnDuration || 0.7;
        const total = hold * slots;
        const shifted = (((time + (hazard.phase || 0) * total) % total) + total) % total;
        const safeIndex = Math.floor(shifted / hold) % slots;
        const nextSafeIndex = (safeIndex + 1) % slots;
        const intoSlot = shifted - Math.floor(shifted / hold) * hold;
        const remaining = hold - intoSlot;
        const isWarn = remaining <= warn;
        const rects = [];
        for (let s = 0; s < slots; s++) {
          if (hazard.split === 'vertical') {
            const sw = hazard.w / slots;
            rects.push({ x: hazard.x + s * sw, y: hazard.y, w: sw, h: hazard.h });
          } else {
            const sh = hazard.h / slots;
            rects.push({ x: hazard.x, y: hazard.y + s * sh, w: hazard.w, h: sh });
          }
        }
        return { state: 'active', safeIndex, nextSafeIndex, isWarn, remaining, warnProgress: isWarn ? 1 - remaining / warn : 0, rects };
      }

      if (hazard.type === 'electricBarrier') {
        return this.getCycleState(
          hazard.safeDuration,
          hazard.warnDuration,
          hazard.activeDuration,
          hazard.phase || 0,
          time
        );
      }

      if (hazard.type === 'dangerZone') {
        return this.getCycleState(
          hazard.safeDuration,
          hazard.warnDuration,
          hazard.activeDuration,
          hazard.phase || 0,
          time
        );
      }

      if (hazard.type === 'energyWave') {
        const interval = hazard.interval;
        const shifted = (((time + (hazard.phase || 0) * interval) % interval) + interval) % interval;
        const travelTime = (hazard.maxR - hazard.minR) / hazard.speed;
        if (shifted < travelTime) {
          return {
            state: 'active',
            radius: hazard.minR + shifted * hazard.speed,
            progress: shifted / travelTime
          };
        }
        const idleLeft = interval - shifted;
        if (idleLeft <= hazard.warnDuration) {
          return {
            state: 'warn',
            radius: hazard.minR,
            progress: 1 - idleLeft / hazard.warnDuration
          };
        }
        return { state: 'safe', radius: hazard.minR, progress: 0 };
      }

      return { state: 'safe' };
    },

    applyDamage(player, level, damage, nx, ny, knockback, speedFactor, color, tag) {
      if (player.invulnTimer > 0) return;

      const damageScale = gameState.activeReward ? gameState.activeReward.damageScale : 1;
      const actualDamage = Math.max(1, Math.round(damage * damageScale));
      player.shield = Math.max(0, player.shield - actualDamage);
      gameState.damageHits += 1;
      gameState.totalDamageTaken += actualDamage;
      player.invulnTimer = CONFIG.PLAYER.HIT_INVULN_TIME;
      player.timeSinceDamage = 0;
      player.hitFlash = 1;

      player.vx = player.vx * speedFactor + nx * knockback;
      player.vy = player.vy * speedFactor + ny * knockback;

      gameState.damageFlash = 0.9;
      gameState.screenShake = Math.max(gameState.screenShake, 9);
      spawnCollisionSparks(player.x, player.y, nx, ny, 240);
      spawnFloatingText(
        player.x,
        player.y - 22,
        damageScale < 1 ? `-${actualDamage} ${tag} (ARMOR)` : `-${actualDamage} ${tag}`,
        color
      );

      if (player.shield <= 0) {
        if (level.limitedHealth) {
          spawnPortalBurst(player.x, player.y, '#ff2a6d');
          failLevel(`${level.code}: ${tag} exhausted your limited hull health (${player.maxShield} HP).`);
          return;
        }
        // Shield overload: respawn safely at last cleared checkpoint or start
        spawnPortalBurst(player.x, player.y, '#ff2a6d');
        let anchor = level.start;
        if (level.routeChoiceMode) {
          if (gameState.routePortalCompleted) {
            anchor = level.portals.find((p) => p.role === 'exit') || level.start;
          } else if (gameState.clearedCheckpointIds.length > 0) {
            const lastId = gameState.clearedCheckpointIds[gameState.clearedCheckpointIds.length - 1];
            anchor = level.checkpoints.find((c) => c.id === lastId) || level.start;
          }
        } else if (gameState.nextCheckpointIndex > 0) {
          anchor = level.checkpoints[gameState.nextCheckpointIndex - 1];
        }
        player.x = anchor.x;
        player.y = anchor.y;
        player.vx = 0;
        player.vy = 0;
        player.angularVelocity = 0;
        if (anchor === level.start) {
          player.angle = level.start.angle;
        }
        player.trail = [];
        player.shield = player.maxShield;
        player.invulnTimer = 1.35;
        spawnPortalBurst(player.x, player.y, '#22d3ee');
        spawnFloatingText(player.x, player.y - 28, 'SHIELD OVERLOAD // RESPAWN', '#ff2a6d');
      }
    },

    resolveHazards(player, level, time) {
      const hazards = level.hazards || [];
      const px = player.x;
      const py = player.y;
      const pr = player.radius;

      for (let i = 0; i < hazards.length; i++) {
        const h = hazards[i];
        const evalState = this.evaluate(h, time);

        if (h.type === 'movingLaser') {
          const hitR = pr + h.thickness * 0.5;
          const minX = Math.min(evalState.x1, evalState.x2) - hitR;
          const maxX = Math.max(evalState.x1, evalState.x2) + hitR;
          const minY = Math.min(evalState.y1, evalState.y2) - hitR;
          const maxY = Math.max(evalState.y1, evalState.y2) + hitR;
          if (px < minX || px > maxX || py < minY || py > maxY) continue;

          const info = CollisionSystem.pointToSegmentInfo(
            px,
            py,
            evalState.x1,
            evalState.y1,
            evalState.x2,
            evalState.y2
          );
          if (info.distSq <= hitR * hitR) {
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.LASER_DAMAGE,
              info.nx,
              info.ny,
              210,
              0.55,
              '#ff2a6d',
              'LASER'
            );
          }
        } else if (h.type === 'electricBarrier' && evalState.state === 'active') {
          const hitR = pr + 5;
          const minX = Math.min(h.x1, h.x2) - hitR;
          const maxX = Math.max(h.x1, h.x2) + hitR;
          const minY = Math.min(h.y1, h.y2) - hitR;
          const maxY = Math.max(h.y1, h.y2) + hitR;
          if (px < minX || px > maxX || py < minY || py > maxY) continue;

          const info = CollisionSystem.pointToSegmentInfo(px, py, h.x1, h.y1, h.x2, h.y2);
          if (info.distSq <= hitR * hitR) {
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.ELECTRIC_DAMAGE,
              info.nx,
              info.ny,
              250,
              0.45,
              '#a855f7',
              'SHOCK'
            );
          }
        } else if (h.type === 'rotator') {
          const maxReach = pr + h.armLength + h.armWidth * 0.5;
          if (Math.abs(px - h.cx) > maxReach || Math.abs(py - h.cy) > maxReach) continue;

          // Central hub collision
          if (CollisionSystem.circleIntersectsCircle(px, py, pr, h.cx, h.cy, 12)) {
            const dx = px - h.cx;
            const dy = py - h.cy;
            const len = Math.hypot(dx, dy) || 1;
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.ROTATOR_DAMAGE,
              dx / len,
              dy / len,
              220,
              0.5,
              '#fbbf24',
              'BLADE'
            );
            continue;
          }
          // Rotating blades
          for (let a = 0; a < evalState.arms.length; a++) {
            const arm = evalState.arms[a];
            const info = CollisionSystem.pointToSegmentInfo(px, py, h.cx, h.cy, arm.x2, arm.y2);
            const hitR = pr + h.armWidth * 0.5;
            if (info.distSq <= hitR * hitR) {
              this.applyDamage(
                player,
                level,
                CONFIG.HAZARDS.ROTATOR_DAMAGE,
                info.nx,
                info.ny,
                235,
                0.55,
                '#fbbf24',
                'BLADE'
              );
              break;
            }
          }
        } else if (h.type === 'energyWave' && evalState.state === 'active') {
          const waveMargin = evalState.radius + pr + h.thickness * 0.5;
          if (Math.abs(px - h.cx) > waveMargin || Math.abs(py - h.cy) > waveMargin) continue;

          const dx = px - h.cx;
          const dy = py - h.cy;
          const dist = Math.hypot(dx, dy);
          if (Math.abs(dist - evalState.radius) <= pr + h.thickness * 0.5) {
            const nx = dist > 1e-4 ? dx / dist : 1;
            const ny = dist > 1e-4 ? dy / dist : 0;
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.WAVE_DAMAGE,
              nx,
              ny,
              195,
              0.68,
              '#22d3ee',
              'WAVE'
            );
          }
        } else if (h.type === 'rotatingLaser') {
          const maxReach = pr + h.beamLength + h.thickness * 0.5;
          if (Math.abs(px - h.cx) > maxReach || Math.abs(py - h.cy) > maxReach) continue;

          if (CollisionSystem.circleIntersectsCircle(px, py, pr, h.cx, h.cy, 11)) {
            const dx = px - h.cx;
            const dy = py - h.cy;
            const len = Math.hypot(dx, dy) || 1;
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.LASER_DAMAGE,
              dx / len,
              dy / len,
              215,
              0.5,
              '#ff2a6d',
              'ROTLASER'
            );
            continue;
          }
          for (let a = 0; a < evalState.arms.length; a++) {
            const arm = evalState.arms[a];
            const info = CollisionSystem.pointToSegmentInfo(px, py, h.cx, h.cy, arm.x2, arm.y2);
            const hitR = pr + h.thickness * 0.5;
            if (info.distSq <= hitR * hitR) {
              this.applyDamage(
                player,
                level,
                CONFIG.HAZARDS.LASER_DAMAGE,
                info.nx,
                info.ny,
                225,
                0.55,
                '#ff2a6d',
                'LASER'
              );
              break;
            }
          }
        } else if (h.type === 'changingSafeZone') {
          if (px + pr < h.x || px - pr > h.x + h.w || py + pr < h.y || py - pr > h.y + h.h) continue;
          for (let s = 0; s < evalState.rects.length; s++) {
            if (s === evalState.safeIndex) continue;
            const rect = evalState.rects[s];
            if (CollisionSystem.circleIntersectsRect(player.x, player.y, player.radius, rect)) {
              const cx = rect.x + rect.w * 0.5;
              const cy = rect.y + rect.h * 0.5;
              const dx = player.x - cx;
              const dy = player.y - cy;
              const len = Math.hypot(dx, dy) || 1;
              this.applyDamage(
                player,
                level,
                CONFIG.HAZARDS.DANGER_ZONE_DAMAGE,
                dx / len,
                dy / len,
                175,
                0.55,
                '#f43f98',
                'PLASMA'
              );
              break;
            }
          }
        } else if (h.type === 'dangerZone' && evalState.state === 'active') {
          const hit =
            h.shape === 'circle'
              ? CollisionSystem.circleIntersectsCircle(player.x, player.y, player.radius, h.x, h.y, h.r)
              : CollisionSystem.circleIntersectsRect(player.x, player.y, player.radius, h);
          if (hit) {
            const cx = h.shape === 'circle' ? h.x : h.x + h.w * 0.5;
            const cy = h.shape === 'circle' ? h.y : h.y + h.h * 0.5;
            const dx = player.x - cx;
            const dy = player.y - cy;
            const len = Math.hypot(dx, dy) || 1;
            this.applyDamage(
              player,
              level,
              CONFIG.HAZARDS.DANGER_ZONE_DAMAGE,
              dx / len,
              dy / len,
              180,
              0.5,
              '#f43f98',
              'PLASMA'
            );
          }
        }
      }
    }
  };

  // ============================================================================
  // 7C. TUTORIAL SYSTEM (Level 1 Guided Training)
  // ============================================================================
  const TutorialSystem = {
    STEPS: [
      {
        title: 'ACCELERATION & MOVEMENT',
        html: 'Hold <kbd>W</kbd> or <kbd>&#8593;</kbd> to ignite thrusters and accelerate down the straight.',
        target: () => ({ x: 460, y: 615, label: 'THRUST' })
      },
      {
        title: 'BRAKING CONTROL',
        html: 'Tap <kbd>S</kbd> or <kbd>&#8595;</kbd> to apply brakes and scrub speed smoothly.',
        target: () => ({ x: 760, y: 615, label: 'BRAKE' })
      },
      {
        title: 'STEERING & CHECKPOINTS',
        html: 'Use <kbd>A</kbd>/<kbd>D</kbd> or <kbd>&#8592;</kbd>/<kbd>&#8594;</kbd> to steer through Checkpoint <strong>C1</strong>.',
        target: () => ({ x: 960, y: 615, label: 'C1' })
      },
      {
        title: 'BASIC HAZARD TIMING',
        html: 'Watch the timed plasma zone (<span style="color:#34d399">SAFE</span> &#8594; <span style="color:#fbbf24">CHARGING</span> &#8594; <span style="color:#ff2a6d">DANGER</span>) and pass safely!',
        target: () => ({ x: 1145, y: 438, label: 'TIMING' })
      },
      {
        title: 'SAFE PORTAL ENTRY',
        html: 'Drive into Safe Portal <strong>S-IN</strong> (auto-warps on contact, or press <kbd>SPACE</kbd>) to jump to <strong>DEST</strong>.',
        target: () => ({ x: 1145, y: 215, label: 'S-IN' })
      },
      {
        title: 'COMPLETE SECTOR 01',
        html: 'Pass Checkpoint <strong>C2</strong> and cross the green Finish Gate to unlock <strong>Sector 02</strong>!',
        target: () =>
          gameState.nextCheckpointIndex < 2
            ? { x: 210, y: 110, label: 'C2' }
            : { x: 253, y: 615, label: 'FINISH' }
      }
    ],

    update(dt) {
      const level = gameState.currentLevel;
      if (!level.isTutorial || gameState.mode !== GAME_MODES.PLAYING) {
        return;
      }

      const tut = gameState.tutorial;
      if (playerState.thrusting && playerState.speed > 130) {
        tut.accelTime += dt;
      }
      if (playerState.braking || playerState.reversing) {
        tut.brakeTime += dt;
      }
      if (Math.abs(playerState.angularVelocity) > 0.8) {
        tut.steerTime += dt;
      }
      if (playerState.x > 1020 && playerState.y < 370) {
        tut.passedHazard = true;
      }

      // Advance steps cleanly (and catch up if player completes later goals early)
      if (tut.stepIndex === 0 && (tut.accelTime >= 0.35 || playerState.x > 360)) {
        tut.stepIndex = 1;
      }
      if (tut.stepIndex === 1 && (tut.brakeTime >= 0.12 || gameState.nextCheckpointIndex >= 1)) {
        tut.stepIndex = 2;
      }
      if (tut.stepIndex === 2 && gameState.nextCheckpointIndex >= 1) {
        tut.stepIndex = 3;
      }
      if (tut.stepIndex === 3 && (tut.passedHazard || tut.portalWarped)) {
        tut.stepIndex = 4;
      }
      if (tut.stepIndex === 4 && tut.portalWarped) {
        tut.stepIndex = 5;
      }

      this.syncUI();
    },

    syncUI() {
      const level = gameState.currentLevel;
      if (!level.isTutorial || gameState.mode !== GAME_MODES.PLAYING) {
        ui.tutorialBanner.classList.add('hidden');
        return;
      }

      ui.tutorialBanner.classList.remove('hidden');
      const idx = Math.min(this.STEPS.length - 1, gameState.tutorial.stepIndex);
      const step = this.STEPS[idx];

      ui.tutorialStepBadge.textContent = `TRAINING ${idx + 1} / ${this.STEPS.length}`;
      ui.tutorialStepTitle.textContent = step.title;
      ui.tutorialStepText.innerHTML = step.html;

      ui.tutorialDots.innerHTML = this.STEPS.map((_, i) => {
        const cls = i < idx ? 'done' : i === idx ? 'active' : '';
        return `<span class="tutorial-dot ${cls}"></span>`;
      }).join('');
    },

    renderGuide() {
      const level = gameState.currentLevel;
      if (!level.isTutorial || gameState.mode !== GAME_MODES.PLAYING) {
        return;
      }
      const step = this.STEPS[Math.min(this.STEPS.length - 1, gameState.tutorial.stepIndex)];
      const tgt = step.target();
      if (!tgt) return;

      const pulse = 1 + Math.sin(gameState.animTime * 6) * 0.16;
      ctx.save();
      ctx.translate(tgt.x, tgt.y);
      ctx.strokeStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 44 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  };

  function updateWarpEffects(dt) {
    if (gameState.warpFlash > 0) {
      gameState.warpFlash = Math.max(0, gameState.warpFlash - dt * 2.8);
    }
    if (gameState.damageFlash > 0) {
      gameState.damageFlash = Math.max(0, gameState.damageFlash - dt * 2.6);
    }
    if (gameState.screenShake > 0) {
      gameState.screenShake = Math.max(0, gameState.screenShake - dt * 28);
    }
    for (let i = gameState.warpRings.length - 1; i >= 0; i--) {
      const ring = gameState.warpRings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        gameState.warpRings.splice(i, 1);
      } else {
        const progress = 1 - ring.life / ring.maxLife;
        ring.radius = 10 + (ring.maxRadius - 10) * progress;
      }
    }
    for (let i = gameState.floatingTexts.length - 1; i >= 0; i--) {
      const ft = gameState.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        gameState.floatingTexts.splice(i, 1);
      } else {
        ft.y -= 28 * dt;
      }
    }
  }

  function updateParticles(dt) {
    for (let i = gameState.particles.length - 1; i >= 0; i--) {
      const p = gameState.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        gameState.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-4.5 * dt);
      p.vy *= Math.exp(-4.5 * dt);
    }
  }

  function updatePlayer(dt) {
    const keys = gameState.keys;
    const up = keys.KeyW || keys.ArrowUp;
    const down = keys.KeyS || keys.ArrowDown;
    const left = keys.KeyA || keys.ArrowLeft;
    const right = keys.KeyD || keys.ArrowRight;

    if (playerState.portalCooldown > 0) {
      playerState.portalCooldown = Math.max(0, playerState.portalCooldown - dt);
    }
    if (playerState.invulnTimer > 0) {
      playerState.invulnTimer = Math.max(0, playerState.invulnTimer - dt);
    }
    if (playerState.hitFlash > 0) {
      playerState.hitFlash = Math.max(0, playerState.hitFlash - dt * 4.5);
    }

    // Passive shield recharge after brief out-of-combat window (disabled on limitedHealth sectors)
    playerState.timeSinceDamage += dt;
    if (
      !gameState.currentLevel.disableShieldRegen &&
      playerState.shield < playerState.maxShield &&
      playerState.timeSinceDamage >= CONFIG.PLAYER.SHIELD_REGEN_DELAY
    ) {
      playerState.shield = Math.min(
        playerState.maxShield,
        playerState.shield + CONFIG.PLAYER.SHIELD_REGEN_RATE * dt
      );
    }

    // Smooth steering with angular acceleration and damping
    const turnInput = (right ? 1 : 0) - (left ? 1 : 0);
    if (turnInput !== 0) {
      playerState.angularVelocity += turnInput * CONFIG.PLAYER.TURN_ACCEL * dt;
      playerState.angularVelocity = CollisionSystem.clamp(
        playerState.angularVelocity,
        -CONFIG.PLAYER.MAX_TURN_SPEED,
        CONFIG.PLAYER.MAX_TURN_SPEED
      );
    } else {
      playerState.angularVelocity *= Math.exp(-CONFIG.PLAYER.TURN_DAMPING * dt);
    }

    playerState.angle += playerState.angularVelocity * dt;
    const targetBank = (playerState.angularVelocity / CONFIG.PLAYER.MAX_TURN_SPEED) * 0.24;
    playerState.bankAngle += (targetBank - playerState.bankAngle) * Math.min(1, dt * 12);

    const dirX = Math.cos(playerState.angle);
    const dirY = Math.sin(playerState.angle);
    const rightX = -dirY;
    const rightY = dirX;

    // Project velocity onto vehicle forward & lateral axes for crisp grip + drift
    let forwardVel = playerState.vx * dirX + playerState.vy * dirY;
    let lateralVel = playerState.vx * rightX + playerState.vy * rightY;

    playerState.thrusting = Boolean(up);
    playerState.braking = Boolean(down && !up && forwardVel > 25);
    playerState.reversing = Boolean(down && !up && forwardVel <= 25);

    const reward = gameState.activeReward;
    const effectiveAccel = CONFIG.PLAYER.ACCELERATION * (reward ? reward.accelMultiplier : 1);
    const effectiveMaxSpeed = CONFIG.PLAYER.MAX_SPEED * (reward ? reward.speedCapMultiplier : 1);
    const effectiveGrip = CONFIG.PLAYER.LATERAL_GRIP * (reward ? reward.gripMultiplier : 1);

    if (up) {
      forwardVel += effectiveAccel * dt;
    } else if (down) {
      if (forwardVel > 25) {
        forwardVel = Math.max(0, forwardVel - CONFIG.PLAYER.BRAKE_DECEL * dt);
      } else {
        forwardVel -= CONFIG.PLAYER.REVERSE_ACCEL * dt;
      }
    }

    // Friction and lateral grip
    const linearFriction = Math.exp(-CONFIG.PLAYER.LINEAR_DAMPING * dt);
    const lateralFriction = Math.exp(-effectiveGrip * dt);
    forwardVel *= linearFriction;
    lateralVel *= lateralFriction;

    // Enforce forward & reverse velocity limits
    forwardVel = CollisionSystem.clamp(
      forwardVel,
      -CONFIG.PLAYER.MAX_REVERSE_SPEED,
      effectiveMaxSpeed
    );

    playerState.vx = dirX * forwardVel + rightX * lateralVel;
    playerState.vy = dirY * forwardVel + rightY * lateralVel;

    const rawSpeed = Math.hypot(playerState.vx, playerState.vy);
    if (rawSpeed > effectiveMaxSpeed) {
      const scale = effectiveMaxSpeed / rawSpeed;
      playerState.vx *= scale;
      playerState.vy *= scale;
    }

    playerState.x += playerState.vx * dt;
    playerState.y += playerState.vy * dt;

    CollisionSystem.resolveAll(playerState, gameState.currentLevel);
    HazardSystem.resolveHazards(playerState, gameState.currentLevel, gameState.hazardTime);

    playerState.speed = Math.hypot(playerState.vx, playerState.vy);

    // Smooth engine glow intensity (idle pulse + throttle + speed)
    const speedRatio = playerState.speed / CONFIG.PLAYER.MAX_SPEED;
    const targetThrust = playerState.thrusting ? 1 : Math.max(0.18, speedRatio * 0.55);
    playerState.thrustFactor += (targetThrust - playerState.thrustFactor) * Math.min(1, dt * 10);

    // Exhaust & drift particles
    if (playerState.thrusting && Math.random() < 0.85) {
      const nozzleSpread = (Math.random() < 0.5 ? -5 : 5);
      const px = playerState.x - dirX * 14 + rightX * nozzleSpread;
      const py = playerState.y - dirY * 14 + rightY * nozzleSpread;
      const pSpeed = 90 + Math.random() * 80;
      spawnParticle(
        px,
        py,
        -dirX * pSpeed + (Math.random() - 0.5) * 35,
        -dirY * pSpeed + (Math.random() - 0.5) * 35,
        0.16 + Math.random() * 0.14,
        2 + Math.random() * 2,
        Math.random() < 0.55 ? '#22d3ee' : '#f43f98'
      );
    } else if ((playerState.braking || Math.abs(lateralVel) > 95) && Math.random() < 0.5) {
      spawnParticle(
        playerState.x - dirX * 10,
        playerState.y - dirY * 10,
        (Math.random() - 0.5) * 45,
        (Math.random() - 0.5) * 45,
        0.18,
        2.2,
        '#fbbf24'
      );
    }

    // Record neon thruster trail
    playerState.trail.push({ x: playerState.x, y: playerState.y });
    if (playerState.trail.length > CONFIG.PLAYER.TRAIL_LENGTH) {
      playerState.trail.shift();
    }
  }

  function update(dt) {
    gameState.animTime += dt;
    updateParticles(dt);
    updateWarpEffects(dt);

    if (gameState.mode !== GAME_MODES.PLAYING) {
      return;
    }

    gameState.elapsedTime += dt;
    gameState.hazardTime += dt;
    if (gameState.exitHintCooldown > 0) {
      gameState.exitHintCooldown = Math.max(0, gameState.exitHintCooldown - dt);
    }
    if (gameState.portalNoticeCooldown > 0) {
      gameState.portalNoticeCooldown = Math.max(0, gameState.portalNoticeCooldown - dt);
    }
    if (gameState.activeReward) {
      gameState.activeReward.remaining = Math.max(0, gameState.activeReward.remaining - dt);
      if (gameState.activeReward.remaining === 0) {
        spawnFloatingText(playerState.x, playerState.y - 26, `${gameState.activeReward.id} ENDED`, '#94a3b8');
        gameState.activeReward = null;
      }
    }
    if (gameState.pendingExitComplete > 0) {
      gameState.pendingExitComplete = Math.max(0, gameState.pendingExitComplete - dt);
      if (gameState.pendingExitComplete === 0) {
        completeLevel();
        return;
      }
    }
    updatePlayer(dt);
    TutorialSystem.update(dt);
    updateHUD();
  }

  // ============================================================================
  // 8. CANVAS RENDERING SYSTEM
  // ============================================================================
  let staticGridCanvas = null;

  function buildStaticGridCanvas() {
    const off = document.createElement('canvas');
    off.width = CONFIG.WIDTH;
    off.height = CONFIG.HEIGHT;
    const octx = off.getContext('2d');

    octx.fillStyle = CONFIG.COLORS.BG;
    octx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    const bgGrad = octx.createRadialGradient(
      CONFIG.WIDTH * 0.5,
      CONFIG.HEIGHT * 0.5,
      60,
      CONFIG.WIDTH * 0.5,
      CONFIG.HEIGHT * 0.5,
      760
    );
    bgGrad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    bgGrad.addColorStop(1, 'rgba(5, 9, 22, 0)');
    octx.fillStyle = bgGrad;
    octx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Batch grid paths (minor and major) into 2 single stroke passes
    octx.lineWidth = 1;
    octx.strokeStyle = CONFIG.COLORS.GRID;
    octx.beginPath();
    for (let x = 0; x <= CONFIG.WIDTH; x += CONFIG.GRID_SIZE) {
      if (x % 160 === 0) continue;
      octx.moveTo(x + 0.5, 0);
      octx.lineTo(x + 0.5, CONFIG.HEIGHT);
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += CONFIG.GRID_SIZE) {
      if (y % 160 === 0) continue;
      octx.moveTo(0, y + 0.5);
      octx.lineTo(CONFIG.WIDTH, y + 0.5);
    }
    octx.stroke();

    octx.strokeStyle = CONFIG.COLORS.GRID_MAJOR;
    octx.beginPath();
    for (let x = 0; x <= CONFIG.WIDTH; x += 160) {
      octx.moveTo(x + 0.5, 0);
      octx.lineTo(x + 0.5, CONFIG.HEIGHT);
    }
    for (let y = 0; y <= CONFIG.HEIGHT; y += 160) {
      octx.moveTo(0, y + 0.5);
      octx.lineTo(CONFIG.WIDTH, y + 0.5);
    }
    octx.stroke();

    staticGridCanvas = off;
  }

  function renderBackgroundGrid() {
    if (!staticGridCanvas) {
      buildStaticGridCanvas();
    }
    ctx.drawImage(staticGridCanvas, 0, 0);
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

  function renderObstacles(level) {
    const obstacles = level.obstacles || [];
    obstacles.forEach((obs) => {
      ctx.save();
      if (obs.type === 'circle') {
        const pulse = 0.85 + Math.sin(gameState.animTime * 5 + obs.x) * 0.15;
        ctx.translate(obs.x, obs.y);

        // Outer warning halo
        ctx.strokeStyle = 'rgba(244, 63, 152, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, obs.r + 4 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Bumper core
        ctx.fillStyle = '#1b0d2c';
        ctx.strokeStyle = '#f43f98';
        ctx.shadowColor = '#f43f98';
        ctx.shadowBlur = 14;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, obs.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rotating inner tech ring
        ctx.shadowBlur = 0;
        ctx.rotate(-gameState.animTime * 1.8);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, obs.r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.fillStyle = '#24112b';
        ctx.strokeStyle = '#fbbf24';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        // Hazard diagonal accent
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(obs.x + 4, obs.y + 4);
        ctx.lineTo(obs.x + obs.w - 4, obs.y + obs.h - 4);
        ctx.moveTo(obs.x + obs.w - 4, obs.y + 4);
        ctx.lineTo(obs.x + 4, obs.y + obs.h - 4);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function renderHazards(level) {
    const hazards = level.hazards || [];
    const time = gameState.mode === GAME_MODES.PLAYING ? gameState.hazardTime : gameState.animTime;

    hazards.forEach((h) => {
      const ev = HazardSystem.evaluate(h, time);
      ctx.save();

      if (h.type === 'dangerZone') {
        const isWarn = ev.state === 'warn';
        const isActive = ev.state === 'active';
        const borderColor = isActive ? '#ff2a6d' : isWarn ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)';
        const fillAlpha = isActive
          ? 0.36 + 0.14 * Math.sin(gameState.animTime * 16)
          : isWarn
            ? 0.14 + 0.12 * Math.sin(gameState.animTime * 12)
            : 0.06;

        ctx.fillStyle = isActive
          ? `rgba(255, 42, 109, ${fillAlpha})`
          : isWarn
            ? `rgba(251, 191, 36, ${fillAlpha})`
            : `rgba(34, 211, 238, ${fillAlpha})`;
        ctx.strokeStyle = borderColor;
        ctx.shadowColor = borderColor;
        ctx.shadowBlur = isActive ? 16 : isWarn ? 10 : 0;
        ctx.lineWidth = isActive || isWarn ? 2.2 : 1.2;

        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.strokeRect(h.x, h.y, h.w, h.h);

        // Predictable timing progress bar along top edge
        ctx.shadowBlur = 0;
        const barW = h.w - 10;
        ctx.fillStyle = 'rgba(5, 9, 22, 0.7)';
        ctx.fillRect(h.x + 5, h.y + 5, barW, 5);
        ctx.fillStyle = borderColor;
        ctx.fillRect(h.x + 5, h.y + 5, barW * (isActive ? 1 - ev.progress : ev.progress), 5);

        ctx.fillStyle = borderColor;
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          isActive ? 'DANGER' : isWarn ? 'CHARGING' : 'SAFE',
          h.x + h.w * 0.5,
          h.y + h.h * 0.5 + 4
        );
      } else if (h.type === 'energyWave') {
        const isWarn = ev.state === 'warn';
        const isActive = ev.state === 'active';

        // Max wave reach guide ring
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
        ctx.setLineDash([4, 8]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, h.maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Emitter core
        ctx.fillStyle = '#0c1836';
        ctx.strokeStyle = isWarn ? '#fbbf24' : '#22d3ee';
        ctx.shadowColor = isWarn ? '#fbbf24' : '#22d3ee';
        ctx.shadowBlur = isWarn ? 16 : 10;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, h.minR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Charge-up warning ring
        if (isWarn) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(h.cx, h.cy, h.minR + 6, -Math.PI / 2, -Math.PI / 2 + ev.progress * Math.PI * 2);
          ctx.stroke();
        }

        // Expanding active shockwave
        if (isActive) {
          const fade = 1 - ev.progress * 0.35;
          ctx.strokeStyle = `rgba(34, 211, 238, ${fade})`;
          ctx.shadowColor = '#22d3ee';
          ctx.shadowBlur = 16;
          ctx.lineWidth = h.thickness * 0.65;
          ctx.beginPath();
          ctx.arc(h.cx, h.cy, ev.radius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${fade * 0.85})`;
          ctx.shadowBlur = 0;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(h.cx, h.cy, ev.radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else if (h.type === 'movingLaser') {
        // Sweep track guide rails
        ctx.strokeStyle = 'rgba(255, 42, 109, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(h.ax, h.ay);
        ctx.lineTo(h.ax + h.sweepX, h.ay + h.sweepY);
        ctx.moveTo(h.bx, h.by);
        ctx.lineTo(h.bx + h.sweepX, h.by + h.sweepY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Laser outer glow & white-hot core
        const beamColor = ev.nearTurn ? '#fbbf24' : '#ff2a6d';
        ctx.strokeStyle = beamColor;
        ctx.shadowColor = beamColor;
        ctx.shadowBlur = 16;
        ctx.lineWidth = h.thickness;
        ctx.beginPath();
        ctx.moveTo(ev.x1, ev.y1);
        ctx.lineTo(ev.x2, ev.y2);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Emitter pods
        ctx.fillStyle = beamColor;
        ctx.beginPath();
        ctx.arc(ev.x1, ev.y1, 5, 0, Math.PI * 2);
        ctx.arc(ev.x2, ev.y2, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'electricBarrier') {
        const isWarn = ev.state === 'warn';
        const isActive = ev.state === 'active';
        const nodeColor = isActive ? '#a855f7' : isWarn ? '#fbbf24' : 'rgba(148, 163, 184, 0.45)';

        // Anchor pylons
        ctx.fillStyle = '#0f1c3d';
        ctx.strokeStyle = nodeColor;
        ctx.shadowColor = nodeColor;
        ctx.shadowBlur = isActive || isWarn ? 12 : 0;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x1, h.y1, 6, 0, Math.PI * 2);
        ctx.arc(h.x2, h.y2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (isActive) {
          // Jagged crackling electric arc
          const steps = 7;
          const dx = h.x2 - h.x1;
          const dy = h.y2 - h.y1;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          ctx.strokeStyle = '#a855f7';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 16;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(h.x1, h.y1);
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const jitter = Math.sin(gameState.animTime * 55 + s * 2.7) * 6;
            ctx.lineTo(h.x1 + dx * t + nx * jitter, h.y1 + dy * t + ny * jitter);
          }
          ctx.lineTo(h.x2, h.y2);
          ctx.stroke();

          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#e0faff';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (isWarn) {
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.45 + 0.5 * Math.sin(gameState.animTime * 20)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(h.x1, h.y1);
          ctx.lineTo(h.x2, h.y2);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.setLineDash([3, 8]);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(h.x1, h.y1);
          ctx.lineTo(h.x2, h.y2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (h.type === 'rotator') {
        // Swept perimeter warning ring
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, h.armLength, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Spinning blades
        ctx.strokeStyle = '#fbbf24';
        ctx.shadowColor = '#f43f98';
        ctx.shadowBlur = 12;
        ctx.lineCap = 'round';
        ctx.lineWidth = h.armWidth;
        ev.arms.forEach((arm) => {
          ctx.beginPath();
          ctx.moveTo(h.cx, h.cy);
          ctx.lineTo(arm.x2, arm.y2);
          ctx.stroke();
        });

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fffbeb';
        ctx.lineWidth = 2;
        ev.arms.forEach((arm) => {
          ctx.beginPath();
          ctx.moveTo(h.cx, h.cy);
          ctx.lineTo(arm.x2, arm.y2);
          ctx.stroke();
        });

        // Hub core
        ctx.fillStyle = '#1b0d2c';
        ctx.strokeStyle = '#f43f98';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (h.type === 'rotatingLaser') {
        // Swept laser perimeter ring
        ctx.strokeStyle = 'rgba(255, 42, 109, 0.22)';
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, h.beamLength, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Rotating crimson beams with white-hot core
        ctx.strokeStyle = '#ff2a6d';
        ctx.shadowColor = '#ff2a6d';
        ctx.shadowBlur = 16;
        ctx.lineCap = 'round';
        ctx.lineWidth = h.thickness;
        ev.arms.forEach((arm) => {
          ctx.beginPath();
          ctx.moveTo(h.cx, h.cy);
          ctx.lineTo(arm.x2, arm.y2);
          ctx.stroke();
        });

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8;
        ev.arms.forEach((arm) => {
          ctx.beginPath();
          ctx.moveTo(h.cx, h.cy);
          ctx.lineTo(arm.x2, arm.y2);
          ctx.stroke();
        });

        // Laser tip pods
        ctx.fillStyle = '#ff2a6d';
        ev.arms.forEach((arm) => {
          ctx.beginPath();
          ctx.arc(arm.x2, arm.y2, 4, 0, Math.PI * 2);
          ctx.fill();
        });

        // Turret emitter hub
        ctx.fillStyle = '#220b1e';
        ctx.strokeStyle = '#ff2a6d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.cx, h.cy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (h.type === 'changingSafeZone') {
        ev.rects.forEach((rect, s) => {
          const isSafe = s === ev.safeIndex;
          const isIncomingSafe = ev.isWarn && s === ev.nextSafeIndex;
          const border = isSafe ? '#34d399' : isIncomingSafe ? '#fbbf24' : '#ff2a6d';
          const fillAlpha = isSafe ? 0.12 : isIncomingSafe ? 0.22 + 0.1 * Math.sin(gameState.animTime * 16) : 0.34;

          ctx.fillStyle = isSafe
            ? `rgba(52, 211, 153, ${fillAlpha})`
            : isIncomingSafe
              ? `rgba(251, 191, 36, ${fillAlpha})`
              : `rgba(255, 42, 109, ${fillAlpha})`;
          ctx.strokeStyle = border;
          ctx.shadowColor = border;
          ctx.shadowBlur = isSafe ? 8 : 12;
          ctx.lineWidth = isSafe || isIncomingSafe ? 2 : 1.5;
          ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
          ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

          ctx.shadowBlur = 0;
          ctx.fillStyle = border;
          ctx.font = 'bold 10px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText(
            isSafe ? (ev.isWarn ? 'SHIFTING!' : 'SAFE ZONE') : isIncomingSafe ? 'NEXT SAFE' : 'HAZARD',
            rect.x + rect.w * 0.5,
            rect.y + rect.h * 0.5 + 3
          );
        });
      }

      ctx.restore();
    });
  }

  function renderStartAndFinish(level) {
    const gate = level.finishGate;
    ctx.save();

    // Checkered laser finish line (omitted on reachExitPortal sectors)
    if (level.objectiveMode !== 'reachExitPortal') {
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
    }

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
    const routeProgress = level.routeChoiceMode ? getRouteCheckpointProgress(level) : null;

    level.checkpoints.forEach((cp, index) => {
      let isDone = false;
      let isNext = false;
      let isExcluded = false;

      if (level.routeChoiceMode) {
        isDone = gameState.clearedCheckpointIds.includes(cp.id);
        isNext = routeProgress.activeCheckpoints.some((a) => a.id === cp.id);
        isExcluded = Boolean(cp.route && gameState.chosenRoute && cp.route !== gameState.chosenRoute);
      } else {
        isDone = index < gameState.nextCheckpointIndex;
        isNext = index === gameState.nextCheckpointIndex;
      }

      const color = isExcluded
        ? 'rgba(148, 163, 184, 0.2)'
        : isDone
          ? CONFIG.COLORS.CP_DONE
          : isNext
            ? cp.route === 'risky' || cp.route === 'alpha'
              ? '#f43f98'
              : cp.route === 'safe' || cp.route === 'beta'
                ? '#22d3ee'
                : CONFIG.COLORS.CP_NEXT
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

  function renderDualRoutes(level) {
    (level.routes || []).forEach((route) => {
      if (!route.points || route.points.length < 2) return;

      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Subtle route guide ribbon
      ctx.strokeStyle = route.color;
      ctx.globalAlpha = route.type === 'risky' ? 0.14 : 0.12;
      ctx.lineWidth = route.type === 'risky' ? 38 : 34;
      ctx.beginPath();
      route.points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Animated dashed center vector
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -gameState.animTime * (route.type === 'risky' ? 70 : 48);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      // Route floor tag
      if (route.labelPos) {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = route.color;
        ctx.font = 'bold 11px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(route.label, route.labelPos.x, route.labelPos.y);
      }

      ctx.restore();
    });
  }

  function renderPortals(level) {
    const portalTime = gameState.mode === GAME_MODES.PLAYING ? gameState.hazardTime : gameState.animTime;

    // Draw animated energy beams from entrance portals converging on their targets
    level.portals.forEach((portal) => {
      if (portal.role !== 'entrance') return;
      const dest = portal.dest || level.portals.find((p) => p.id === portal.targetId);
      if (!dest) return;

      const beamTiming = getPortalTimingState(portal, portalTime);
      const beamJammed = beamTiming.state === 'jammed';

      ctx.save();
      ctx.setLineDash(beamJammed ? [3, 14] : [6, 12]);
      ctx.lineDashOffset = -gameState.animTime * (beamJammed ? 90 : 48);
      ctx.strokeStyle = beamJammed ? '#ff2a6d' : portal.color;
      ctx.globalAlpha = beamJammed ? 0.35 : gameState.activePortalId === portal.id ? 0.45 : 0.2;
      ctx.lineWidth = gameState.activePortalId === portal.id ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(portal.x, portal.y);
      ctx.lineTo(dest.x, dest.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    });

    // Draw entrance and exit portal rings
    const cooldownRatio =
      playerState.portalCooldown > 0
        ? playerState.portalCooldown / CONFIG.PLAYER.PORTAL_COOLDOWN
        : 0;

    level.portals.forEach((portal) => {
      const isEntrance = portal.role === 'entrance';
      const isExitGoal = portal.role === 'exit';
      const isRelay = portal.role === 'relay';
      const timing = isEntrance
        ? getPortalTimingState(portal, portalTime)
        : { state: 'open', progress: 0, remaining: Infinity, interferenceWarn: false };
      const isJammed = isEntrance && timing.state === 'jammed';
      const isTimedClosed = isEntrance && timing.state === 'closed';
      const isTimedWarn = isEntrance && timing.state === 'warn';
      const isInactive = isJammed || isTimedClosed;
      const isHovered = gameState.activePortalId === portal.id && !isInactive;
      const isCooling = isEntrance && cooldownRatio > 0;
      const rot = gameState.animTime * (isInactive ? 0.45 : isEntrance ? 3.2 : -2.2);

      ctx.save();
      ctx.translate(portal.x, portal.y);

      // Vortex core gradient
      const core = ctx.createRadialGradient(0, 0, 2, 0, 0, portal.r);
      core.addColorStop(0, isInactive ? '#94a3b8' : '#ffffff');
      core.addColorStop(0.38, isInactive ? '#475569' : portal.color);
      core.addColorStop(1, 'rgba(5, 9, 22, 0)');
      ctx.fillStyle = core;
      ctx.globalAlpha = isInactive ? 0.22 : isCooling ? 0.3 : isHovered ? 0.98 : 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, portal.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Outer rotating segmented ring
      ctx.save();
      ctx.rotate(rot);
      ctx.strokeStyle = isInactive
        ? '#ff2a6d'
        : isTimedWarn || timing.interferenceWarn
          ? '#fbbf24'
          : isCooling
            ? 'rgba(148, 163, 184, 0.5)'
            : portal.color;
      ctx.shadowColor = isInactive ? '#ff2a6d' : isTimedWarn ? '#fbbf24' : portal.color;
      ctx.shadowBlur = isInactive || isCooling ? 4 : isHovered ? 26 : 16;
      ctx.lineWidth = isEntrance ? 3 : 3.5;
      for (let i = 0; i < 3; i++) {
        const startA = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r, startA, startA + 1.3);
        ctx.stroke();
      }
      ctx.restore();

      // Temporary portal interference static scanlines
      if (isJammed) {
        ctx.strokeStyle = '#ff2a6d';
        ctx.lineWidth = 2;
        for (let k = -2; k <= 2; k++) {
          const yOff = k * 7;
          const jitter = Math.sin(gameState.animTime * 48 + k * 3.1) * 8;
          ctx.beginPath();
          ctx.moveTo(-portal.r * 0.75 + jitter, yOff);
          ctx.lineTo(portal.r * 0.75 + jitter, yOff);
          ctx.stroke();
        }
      } else if (timing.interferenceWarn) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 1.6;
        const jitter = Math.sin(gameState.animTime * 36) * 5;
        ctx.beginPath();
        ctx.moveTo(-portal.r * 0.6, jitter);
        ctx.lineTo(portal.r * 0.6, jitter);
        ctx.stroke();
      }

      // Timed / jammed portal countdown ring
      if (portal.timed || isJammed) {
        ctx.strokeStyle = isInactive ? '#ff2a6d' : isTimedWarn ? '#fbbf24' : '#34d399';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          portal.r + 7,
          -Math.PI / 2,
          -Math.PI / 2 + (isInactive ? timing.progress : 1 - timing.progress) * Math.PI * 2
        );
        ctx.stroke();
      }

      // Counter-rotating inner ring (inward pull on entrance, beacon pulse on exit/relay)
      ctx.save();
      ctx.rotate(-rot * 1.4);
      ctx.strokeStyle = isInactive ? '#94a3b8' : '#eef6ff';
      ctx.globalAlpha = isInactive || isCooling ? 0.25 : 0.75;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 6]);
      const innerR = isEntrance
        ? portal.r * (0.58 - (Math.sin(gameState.animTime * 5) + 1) * 0.06)
        : portal.r * (0.62 + Math.sin(gameState.animTime * 4) * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, innerR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Exit / relay portal directional chevron
      if (!isEntrance && typeof portal.exitAngle === 'number') {
        ctx.save();
        ctx.rotate(portal.exitAngle);
        ctx.strokeStyle = isRelay ? portal.color : '#34d399';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(portal.r + 6, -7);
        ctx.lineTo(portal.r + 15, 0);
        ctx.lineTo(portal.r + 6, 7);
        ctx.stroke();
        ctx.restore();
      }

      // Cooldown radial progress arc
      if (isCooling) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, portal.r + 5, -Math.PI / 2, -Math.PI / 2 + (1 - cooldownRatio) * Math.PI * 2);
        ctx.stroke();
      }

      // Objective beacon ring on final Exit Portal when reachExitPortal sector is ready
      if (isExitGoal && level.objectiveMode === 'reachExitPortal') {
        const ready = level.advancedPortalMode
          ? getRouteCheckpointProgress(level).readyForFinish
          : gameState.nextCheckpointIndex >= level.checkpoints.length;
        const pulse = 1 + Math.sin(gameState.animTime * 5) * 0.14;
        ctx.strokeStyle = ready ? '#34d399' : 'rgba(52, 211, 153, 0.35)';
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = ready ? 16 : 4;
        ctx.lineWidth = ready ? 2.2 : 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, (portal.r + 12) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();

      // Portal tag, timed / interference state & reward preview
      ctx.save();
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      if (isJammed) {
        ctx.fillStyle = '#ff2a6d';
        ctx.fillText(`${portal.id} STATIC ${timing.remaining.toFixed(1)}s`, portal.x, portal.y - portal.r - 12);
      } else if (isTimedClosed) {
        ctx.fillStyle = '#ff2a6d';
        ctx.fillText(`${portal.id} LOCKED ${timing.remaining.toFixed(1)}s`, portal.x, portal.y - portal.r - 12);
      } else if (isHovered && gameState.mode === GAME_MODES.PLAYING && !isCooling) {
        ctx.fillStyle = '#22d3ee';
        ctx.fillText(`[SPACE] WARP -> ${portal.targetId}`, portal.x, portal.y - portal.r - 12);
      } else {
        ctx.fillStyle = isTimedWarn || timing.interferenceWarn ? '#fbbf24' : isEntrance ? portal.color : isRelay ? portal.color : '#34d399';
        const timedTag = portal.timed
          ? isTimedWarn
            ? ` CLOSING ${timing.remaining.toFixed(1)}s`
            : ` OPEN ${timing.remaining.toFixed(1)}s`
          : '';
        let tag = '';
        if (isEntrance) {
          const routeTag = portal.route === 'risky' ? 'RISK' : portal.route === 'safe' ? 'SAFE' : portal.route ? portal.route.toUpperCase() : 'LINK';
          tag = `${portal.id} (${routeTag})${timedTag}`;
        } else if (isRelay) {
          tag = `${portal.id} // RELAY`;
        } else {
          tag = level.objectiveMode === 'reachExitPortal' ? `${portal.id} // GOAL EXIT` : `${portal.id} // EXIT`;
        }
        ctx.fillText(tag, portal.x, portal.y - portal.r - 11);
      }
      if (portal.reward && gameState.mode === GAME_MODES.PLAYING) {
        ctx.font = 'bold 9.5px Consolas, monospace';
        ctx.fillStyle = portal.reward.color;
        ctx.fillText(portal.reward.id === 'HYPERDRIVE' ? '+SPD / -2.5s' : '+ARMOR / +GRIP', portal.x, portal.y + portal.r + 16);
      }
      ctx.restore();
    });
  }

  function renderWarpEffects() {
    if (gameState.warpRings.length > 0) {
      ctx.save();
      ctx.shadowBlur = 14;
      for (let i = 0; i < gameState.warpRings.length; i++) {
        const ring = gameState.warpRings[i];
        const alpha = Math.max(0, ring.life / ring.maxLife);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = ring.color;
        ctx.shadowColor = ring.color;
        ctx.lineWidth = 3 * alpha;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (gameState.warpFlash > 0) {
      ctx.fillStyle = `rgba(34, 211, 238, ${gameState.warpFlash * 0.14})`;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }

    if (gameState.damageFlash > 0) {
      ctx.fillStyle = `rgba(255, 42, 109, ${gameState.damageFlash * 0.2})`;
      ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    }
  }

  function renderFloatingTexts() {
    if (gameState.floatingTexts.length === 0) return;
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.shadowBlur = 8;
    for (let i = 0; i < gameState.floatingTexts.length; i++) {
      const ft = gameState.floatingTexts[i];
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.shadowColor = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
  }

  function renderParticles() {
    if (gameState.particles.length === 0) return;
    ctx.save();
    for (let i = 0; i < gameState.particles.length; i++) {
      const p = gameState.particles[i];
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderPlayer() {
    // Dynamic thruster ribbon trail
    if (playerState.trail.length > 1) {
      const speedAlpha = 0.2 + 0.45 * (playerState.speed / CONFIG.PLAYER.MAX_SPEED);
      for (let i = 1; i < playerState.trail.length; i++) {
        const prev = playerState.trail[i - 1];
        const curr = playerState.trail[i];
        const t = i / playerState.trail.length;
        ctx.strokeStyle = `rgba(34, 211, 238, ${t * speedAlpha})`;
        ctx.lineWidth = t * (4 + playerState.thrustFactor * 5);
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

    // Invulnerability flicker after hazard hit
    if (playerState.invulnTimer > 0 && Math.floor(gameState.animTime * 20) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Subtle banking perspective during hard steering
    const bankScaleY = 1 - Math.abs(playerState.bankAngle) * 0.45;
    ctx.scale(1, bankScaleY);

    // Engine reactor ambient glow
    const engineGlowRadius = 16 + playerState.thrustFactor * 16;
    const glowGrad = ctx.createRadialGradient(-12, 0, 1, -12, 0, engineGlowRadius);
    glowGrad.addColorStop(0, `rgba(34, 211, 238, ${0.45 + playerState.thrustFactor * 0.4})`);
    glowGrad.addColorStop(0.5, `rgba(244, 63, 152, ${0.22 + playerState.thrustFactor * 0.28})`);
    glowGrad.addColorStop(1, 'rgba(5, 9, 22, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(-12, 0, engineGlowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Dual thruster flames
    const flicker = Math.sin(gameState.animTime * 52) * 3.5;
    const flameLen = 6 + playerState.thrustFactor * 17 + (playerState.thrusting ? flicker : flicker * 0.35);
    const nozzleOffsets = [-5.5, 5.5];
    nozzleOffsets.forEach((ny) => {
      ctx.fillStyle = CONFIG.COLORS.PLAYER_THRUST;
      ctx.shadowColor = CONFIG.COLORS.PLAYER_THRUST;
      ctx.shadowBlur = 12 + playerState.thrustFactor * 8;
      ctx.beginPath();
      ctx.moveTo(-11, ny - 2.6);
      ctx.lineTo(-11 - flameLen, ny);
      ctx.lineTo(-11, ny + 2.6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e0faff';
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(-11, ny - 1.3);
      ctx.lineTo(-11 - flameLen * 0.55, ny);
      ctx.lineTo(-11, ny + 1.3);
      ctx.closePath();
      ctx.fill();
    });

    // Metallic futuristic racer chassis
    const hullGrad = ctx.createLinearGradient(-15, -13, 19, 13);
    hullGrad.addColorStop(0, '#0a1935');
    hullGrad.addColorStop(0.55, '#13315c');
    hullGrad.addColorStop(1, '#1e4b7a');

    ctx.shadowColor = CONFIG.COLORS.PLAYER_PRIMARY;
    ctx.shadowBlur = 14 + playerState.thrustFactor * 6;
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = CONFIG.COLORS.PLAYER_PRIMARY;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(5, -6);
    ctx.lineTo(-7, -13);
    ctx.lineTo(-15, -10);
    ctx.lineTo(-10, -4);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-10, 4);
    ctx.lineTo(-15, 10);
    ctx.lineTo(-7, 13);
    ctx.lineTo(5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner wing accent lines
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(3, -4);
    ctx.lineTo(-10, -9);
    ctx.moveTo(3, 4);
    ctx.lineTo(-10, 9);
    ctx.stroke();

    // Cockpit visor core
    ctx.fillStyle = CONFIG.COLORS.PLAYER_CORE;
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(0, -3.5);
    ctx.lineTo(-5, 0);
    ctx.lineTo(0, 3.5);
    ctx.closePath();
    ctx.fill();

    // Wingtip navigation strobes
    const strobeAlpha = 0.5 + 0.5 * Math.sin(gameState.animTime * 10);
    ctx.shadowBlur = 6;
    ctx.fillStyle = `rgba(244, 63, 152, ${strobeAlpha})`;
    ctx.beginPath();
    ctx.arc(-9, -11.5, 1.8, 0, Math.PI * 2);
    ctx.arc(-9, 11.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Brake / reverse tail light glow
    if (playerState.braking || playerState.reversing) {
      ctx.fillStyle = '#ff2a6d';
      ctx.shadowColor = '#ff2a6d';
      ctx.shadowBlur = 12;
      ctx.fillRect(-14.5, -8.5, 2.5, 4);
      ctx.fillRect(-14.5, 4.5, 2.5, 4);
    }

    // Route reward aura ring (Hyperdrive or Aegis)
    if (gameState.activeReward) {
      const rw = gameState.activeReward;
      ctx.strokeStyle = rw.color;
      ctx.shadowColor = rw.color;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, playerState.radius + 7, gameState.animTime * 4, gameState.animTime * 4 + Math.PI * 1.6);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Collision shield impact flash
    if (playerState.hitFlash > 0) {
      ctx.strokeStyle = `rgba(251, 191, 36, ${playerState.hitFlash})`;
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, playerState.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function render() {
    const level = gameState.currentLevel;
    ctx.save();
    if (gameState.screenShake > 0.2) {
      const sx = (Math.random() - 0.5) * gameState.screenShake;
      const sy = (Math.random() - 0.5) * gameState.screenShake;
      ctx.translate(sx, sy);
    }

    renderBackgroundGrid();
    renderNeonTrack(level);
    renderDualRoutes(level);
    renderArenaBoundary(level);
    renderStartAndFinish(level);
    renderWalls(level);
    renderObstacles(level);
    renderHazards(level);
    renderCheckpoints(level);
    renderPortals(level);
    TutorialSystem.renderGuide();
    renderParticles();
    renderPlayer();
    renderFloatingTexts();
    renderWarpEffects();

    // Active route reward banner inside canvas on Level 3
    if (level.routeChoiceMode && gameState.mode === GAME_MODES.PLAYING && gameState.activeReward) {
      const rw = gameState.activeReward;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 14, 34, 0.85)';
      ctx.strokeStyle = rw.color;
      ctx.lineWidth = 1.6;
      ctx.fillRect(CONFIG.WIDTH * 0.5 - 165, 34, 330, 26);
      ctx.strokeRect(CONFIG.WIDTH * 0.5 - 165, 34, 330, 26);
      ctx.fillStyle = rw.color;
      ctx.font = 'bold 11px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${rw.label} // ${rw.remaining.toFixed(1)}s`, CONFIG.WIDTH * 0.5, 47);
      ctx.restore();
    }

    ctx.restore();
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
    buildStaticGridCanvas();
    selectLevel(0);
    buildLevelSelector();
    window.requestAnimationFrame(gameLoop);
  }

  init();
})();
