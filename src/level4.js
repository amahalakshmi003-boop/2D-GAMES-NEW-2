export class Level4 {
  constructor(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.reset();
  }

  reset() {
    this.stageIndex = 0;
    this.completed = false;
    this.failed = false;
    this.stageTimeLimit = 9.0;
    this.timer = this.stageTimeLimit;

    this.stages = [
      {
        title: "Stage 1/3: Storm Glaze",
        hint: "1120°C (±25°) + HOLD [T] + Shield [B]",
        check: (pyro, iceCore) =>
          Math.abs(pyro.temperature - 1120) <= 25 &&
          pyro.regulatorMode === "HOLD" &&
          iceCore.shieldActive,
      },
      {
        title: "Stage 2/3: Peak Surge",
        hint: "1250°C (±25°) + MANUAL [T] + Shield [B]",
        check: (pyro, iceCore) =>
          Math.abs(pyro.temperature - 1250) <= 25 &&
          pyro.regulatorMode === "MANUAL" &&
          iceCore.shieldActive,
      },
      {
        title: "Stage 3/3: Rapid Quench",
        hint: "670°C (±25°) + AUTO [T] (Use [V] to Vent)",
        check: (pyro) =>
          Math.abs(pyro.temperature - 670) <= 25 &&
          pyro.regulatorMode === "AUTO",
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

    const stage = this.stages[this.stageIndex];
    if (stage.check(pyrometer, iceCore)) {
      this.stageIndex += 1;
      if (onScore) onScore(300);
      if (this.stageIndex >= this.stages.length) {
        this.completed = true;
        if (onScore) onScore(1000);
      } else {
        this.timer = this.stageTimeLimit;
      }
    }
  }

  draw(ctx) {
    ctx.save();

    const boxW = 360;
    const boxH = 54;
    const boxX = (this.width - boxW) / 2;
    const boxY = 18;

    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 10);
    ctx.fill();

    ctx.strokeStyle = this.completed
      ? "#4ade80"
      : this.failed
      ? "#ef4444"
      : "#f43f5e";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    if (this.completed) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 4 COMPLETE! (+1000)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Master Pyrometer! [R] Replay / [L] Level", this.width / 2, boxY + 41);
    } else if (this.failed) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 4 FAILED! (Time Up or Core Melted)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Press [R] to retry", this.width / 2, boxY + 41);
    } else {
      const stage = this.stages[this.stageIndex];
      ctx.fillStyle = "#fb7185";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(
        `LEVEL 4 — ${stage.title} (${this.timer.toFixed(1)}s)`,
        this.width / 2,
        boxY + 22
      );
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(stage.hint, this.width / 2, boxY + 40);
    }

    ctx.restore();
  }
}
