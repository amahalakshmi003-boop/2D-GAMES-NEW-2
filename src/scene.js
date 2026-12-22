export class SnowyIcefield {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Horizon line sits at ~62% of the canvas height
    this.horizonY = Math.round(height * 0.62);
    this.skyGrad = null;
    this.groundGrad = null;

    this.snowflakes = Array.from({ length: 110 }, (_, i) =>
      this.createSnowflake(i < 45 ? "far" : i < 85 ? "mid" : "near", true)
    );

    this.sparkles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: this.horizonY + 12 + Math.random() * (height - this.horizonY - 20),
      phase: Math.random() * Math.PI * 2,
      speed: 1.5 + Math.random() * 2.5,
      size: 1.5 + Math.random() * 2.5,
    }));
  }

  createSnowflake(layer, randomY = false) {
    const config = {
      far: { minR: 0.9, maxR: 1.7, minSpeed: 22, maxSpeed: 38, alpha: 0.45 },
      mid: { minR: 1.6, maxR: 2.6, minSpeed: 40, maxSpeed: 68, alpha: 0.7 },
      near: { minR: 2.4, maxR: 3.8, minSpeed: 70, maxSpeed: 110, alpha: 0.92 },
    }[layer];

    return {
      layer,
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -10 - Math.random() * 40,
      r: config.minR + Math.random() * (config.maxR - config.minR),
      speedY: config.minSpeed + Math.random() * (config.maxSpeed - config.minSpeed),
      drift: 10 + Math.random() * 22,
      swayFreq: 0.8 + Math.random() * 1.4,
      swayPhase: Math.random() * Math.PI * 2,
      alpha: config.alpha,
    };
  }

  update(dt) {
    this.time += dt;

    for (let i = 0; i < this.snowflakes.length; i++) {
      const f = this.snowflakes[i];
      f.y += f.speedY * dt;
      f.x += (Math.sin(this.time * f.swayFreq + f.swayPhase) * f.drift + 14) * dt;

      if (f.y > this.height + 8) {
        this.snowflakes[i] = this.createSnowflake(f.layer, false);
      }
      if (f.x > this.width + 8) {
        f.x = -8;
      } else if (f.x < -8) {
        f.x = this.width + 8;
      }
    }
  }

  draw(ctx) {
    this.drawSky(ctx);
    this.drawAurora(ctx);
    this.drawMountains(ctx);
    this.drawIcefield(ctx);
    this.drawSparkles(ctx);
    this.drawSnow(ctx);
  }

  drawSky(ctx) {
    if (!this.skyGrad) {
      this.skyGrad = ctx.createLinearGradient(0, 0, 0, this.horizonY);
      this.skyGrad.addColorStop(0, "#0b1930");
      this.skyGrad.addColorStop(0.5, "#19365c");
      this.skyGrad.addColorStop(1, "#7ab3d6");
    }
    ctx.fillStyle = this.skyGrad;
    ctx.fillRect(0, 0, this.width, this.horizonY);
  }

  drawAurora(ctx) {
    ctx.save();
    const wave = Math.sin(this.time * 0.45) * 18;
    const grad = ctx.createLinearGradient(0, 40, this.width, this.horizonY * 0.72);
    grad.addColorStop(0, "rgba(56, 189, 248, 0)");
    grad.addColorStop(0.35, "rgba(56, 189, 248, 0.14)");
    grad.addColorStop(0.65, "rgba(110, 231, 183, 0.12)");
    grad.addColorStop(1, "rgba(110, 231, 183, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 90 + wave * 0.4);
    ctx.bezierCurveTo(
      this.width * 0.28,
      30 + wave,
      this.width * 0.62,
      150 - wave,
      this.width,
      70 + wave * 0.5
    );
    ctx.lineTo(this.width, 165 - wave * 0.3);
    ctx.bezierCurveTo(
      this.width * 0.65,
      210 - wave,
      this.width * 0.3,
      115 + wave,
      0,
      175 + wave * 0.3
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMountains(ctx) {
    const h = this.horizonY;
    const w = this.width;

    // Far mountain range
    ctx.fillStyle = "#5c88ad";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.08, h - 78);
    ctx.lineTo(w * 0.18, h - 38);
    ctx.lineTo(w * 0.3, h - 108);
    ctx.lineTo(w * 0.43, h - 48);
    ctx.lineTo(w * 0.56, h - 122);
    ctx.lineTo(w * 0.69, h - 55);
    ctx.lineTo(w * 0.82, h - 98);
    ctx.lineTo(w * 0.94, h - 42);
    ctx.lineTo(w, h - 68);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Snow highlights on far peaks
    ctx.fillStyle = "rgba(224, 242, 254, 0.55)";
    const peaks = [
      [w * 0.3, h - 108, w * 0.25, h - 72, w * 0.33, h - 74],
      [w * 0.56, h - 122, w * 0.5, h - 78, w * 0.6, h - 82],
      [w * 0.82, h - 98, w * 0.77, h - 66, w * 0.86, h - 70],
    ];
    for (const [px, py, lx, ly, rx, ry] of peaks) {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.closePath();
      ctx.fill();
    }

    // Closer icy ridge
    ctx.fillStyle = "#9bc4de";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.12, h - 34);
    ctx.lineTo(w * 0.26, h - 16);
    ctx.lineTo(w * 0.42, h - 42);
    ctx.lineTo(w * 0.58, h - 18);
    ctx.lineTo(w * 0.74, h - 38);
    ctx.lineTo(w * 0.88, h - 14);
    ctx.lineTo(w, h - 30);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  drawIcefield(ctx) {
    const h = this.horizonY;
    const w = this.width;

    // Ground gradient (cached)
    if (!this.groundGrad) {
      this.groundGrad = ctx.createLinearGradient(0, h, 0, this.height);
      this.groundGrad.addColorStop(0, "#d8eef9");
      this.groundGrad.addColorStop(0.45, "#b7dcf0");
      this.groundGrad.addColorStop(1, "#8cc2e0");
    }
    ctx.fillStyle = this.groundGrad;
    ctx.fillRect(0, h, w, this.height - h);

    // Subtle snow drifts
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.ellipse(w * 0.22, h + 46, 170, 26, -0.04, 0, Math.PI * 2);
    ctx.ellipse(w * 0.72, h + 88, 220, 34, 0.03, 0, Math.PI * 2);
    ctx.ellipse(w * 0.45, this.height - 28, 260, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Horizon sheen line
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w, h);
    ctx.stroke();
  }

  drawSparkles(ctx) {
    for (const s of this.sparkles) {
      const alpha = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawSnow(ctx) {
    for (const f of this.snowflakes) {
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
