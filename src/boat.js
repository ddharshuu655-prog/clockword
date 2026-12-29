export const POND_WALLS = Object.freeze({
  left: 8,
  right: 92,
  top: 12,
  bottom: 90,
});

export const LEVELS = Object.freeze({
  1: {
    start: { x: 50, y: 75 },
    dock: { x: 84, y: 15, radius: 10 },
    obstacles: [
      { x: 36, y: 46, radius: 7 },
      { x: 66, y: 56, radius: 7.5 },
    ],
  },
  2: {
    start: { x: 16, y: 80 },
    dock: { x: 82, y: 18, radius: 9.5 },
    obstacles: [
      { x: 32, y: 62, radius: 7.5 },
      { x: 52, y: 42, radius: 8 },
      { x: 70, y: 64, radius: 7.5 },
    ],
  },
});

export class Boat {
  constructor() {
    this.level = 1;
    this.x = 50; // percentage (0-100)
    this.y = 75; // percentage (0-100)
    this.vx = 0;
    this.vy = 0;
    this.gx = 0; // -1, 0, or 1
    this.gy = 1; // -1, 0, or 1 (default: down)
    this.gravity = 95; // % per second^2
    this.drag = 2.2; // water resistance
    this.maxSpeed = 52; // % per second
    this.facing = 1; // 1 = right, -1 = left
    this.blocker = { x: 50, y: 30, vx: 24, radius: 8, minX: 20, maxX: 80 };
  }

  setLevel(level) {
    this.level = LEVELS[level] ? level : 1;
    this.reset();
  }

  reset() {
    const cfg = LEVELS[this.level];
    this.x = cfg.start.x;
    this.y = cfg.start.y;
    this.vx = 0;
    this.vy = 0;
    this.gx = 0;
    this.gy = 1;
    this.facing = 1;
    this.blocker = { x: 50, y: 30, vx: 24, radius: 8, minX: 20, maxX: 80 };
  }

  /**
   * Update gravity direction from 4-way input, then integrate velocity & position.
   * @param {number} dt
   * @param {Set<string>} keys
   */
  update(dt, keys) {
    if (keys.has('ArrowLeft') || keys.has('KeyA')) {
      this.gx = -1;
      this.gy = 0;
      this.facing = -1;
    } else if (keys.has('ArrowRight') || keys.has('KeyD')) {
      this.gx = 1;
      this.gy = 0;
      this.facing = 1;
    } else if (keys.has('ArrowUp') || keys.has('KeyW')) {
      this.gx = 0;
      this.gy = -1;
    } else if (keys.has('ArrowDown') || keys.has('KeyS')) {
      this.gx = 0;
      this.gy = 1;
    }

    // Apply gravity acceleration
    this.vx += this.gx * this.gravity * dt;
    this.vy += this.gy * this.gravity * dt;

    // Apply water drag
    const damping = Math.max(0, 1 - this.drag * dt);
    this.vx *= damping;
    this.vy *= damping;

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const scale = this.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    // Integrate position and check pond wall collisions
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    const bounce = 0.25;
    if (this.x <= POND_WALLS.left) {
      this.x = POND_WALLS.left;
      this.vx = Math.abs(this.vx) * bounce;
    } else if (this.x >= POND_WALLS.right) {
      this.x = POND_WALLS.right;
      this.vx = -Math.abs(this.vx) * bounce;
    }

    if (this.y <= POND_WALLS.top) {
      this.y = POND_WALLS.top;
      this.vy = Math.abs(this.vy) * bounce;
    } else if (this.y >= POND_WALLS.bottom) {
      this.y = POND_WALLS.bottom;
      this.vy = -Math.abs(this.vy) * bounce;
    }

    // Level obstacle collisions
    const obstacles = [...LEVELS[this.level].obstacles];
    if (this.level === 2) {
      this.blocker.x += this.blocker.vx * dt;
      if (this.blocker.x <= this.blocker.minX) {
        this.blocker.x = this.blocker.minX;
        this.blocker.vx = Math.abs(this.blocker.vx);
      } else if (this.blocker.x >= this.blocker.maxX) {
        this.blocker.x = this.blocker.maxX;
        this.blocker.vx = -Math.abs(this.blocker.vx);
      }
      obstacles.push(this.blocker);
    }

    for (const obs of obstacles) {
      const dx = this.x - obs.x;
      const dy = this.y - obs.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0 && dist < obs.radius) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.x = obs.x + nx * obs.radius;
        this.y = obs.y + ny * obs.radius;
        const dot = this.vx * nx + this.vy * ny;
        if (dot < 0) {
          this.vx -= (1 + bounce) * dot * nx;
          this.vy -= (1 + bounce) * dot * ny;
        }
      }
    }
  }

  isAtDock() {
    const dock = LEVELS[this.level].dock;
    const dist = Math.hypot(this.x - dock.x, this.y - dock.y);
    return dist <= dock.radius;
  }
}
