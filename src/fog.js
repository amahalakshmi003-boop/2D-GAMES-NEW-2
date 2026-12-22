export class DriftingFog {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.clearTimer = 0;

    this.banks = Array.from({ length: 14 }, (_, i) => ({
      x: (i / 14) * (width + 260) - 130,
      y: 28 + (i % 5) * 42 + Math.random() * 18,
      rx: 130 + Math.random() * 110,
      ry: 34 + Math.random() * 26,
      speed: 18 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  reset() {
    this.time = 0;
    this.clearTimer = 0;
  }

  disperse() {
    this.clearTimer = 3.5;
  }

  update(dt, input) {
    this.time += dt;

    if (input.consume("KeyF")) {
      this.disperse();
    }

    if (this.clearTimer > 0) {
      this.clearTimer = Math.max(0, this.clearTimer - dt);
    }

    for (const b of this.banks) {
      b.x += b.speed * dt;
      if (b.x - b.rx > this.width + 60) {
        b.x = -b.rx - 60;
      }
    }
  }

  getDensity() {
    if (this.clearTimer > 0) {
      return 0.08;
    }
    // Gradually oscillates between light mist (0.12) and thick fog (0.86)
    return 0.49 + 0.37 * Math.sin(this.time * 0.32 - Math.PI / 2);
  }

  draw(ctx) {
    const density = this.getDensity();
    ctx.save();

    // Soft veil over the target indicators & upper HUD zone
    const veilGrad = ctx.createLinearGradient(0, 0, 0, 195);
    veilGrad.addColorStop(0, `rgba(203, 213, 225, ${(density * 0.62).toFixed(3)})`);
    veilGrad.addColorStop(0.7, `rgba(186, 230, 253, ${(density * 0.38).toFixed(3)})`);
    veilGrad.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = veilGrad;
    ctx.fillRect(0, 0, this.width, 195);

    // Drifting fog banks
    for (const b of this.banks) {
      const wobbleY = Math.sin(this.time * 0.9 + b.phase) * 5;
      const alpha = density * 0.42;
      const grad = ctx.createRadialGradient(
        b.x,
        b.y + wobbleY,
        b.rx * 0.15,
        b.x,
        b.y + wobbleY,
        b.rx
      );
      grad.addColorStop(0, `rgba(226, 232, 240, ${alpha.toFixed(3)})`);
      grad.addColorStop(1, "rgba(226, 232, 240, 0)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + wobbleY, b.rx, b.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
