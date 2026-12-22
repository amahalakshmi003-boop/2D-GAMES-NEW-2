export class IceCore {
  constructor(x, y = 18) {
    this.x = x;
    this.y = y;
    this.width = 236;
    this.height = 104;

    this.integrity = 100;
    this.safeTemp = 1080;
    this.isMelting = false;
    this.shattered = false;

    // Cryo-shield protection
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.shieldDuration = 4.0;
    this.shieldMaxCooldown = 2.5;

    this.time = 0;
    this.drips = [];
  }

  reset() {
    this.integrity = 100;
    this.isMelting = false;
    this.shattered = false;
    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;
    this.drips = [];
  }

  activateShield() {
    if (this.shattered || this.shieldActive || this.shieldCooldown > 0) {
      return false;
    }
    this.shieldActive = true;
    this.shieldTimer = this.shieldDuration;
    return true;
  }

  handleClick(canvasX, canvasY) {
    if (
      canvasX >= this.x &&
      canvasX <= this.x + this.width &&
      canvasY >= this.y &&
      canvasY <= this.y + this.height
    ) {
      return this.activateShield();
    }
    return false;
  }

  update(dt, input, temperature) {
    this.time += dt;

    if (input.consume("KeyB")) {
      this.activateShield();
    }

    if (this.shieldActive) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
        this.shieldTimer = 0;
        this.shieldCooldown = this.shieldMaxCooldown;
      }
    } else if (this.shieldCooldown > 0) {
      this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
    }

    // Melting detection based on pyrometer temperature
    const excessHeat = Math.max(0, temperature - this.safeTemp);
    this.isMelting = !this.shattered && !this.shieldActive && excessHeat > 0;

    if (!this.shattered) {
      if (this.isMelting) {
        const meltRate = 3.5 + (excessHeat / 220) * 10;
        this.integrity = Math.max(0, this.integrity - meltRate * dt);
        if (Math.random() < dt * 7) {
          this.drips.push({
            x: this.x + 28 + Math.random() * 44,
            y: this.y + 72,
            vy: 45 + Math.random() * 35,
            alpha: 0.9,
          });
        }
        if (this.integrity <= 0) {
          this.shattered = true;
        }
      } else if (temperature < this.safeTemp - 60) {
        // Slowly refreeze when pyrometer is cool
        this.integrity = Math.min(100, this.integrity + 2.5 * dt);
      }
    }

    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i];
      d.y += d.vy * dt;
      d.alpha -= dt * 1.4;
      if (d.alpha <= 0 || d.y > this.y + this.height + 16) {
        this.drips.splice(i, 1);
      }
    }
  }

  getStatus() {
    if (this.shattered) return { text: "MELTED!", color: "#ef4444" };
    if (this.shieldActive) return { text: "SHIELDED", color: "#38bdf8" };
    if (this.isMelting && this.integrity < 35) return { text: "CRITICAL!", color: "#f87171" };
    if (this.isMelting) return { text: "MELTING", color: "#fb923c" };
    return { text: "STABLE", color: "#4ade80" };
  }

  draw(ctx) {
    const { x, y, width, height } = this;
    const status = this.getStatus();

    ctx.save();

    // Panel background
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 10);
    ctx.fill();

    ctx.strokeStyle = this.shieldActive
      ? "#38bdf8"
      : this.isMelting
      ? "#fb923c"
      : "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = this.shieldActive || this.isMelting ? 2 : 1.5;
    ctx.stroke();

    // Header
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("ICE CORE", x + 12, y + 19);

    ctx.fillStyle = status.color;
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(status.text, x + width - 12, y + 19);

    // Crystal core icon
    const cx = x + 46;
    const cy = y + 58;
    const scale = 0.55 + 0.45 * (this.integrity / 100);

    if (this.shieldActive) {
      const pulse = 24 + Math.sin(this.time * 8) * 2.5;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.fill();
    }

    if (!this.shattered) {
      ctx.fillStyle = this.isMelting ? "#7dd3fc" : "#bae6fd";
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22 * scale);
      ctx.lineTo(cx + 16 * scale, cy);
      ctx.lineTo(cx, cy + 22 * scale);
      ctx.lineTo(cx - 16 * scale, cy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Integrity bar
    const barX = x + 84;
    const barY = y + 40;
    const barW = width - 96;
    const barH = 12;

    ctx.fillStyle = "#090f1d";
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 4);
    ctx.fill();

    const fillW = Math.max(0, (barW - 2) * (this.integrity / 100));
    ctx.fillStyle =
      this.integrity > 60 ? "#38bdf8" : this.integrity > 30 ? "#fb923c" : "#ef4444";
    ctx.beginPath();
    ctx.roundRect(barX + 1, barY + 1, fillW, barH - 2, 3);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 11px ui-monospace, SFMono-Regular, monospace";
    ctx.textAlign = "left";
    ctx.fillText(`INTEGRITY: ${Math.round(this.integrity)}%`, barX, y + 68);

    // Shield status / hint
    ctx.fillStyle = this.shieldActive ? "#38bdf8" : "#94a3b8";
    ctx.font = "500 10px system-ui, sans-serif";
    const shieldText = this.shieldActive
      ? `Shield: ${this.shieldTimer.toFixed(1)}s`
      : this.shieldCooldown > 0
      ? `Recharge: ${this.shieldCooldown.toFixed(1)}s`
      : "[B] / Click: Cryo-Shield";
    ctx.fillText(shieldText, barX, y + 86);

    // Melting water drips
    for (const d of this.drips) {
      ctx.fillStyle = `rgba(125, 211, 252, ${d.alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
