export const POND_WALLS = Object.freeze({
  left: 8,
  right: 92,
  top: 12,
  bottom: 90,
});

export const DOCK_ZONE = Object.freeze({
  x: 84,
  y: 15,
  radius: 10,
});

export class Boat {
  constructor() {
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
  }

  reset() {
    this.x = 50;
    this.y = 75;
    this.vx = 0;
    this.vy = 0;
    this.gx = 0;
    this.gy = 1;
    this.facing = 1;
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
  }

  isAtDock() {
    const dist = Math.hypot(this.x - DOCK_ZONE.x, this.y - DOCK_ZONE.y);
    return dist <= DOCK_ZONE.radius;
  }
}
