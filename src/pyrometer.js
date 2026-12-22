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
      { label: "WARM", threshold: 650, targetTemp: 670, color: "#ef4444" },
      { label: "SOAK", threshold: 800, targetTemp: 820, color: "#f97316" },
      { label: "BISQUE", threshold: 950, targetTemp: 970, color: "#facc15" },
      { label: "GLAZE", threshold: 1100, targetTemp: 1120, color: "#22d3ee" },
      { label: "PEAK", threshold: 1220, targetTemp: 1250, color: "#c084fc" },
    ];

    this.targetIndex = 2;
    this.matchFlash = 0;
    this.matchCooldown = 0;
    this.onMatch = null;

    // Phase 6: Kiln/Kilo temperature controls & heat regulation
    this.regulatorMode = "AUTO"; // "AUTO" | "HOLD" | "MANUAL"
    this.setpointTemp = 970;
    this.overheatThreshold = 1240;
    this.isOverheating = false;
    this.venting = false;
    this.isDragging = false;
  }

  cycleRegulatorMode() {
    const modes = ["AUTO", "HOLD", "MANUAL"];
    const idx = modes.indexOf(this.regulatorMode);
    this.regulatorMode = modes[(idx + 1) % modes.length];
    if (this.regulatorMode === "HOLD") {
      this.setpointTemp = this.temperature;
    }
  }

  setTargetIndex(index) {
    this.targetIndex = ((index % this.kilnStages.length) + this.kilnStages.length) % this.kilnStages.length;
  }

  pickNextTarget() {
    let next = Math.floor(Math.random() * this.kilnStages.length);
    if (next === this.targetIndex) {
      next = (next + 1) % this.kilnStages.length;
    }
    this.targetIndex = next;
  }

  handleClick(canvasX, canvasY) {
    const { x, y, width } = this;
    const tubeX = x + 12;
    const tubeY = y + 29;
    const tubeW = width - 24;
    const tubeH = 30;

    // Click on regulator mode badge in header
    if (canvasX >= x + 80 && canvasX <= x + 145 && canvasY >= y + 6 && canvasY <= y + 24) {
      this.cycleRegulatorMode();
      return true;
    }

    // Click inside filament tube to tune temperature directly
    if (
      canvasX >= tubeX &&
      canvasX <= tubeX + tubeW &&
      canvasY >= tubeY &&
      canvasY <= tubeY + tubeH
    ) {
      this.scrubTube(canvasX);
      return true;
    }

    // Click on any kiln indicator lamp to jump to its filament color
    const lampSpacing = (width - 24) / this.kilnStages.length;
    const lampY = y + 76;
    if (canvasY >= lampY - 14 && canvasY <= lampY + 22) {
      for (let i = 0; i < this.kilnStages.length; i++) {
        const lx = x + 12 + lampSpacing * i + lampSpacing / 2;
        if (Math.abs(canvasX - lx) <= lampSpacing * 0.45) {
          this.temperature = this.kilnStages[i].targetTemp;
          this.setpointTemp = this.temperature;
          this.manualOverrideTimer = 5.0;
          return true;
        }
      }
    }

    return false;
  }

  scrubTube(canvasX) {
    const tubeX = this.x + 12;
    const tubeW = this.width - 24;
    const clickRatio = Math.max(0, Math.min(1, (canvasX - tubeX) / tubeW));
    this.temperature = this.minTemp + clickRatio * (this.maxTemp - this.minTemp);
    this.setpointTemp = this.temperature;
    this.manualOverrideTimer = 5.0;
  }

  handleMouseDown(canvasX, canvasY) {
    const tubeX = this.x + 12;
    const tubeY = this.y + 29;
    const tubeW = this.width - 24;
    const tubeH = 30;
    if (
      canvasX >= tubeX &&
      canvasX <= tubeX + tubeW &&
      canvasY >= tubeY &&
      canvasY <= tubeY + tubeH
    ) {
      this.isDragging = true;
      this.scrubTube(canvasX);
      return true;
    }
    return false;
  }

  handleMouseMove(canvasX) {
    if (this.isDragging) {
      this.scrubTube(canvasX);
    }
  }

  handleMouseUp() {
    this.isDragging = false;
  }

  handleWheel(canvasX, canvasY, deltaY) {
    if (
      canvasX >= this.x &&
      canvasX <= this.x + this.width &&
      canvasY >= this.y &&
      canvasY <= this.y + this.height
    ) {
      const step = deltaY < 0 ? 25 : -25;
      this.temperature = Math.max(this.minTemp, Math.min(this.maxTemp, this.temperature + step));
      this.setpointTemp = this.temperature;
      this.manualOverrideTimer = 5.0;
      return true;
    }
    return false;
  }

  isHoveringInteractive(canvasX, canvasY) {
    return (
      canvasX >= this.x &&
      canvasX <= this.x + this.width &&
      canvasY >= this.y &&
      canvasY <= this.y + this.height
    );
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
    if (input.isDown("KeyE", "Equal")) {
      this.temperature = Math.min(this.maxTemp, this.temperature + 260 * dt);
      manual = true;
    } else if (input.isDown("KeyQ", "Minus")) {
      this.temperature = Math.max(this.minTemp, this.temperature - 260 * dt);
      manual = true;
    }

    if (input.consume("KeyT")) {
      this.cycleRegulatorMode();
    }

    this.venting = input.isDown("KeyV");
    if (this.venting) {
      this.temperature = Math.max(this.minTemp, this.temperature - 340 * dt);
      manual = true;
    }

    for (let i = 0; i < this.kilnStages.length; i++) {
      if (input.consume(`Digit${i + 1}`)) {
        this.temperature = this.kilnStages[i].targetTemp;
        this.setpointTemp = this.temperature;
        manual = true;
      }
    }

    if (manual) {
      this.manualOverrideTimer = 4.0;
      if (this.regulatorMode === "HOLD") {
        this.setpointTemp = this.temperature;
      }
    } else if (this.manualOverrideTimer > 0) {
      this.manualOverrideTimer -= dt;
    } else if (this.regulatorMode === "HOLD") {
      // Heat regulation: gently stabilize around setpointTemp
      const diff = this.setpointTemp - this.temperature;
      this.temperature += diff * Math.min(1, dt * 3.5);
    } else if (this.regulatorMode === "MANUAL") {
      // Ambient alpine cooling when in manual mode without input
      this.temperature = Math.max(this.minTemp, this.temperature - 14 * dt);
    } else {
      // Gentle automatic thermal cycle so filaments & indicators animate continuously
      this.autoPhase += dt * 0.55;
      const target =
        this.minTemp +
        (this.maxTemp - this.minTemp) * (0.5 + 0.48 * Math.sin(this.autoPhase));
      this.temperature += (target - this.temperature) * Math.min(1, dt * 2.5);
    }

    this.isOverheating = this.temperature >= this.overheatThreshold;

    if (this.matchFlash > 0) {
      this.matchFlash = Math.max(0, this.matchFlash - dt);
    }
    if (this.matchCooldown > 0) {
      this.matchCooldown = Math.max(0, this.matchCooldown - dt);
    }

    const targetStage = this.kilnStages[this.targetIndex];
    if (
      this.matchCooldown <= 0 &&
      Math.abs(this.temperature - targetStage.targetTemp) <= 45
    ) {
      this.matchFlash = 0.85;
      this.matchCooldown = 0.6;
      this.pickNextTarget();
      if (this.onMatch) {
        this.onMatch(targetStage);
      }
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

    // Regulator mode pill (AUTO / HOLD / MANUAL)
    const modeColor =
      this.regulatorMode === "HOLD"
        ? "#38bdf8"
        : this.regulatorMode === "MANUAL"
        ? "#fbbf24"
        : "#94a3b8";
    ctx.fillStyle = modeColor;
    ctx.font = "700 9.5px system-ui, sans-serif";
    ctx.fillText(`[${this.regulatorMode}]`, x + 86, y + 18.5);

    ctx.fillStyle = this.isOverheating ? "#f87171" : "#f8fafc";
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

    // Target color-match badge below pyrometer
    const targetStage = this.kilnStages[this.targetIndex];
    const badgeY = y + height + 8;
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.roundRect(x, badgeY, width, 28, 7);
    ctx.fill();

    ctx.strokeStyle =
      this.matchFlash > 0 ? "#4ade80" : "rgba(148, 163, 184, 0.4)";
    ctx.lineWidth = this.matchFlash > 0 ? 2 : 1;
    ctx.stroke();

    ctx.fillStyle = targetStage.color;
    ctx.beginPath();
    ctx.arc(x + 18, badgeY + 14, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`MATCH: ${targetStage.label}`, x + 32, badgeY + 18);

    if (this.matchFlash > 0) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("+100!", x + width - 12, badgeY + 18);
    } else if (this.isOverheating) {
      ctx.fillStyle = "#f87171";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("OVERHEAT! [V] Vent", x + width - 12, badgeY + 18);
    } else {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 10px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("1-5 / T:Mode / V:Vent", x + width - 12, badgeY + 18);
    }

    ctx.restore();
  }
}
