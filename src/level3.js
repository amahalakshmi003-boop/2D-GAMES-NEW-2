export class Level3 {
  constructor(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.reset();
  }

  reset() {
    this.zoneIndex = 0;
    this.completed = false;
    this.failed = false;
    this.zoneTimeLimit = 10.0;
    this.timer = this.zoneTimeLimit;
    this.time = 0;

    // Multiple kiln/kilo zones across the alpine icefield
    this.zones = [
      {
        name: "KILN ZONE A (SOAK)",
        x: 70,
        y: this.groundY - 56,
        width: 120,
        height: 56,
        targetTemp: 820,
        color: "#f97316",
        requireShield: false,
      },
      {
        name: "KILN ZONE B (GLAZE)",
        x: 410,
        y: this.groundY - 56,
        width: 130,
        height: 56,
        targetTemp: 1120,
        color: "#22d3ee",
        requireShield: true,
      },
      {
        name: "KILN ZONE C (PEAK)",
        x: 760,
        y: this.groundY - 56,
        width: 130,
        height: 56,
        targetTemp: 1250,
        color: "#c084fc",
        requireShield: true,
      },
    ];
  }

  isPlayerInZone(player, zone) {
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    return (
      px >= zone.x &&
      px <= zone.x + zone.width &&
      py >= zone.y - 20 &&
      py <= zone.y + zone.height + 20
    );
  }

  update(dt, player, pyrometer, iceCore, onScore) {
    this.time += dt;
    if (this.completed || this.failed) return;

    if (iceCore.shattered) {
      this.failed = true;
      return;
    }

    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      this.failed = true;
      return;
    }

    const zone = this.zones[this.zoneIndex];
    const inZone = this.isPlayerInZone(player, zone);
    const tempOk = Math.abs(pyrometer.temperature - zone.targetTemp) <= 30;
    const shieldOk = !zone.requireShield || iceCore.shieldActive;

    // Challenging ice-core heat surge in high-temp zones
    if (zone.requireShield && !iceCore.shieldActive) {
      iceCore.integrity = Math.max(0, iceCore.integrity - 4.5 * dt);
      if (iceCore.integrity <= 0) {
        iceCore.shattered = true;
      }
    }

    if (inZone && tempOk && shieldOk) {
      this.zoneIndex += 1;
      if (onScore) onScore(200);
      if (this.zoneIndex >= this.zones.length) {
        this.completed = true;
        if (onScore) onScore(600);
      } else {
        this.timer = this.zoneTimeLimit;
      }
    }
  }

  draw(ctx) {
    ctx.save();

    // Draw all kiln/kilo zones
    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      const isCurrent = i === this.zoneIndex && !this.completed && !this.failed;
      const pulse = isCurrent ? 0.25 + 0.12 * Math.sin(this.time * 6) : 0.1;

      ctx.fillStyle = z.color;
      ctx.globalAlpha = pulse;
      ctx.beginPath();
      ctx.roundRect(z.x, z.y, z.width, z.height, 8);
      ctx.fill();

      ctx.globalAlpha = isCurrent ? 0.9 : 0.35;
      ctx.strokeStyle = z.color;
      ctx.lineWidth = isCurrent ? 2.5 : 1;
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(z.name, z.x + z.width / 2, z.y + 18);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 9.5px ui-monospace, monospace";
      ctx.fillText(`${z.targetTemp}°C${z.requireShield ? " + SHIELD" : ""}`, z.x + z.width / 2, z.y + 34);
    }

    // Top-center Level 3 banner
    const boxW = 360;
    const boxH = 54;
    const boxX = (this.width - boxW) / 2;
    const boxY = 18;

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 10);
    ctx.fill();

    ctx.strokeStyle = this.completed
      ? "#4ade80"
      : this.failed
      ? "#ef4444"
      : "#f97316";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    if (this.completed) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 3 COMPLETE! (+600)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("All Kiln Zones Stabilized! [R] Replay / [L] Level", this.width / 2, boxY + 41);
    } else if (this.failed) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 3 FAILED! (Core Melted or Time Up)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Press [R] to retry", this.width / 2, boxY + 41);
    } else {
      const z = this.zones[this.zoneIndex];
      ctx.fillStyle = "#fb923c";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        `LEVEL 3 — ${z.name} (${this.timer.toFixed(1)}s)`,
        this.width / 2,
        boxY + 22
      );
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(
        `Stand in zone + ${z.targetTemp}°C${z.requireShield ? " + Cryo-Shield [B]" : ""}`,
        this.width / 2,
        boxY + 40
      );
    }

    ctx.restore();
  }
}
