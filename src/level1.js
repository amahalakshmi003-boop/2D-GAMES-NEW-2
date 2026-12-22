export class Level1 {
  constructor(width, groundY) {
    this.width = width;
    this.groundY = groundY;
    this.reset();
  }

  reset() {
    this.stepIndex = 0;
    this.completed = false;
    this.completionBannerTimer = 0;

    this.steps = [
      {
        title: "Step 1/3: Align Pyrometer",
        hint: "Tune to SOAK (Press 2 or click SOAK lamp)",
        check: (pyro) => Math.abs(pyro.temperature - 820) <= 45,
      },
      {
        title: "Step 2/3: Shield & Glaze",
        hint: "Activate Cryo-Shield [B] & tune to GLAZE [4]",
        check: (pyro, iceCore) =>
          iceCore.shieldActive && Math.abs(pyro.temperature - 1120) <= 45,
      },
      {
        title: "Step 3/3: Cool & Stabilize",
        hint: "Cool down to WARM [1] or hold [V] to vent",
        check: (pyro) => pyro.temperature <= 700,
      },
    ];

    // Basic collectible frost gems on alpine icefield & platforms
    this.gems = [
      { x: 185, y: this.groundY - 120, r: 9, collected: false },
      { x: 350, y: this.groundY - 185, r: 9, collected: false },
      { x: 535, y: this.groundY - 135, r: 9, collected: false },
      { x: 820, y: this.groundY - 35, r: 9, collected: false },
    ];
  }

  update(dt, player, pyrometer, iceCore, onScore) {
    if (this.completionBannerTimer > 0) {
      this.completionBannerTimer = Math.max(0, this.completionBannerTimer - dt);
    }

    // Collect frost gems
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    for (const g of this.gems) {
      if (g.collected) continue;
      const dist = Math.hypot(px - g.x, py - g.y);
      if (dist < g.r + player.width * 0.45) {
        g.collected = true;
        if (onScore) onScore(50);
      }
    }

    // Guided pyrometer alignment progression
    if (!this.completed) {
      const current = this.steps[this.stepIndex];
      if (current.check(pyrometer, iceCore)) {
        this.stepIndex += 1;
        if (onScore) onScore(100);
        if (this.stepIndex >= this.steps.length) {
          this.completed = true;
          this.completionBannerTimer = 4.0;
          if (onScore) onScore(250);
        }
      }
    }
  }

  draw(ctx) {
    ctx.save();

    // Draw collectible frost gems
    for (const g of this.gems) {
      if (g.collected) continue;
      ctx.fillStyle = "#67e8f9";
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

    // Top-center Level 1 guided alignment banner
    const boxW = 360;
    const boxH = 54;
    const boxX = (this.width - boxW) / 2;
    const boxY = 18;

    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 10);
    ctx.fill();

    ctx.strokeStyle = this.completed ? "#4ade80" : "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = this.completed ? 2 : 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    if (this.completed) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 13px system-ui, sans-serif";
      ctx.fillText("LEVEL 1 COMPLETE! (+250)", this.width / 2, boxY + 23);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText("Collect remaining gems or press [R] to replay", this.width / 2, boxY + 41);
    } else {
      const step = this.steps[this.stepIndex];
      ctx.fillStyle = "#38bdf8";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(`LEVEL 1 — ${step.title}`, this.width / 2, boxY + 22);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.fillText(step.hint, this.width / 2, boxY + 40);
    }

    ctx.restore();
  }
}
