export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 40;
    this.speed = 280;
    this.color = "#38bdf8";
  }

  update(dt, input, bounds) {
    let dx = 0;
    let dy = 0;

    if (input.isDown("ArrowLeft", "KeyA")) dx -= 1;
    if (input.isDown("ArrowRight", "KeyD")) dx += 1;
    if (input.isDown("ArrowUp", "KeyW")) dy -= 1;
    if (input.isDown("ArrowDown", "KeyS")) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;

    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));
    this.y = Math.max(0, Math.min(bounds.height - this.height, this.y));
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 8);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}
