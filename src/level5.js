export class Level5 {
  constructor(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.reset();
  }

  reset() {
    this.roundIndex = 0;
    this.completed = false;
    this.failed = false;
    this.roundTimeLimit = 8.0;
    this.timer = this.roundTimeLimit;

    this.rounds = [
      {
        title: "Final 1/3: Peak Lock",
        hint: "1250°C (±20°) + HOLD [T] + Shield [B]",
        check: (pyro, iceCore) =>
          Math.abs(pyro.temperature - 1250) <= 20 &&
          pyro.regulatorMode === "HOLD" &&
          iceCore.shieldActive,
      },
      {
        title: "Final 2/3: Deep Soak",
        hint: "820°C (±20°) + MANUAL [T]",
        check: (pyro) =>
          Math.abs(pyro.temperature - 820) <= 20 &&
          pyro.regulatorMode === "MANUAL",
      },
      {
        title: "Final 3/3: Master Glaze",
        hint: "1120°C (±20°) + HOLD [T] + Shield [B]",
        check: (pyro, iceCore) =>
          Math.abs(pyro.temperature - 1120) <= 20 &&
          pyro.regulatorMode === "HOLD" &&
          iceCore.shieldActive,
      },
    ];
  }

  update(dt, pyrometer, iceCore, onScore) {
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

    const round = this.rounds[this.roundIndex];
    if (round.check(pyrometer, iceCore)) {
      this.roundIndex += 1;
      if (onScore) onScore(500);
      if (this.roundIndex >= this.rounds.length) {
        this.completed = true;
        if (onScore) onScore(1500);
      } else {
        this.timer = this.roundTimeLimit;
      }
    }
  }

  draw(ctx) {
    ctx.save();

    const boxW = 360;
    const boxH = 54;
    const boxX = (this.width - boxW) / 2;
    const boxY = 18;

    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 10);
    ctx.fill();

    ctx.strokeStyle = this.completed
      ? "#facc15"
      : this.failed
      ? "#ef4444"
      : "#eab308";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    if (this.completed) {
      ctx.fillStyle = "#facc15";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("ALL 5 LEVELS CONQUERED! (+1500)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Grand Master of the Alpine Kiln! [R] Replay", this.width / 2, boxY + 41);
    } else if (this.failed) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 5 FAILED! (Time Up or Core Melted)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Press [R] to retry", this.width / 2, boxY + 41);
    } else {
      const round = this.rounds[this.roundIndex];
      ctx.fillStyle = "#facc15";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        `LEVEL 5 — ${round.title} (${this.timer.toFixed(1)}s)`,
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
