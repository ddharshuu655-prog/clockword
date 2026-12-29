export class Boat {
  constructor() {
    this.x = 50; // percentage (0-100)
    this.y = 75; // percentage (0-100)
    this.speed = 38; // % per second
    this.facing = 1; // 1 = right, -1 = left
  }

  reset() {
    this.x = 50;
    this.y = 75;
    this.facing = 1;
  }

  /**
   * @param {number} dt
   * @param {Set<string>} keys
   */
  update(dt, keys) {
    let dx = 0;
    let dy = 0;

    if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    if (dx !== 0) {
      this.facing = dx > 0 ? 1 : -1;
    }

    this.x = Math.min(92, Math.max(8, this.x + dx * this.speed * dt));
    this.y = Math.min(90, Math.max(12, this.y + dy * this.speed * dt));
  }
}
