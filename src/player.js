export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 40;
    this.speed = 280;
    this.color = "#38bdf8";
    this.animTime = 0;
    this.tilt = 0;
    this.isMoving = false;
  }

  update(dt, input, bounds) {
    let dx = 0;
    let dy = 0;

    if (input.isDown("ArrowLeft", "KeyA")) dx -= 1;
    if (input.isDown("ArrowRight", "KeyD")) dx += 1;
    if (input.isDown("ArrowUp", "KeyW")) dy -= 1;
    if (input.isDown("ArrowDown", "KeyS")) dy += 1;

    this.isMoving = dx !== 0 || dy !== 0;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.x += dx * this.speed * dt;
    this.y += dy * this.speed * dt;

    this.x = Math.max(0, Math.min(bounds.width - this.width, this.x));
    this.y = Math.max(0, Math.min(bounds.height - this.height, this.y));

    this.animTime += dt * (this.isMoving ? 10 : 3);
    const targetTilt = dx * 0.12;
    this.tilt += (targetTilt - this.tilt) * Math.min(1, dt * 12);
  }

  draw(ctx) {
    const bob = Math.sin(this.animTime) * (this.isMoving ? 2.5 : 1.5);
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2 + bob;

    // Ground shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.beginPath();
    ctx.ellipse(
      this.x + this.width / 2,
      this.y + this.height + 2,
      this.width * 0.45,
      6,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.tilt);

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 8);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
