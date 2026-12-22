export class Level2 {
  constructor(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.reset();
  }

  reset() {
    this.roundIndex = 0;
    this.completed = false;
    this.failed = false;
    this.roundTimeLimit = 12.0;
    this.timer = this.roundTimeLimit;

    this.rounds = [
      {
        title: "Round 1/3: Dual Align",
        hint: "Pyro: BISQUE (970°C) + Mode: HOLD [T]",
        check: (pyro) =>
          Math.abs(pyro.temperature - 970) <= 35 && pyro.regulatorMode === "HOLD",
      },
      {
        title: "Round 2/3: Dual Shield",
        hint: "Pyro: PEAK (1250°C) + Cryo-Shield [B]",
        check: (pyro, iceCore) =>
          Math.abs(pyro.temperature - 1250) <= 35 && iceCore.shieldActive,
      },
      {
        title: "Round 3/3: Dual Cool",
        hint: "Pyro: SOAK (820°C) + Mode: MANUAL [T]",
        check: (pyro) =>
          Math.abs(pyro.temperature - 820) <= 35 && pyro.regulatorMode === "MANUAL",
      },
    ];

    this.gems = [
      { x: 240, y: this.groundY - 140, r: 9, collected: false },
      { x: 480, y: this.groundY - 165, r: 9, collected: false },
      { x: 700, y: this.groundY - 190, r: 9, collected: false },
    ];
  }

  update(dt, player, pyrometer, iceCore, onScore) {
    if (this.completed || this.failed) return;

    this.timer -= dt;
    if (this.timer <= 0) {
      this.timer = 0;
      this.failed = true;
      return;
    }

    // Collect bonus gems (+75 pts & +2s time)
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    for (const g of this.gems) {
      if (g.collected) continue;
      if (Math.hypot(px - g.x, py - g.y) < g.r + player.width * 0.45) {
        g.collected = true;
        this.timer = Math.min(this.roundTimeLimit, this.timer + 2.0);
        if (onScore) onScore(75);
      }
    }

    const current = this.rounds[this.roundIndex];
    if (current.check(pyrometer, iceCore)) {
      this.roundIndex += 1;
      if (onScore) onScore(150);
      if (this.roundIndex >= this.rounds.length) {
        this.completed = true;
        if (onScore) onScore(400);
      } else {
        this.timer = this.roundTimeLimit;
      }
    }
  }

  draw(ctx) {
    ctx.save();

    for (const g of this.gems) {
      if (g.collected) continue;
      ctx.fillStyle = "#c084fc";
      ctx.beginPath();
      ctx.moveTo(g.x, g.y - g.r);
      ctx.lineTo(g.x + g.r, g.y);
      ctx.lineTo(g.x, g.y + g.r);
      ctx.lineTo(g.x - g.r, g.y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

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
      : "#c084fc";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    if (this.completed) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 2 COMPLETE! (+400)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Press [R] to restart or [L] to switch level", this.width / 2, boxY + 41);
    } else if (this.failed) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("TIME UP! LEVEL 2 FAILED", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Press [R] to retry", this.width / 2, boxY + 41);
    } else {
      const round = this.rounds[this.roundIndex];
      ctx.fillStyle = "#c084fc";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        `LEVEL 2 — ${round.title} (${this.timer.toFixed(1)}s)`,
        this.width / 2,
        boxY + 22
      );
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(round.hint, this.width / 2, boxY + 40);
    }

    ctx.restore();
  }
}
