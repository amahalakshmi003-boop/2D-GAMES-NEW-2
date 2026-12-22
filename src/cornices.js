export class CorniceHazards {
  constructor(width, height, groundY) {
    this.width = width;
    this.height = height;
    this.groundY = groundY;
    this.time = 0;
    this.hitFlash = 0;
    this.invulnTimer = 0;
    this.particles = [];

    // 4 cycling cornice lanes across the alpine icefield
    this.cornices = [
      this.createCornice(150, 0.5),
      this.createCornice(360, 2.2),
      this.createCornice(560, 3.8),
      this.createCornice(780, 1.4),
    ];
  }

  createCornice(x, delay) {
    return {
      x,
      y: 132,
      width: 44,
      height: 22,
      vy: 0,
      state: "COOLDOWN", // COOLDOWN -> BUILDING -> WARNING -> FALLING
      timer: delay,
    };
  }

  reset() {
    this.time = 0;
    this.hitFlash = 0;
    this.invulnTimer = 0;
    this.particles = [];
    this.cornices = [
      this.createCornice(150, 0.5),
      this.createCornice(360, 2.2),
      this.createCornice(560, 3.8),
      this.createCornice(780, 1.4),
    ];
  }

  spawnShatter(x, y) {
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: x + Math.random() * 36,
        y: y + Math.random() * 14,
        vx: (Math.random() - 0.5) * 140,
        vy: -40 - Math.random() * 90,
        alpha: 0.95,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  rectsOverlap(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  update(dt, player, onHit) {
    this.time += dt;
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    for (const c of this.cornices) {
      c.timer -= dt;

      if (c.state === "COOLDOWN") {
        if (c.timer <= 0) {
          c.state = "BUILDING";
          c.timer = 1.4;
          c.y = 132;
          c.vy = 0;
        }
      } else if (c.state === "BUILDING") {
        if (c.timer <= 0) {
          c.state = "WARNING";
          c.timer = 0.85;
        }
      } else if (c.state === "WARNING") {
        if (c.timer <= 0) {
          c.state = "FALLING";
          c.vy = 110;
        }
      } else if (c.state === "FALLING") {
        c.vy += 420 * dt;
        c.y += c.vy * dt;

        // Collision detection with player
        if (this.invulnTimer <= 0 && this.rectsOverlap(c, player)) {
          this.invulnTimer = 1.0;
          this.hitFlash = 0.35;
          this.spawnShatter(c.x, c.y);
          c.state = "COOLDOWN";
          c.timer = 1.6 + Math.random() * 1.4;
          if (onHit) onHit();
          continue;
        }

        // Hit ground/bottom
        if (c.y + c.height >= this.groundY) {
          this.spawnShatter(c.x, this.groundY - 6);
          c.state = "COOLDOWN";
          c.timer = 1.4 + Math.random() * 1.6;
        }
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha -= dt * 1.8;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();

    for (const c of this.cornices) {
      if (c.state === "COOLDOWN") continue;

      const shakeX = c.state === "WARNING" ? Math.sin(this.time * 48) * 3 : 0;
      const drawX = c.x + shakeX;
      const scale = c.state === "BUILDING" ? Math.max(0.25, 1 - c.timer / 1.4) : 1;

      ctx.save();
      ctx.translate(drawX + c.width / 2, c.y + c.height / 2);
      ctx.scale(scale, scale);

      // Snow cornice body
      ctx.fillStyle = c.state === "WARNING" ? "#fde68a" : "#f0f9ff";
      ctx.beginPath();
      ctx.moveTo(-c.width / 2, -c.height / 2);
      ctx.lineTo(c.width / 2, -c.height / 2);
      ctx.lineTo(c.width * 0.32, c.height / 2);
      ctx.lineTo(-c.width * 0.12, c.height * 0.28);
      ctx.lineTo(-c.width * 0.42, c.height / 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = c.state === "WARNING" ? "#f97316" : "#7dd3fc";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    }

    // Shatter snow particles
    for (const p of this.particles) {
      ctx.fillStyle = `rgba(240, 249, 255, ${p.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brief red hit flash
    if (this.hitFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${(this.hitFlash * 0.45).toFixed(2)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
