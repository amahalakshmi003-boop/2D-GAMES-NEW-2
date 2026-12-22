export class Pyrometer {
  constructor(x = 20, y = 18) {
    this.x = x;
    this.y = y;
    this.width = 236;
    this.height = 104;

    this.minTemp = 600;
    this.maxTemp = 1300;
    this.temperature = 860;
    this.autoPhase = 0;
    this.manualOverrideTimer = 0;
    this.time = 0;

    this.kilnStages = [
      { label: "WARM", threshold: 650, color: "#ef4444" },
      { label: "SOAK", threshold: 800, color: "#f97316" },
      { label: "BISQUE", threshold: 950, color: "#facc15" },
      { label: "GLAZE", threshold: 1100, color: "#22d3ee" },
      { label: "PEAK", threshold: 1220, color: "#c084fc" },
    ];
  }

  getRatio() {
    return Math.max(
      0,
      Math.min(1, (this.temperature - this.minTemp) / (this.maxTemp - this.minTemp))
    );
  }

  update(dt, input) {
    this.time += dt;

    let manual = false;
    if (input.isDown("KeyE")) {
      this.temperature = Math.min(this.maxTemp, this.temperature + 260 * dt);
      manual = true;
    } else if (input.isDown("KeyQ")) {
      this.temperature = Math.max(this.minTemp, this.temperature - 260 * dt);
      manual = true;
    }

    if (manual) {
      this.manualOverrideTimer = 4.0;
    } else if (this.manualOverrideTimer > 0) {
      this.manualOverrideTimer -= dt;
    } else {
      // Gentle automatic thermal cycle so filaments & indicators animate continuously
      this.autoPhase += dt * 0.55;
      const target =
        this.minTemp +
        (this.maxTemp - this.minTemp) * (0.5 + 0.48 * Math.sin(this.autoPhase));
      this.temperature += (target - this.temperature) * Math.min(1, dt * 2.5);
    }
  }

  draw(ctx) {
    const { x, y, width, height } = this;
    const ratio = this.getRatio();

    ctx.save();

    // Housing panel
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 10);
    ctx.fill();

    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Header label & temperature readout
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PYROMETER", x + 12, y + 19);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 13px ui-monospace, SFMono-Regular, monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.round(this.temperature)}°C`, x + width - 12, y + 19);

    // Colorful glowing filaments chamber
    const tubeX = x + 12;
    const tubeY = y + 29;
    const tubeW = width - 24;
    const tubeH = 30;

    ctx.fillStyle = "#090f1d";
    ctx.beginPath();
    ctx.roundRect(tubeX, tubeY, tubeW, tubeH, 6);
    ctx.fill();

    // Multi-color filament coils
    const coilColors = ["#ef4444", "#f97316", "#facc15", "#22d3ee", "#a855f7"];
    const segmentW = (tubeW - 12) / coilColors.length;
    const pulse = 0.85 + 0.15 * Math.sin(this.time * 7);

    for (let i = 0; i < coilColors.length; i++) {
      const segRatio = (i + 1) / coilColors.length;
      const lit = ratio >= segRatio - 0.18;
      const alpha = lit ? Math.min(1, 0.45 + (ratio - (segRatio - 0.2)) * 2.5) * pulse : 0.14;
      const sx = tubeX + 6 + i * segmentW;
      const sy = tubeY + tubeH / 2;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = coilColors[i];
      ctx.lineWidth = lit ? 3.5 : 2;
      ctx.shadowColor = coilColors[i];
      ctx.shadowBlur = lit ? 10 : 0;

      ctx.beginPath();
      for (let step = 0; step <= 8; step++) {
        const px = sx + (segmentW - 6) * (step / 8);
        const py = sy + Math.sin(step * 1.4 + this.time * 5 + i) * 7;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Active needle marker across tube
    const needleX = tubeX + 4 + (tubeW - 8) * ratio;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(needleX, tubeY - 2);
    ctx.lineTo(needleX, tubeY + tubeH + 2);
    ctx.stroke();

    // Tube glass border
    ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(tubeX, tubeY, tubeW, tubeH, 6);
    ctx.stroke();

    // Kiln indicator lamps
    const lampSpacing = (width - 24) / this.kilnStages.length;
    const lampY = y + 76;

    for (let i = 0; i < this.kilnStages.length; i++) {
      const stage = this.kilnStages[i];
      const active = this.temperature >= stage.threshold;
      const lx = x + 12 + lampSpacing * i + lampSpacing / 2;

      if (active) {
        const glow = ctx.createRadialGradient(lx, lampY, 1, lx, lampY, 13);
        glow.addColorStop(0, stage.color);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, lampY, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = active ? stage.color : "#334155";
      ctx.beginPath();
      ctx.arc(lx, lampY, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = active ? "#f8fafc" : "#475569";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = active ? "#f1f5f9" : "#64748b";
      ctx.font = "600 8.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(stage.label, lx, lampY + 17);
    }

    ctx.restore();
  }
}
