import { InputHandler } from "./input.js";
import { Player } from "./player.js";
import { SnowyIcefield } from "./scene.js";
import { AlpineLevel } from "./level.js";
import { Pyrometer } from "./pyrometer.js";
import { IceCore } from "./icecore.js";
import { DriftingFog } from "./fog.js";
import { CorniceHazards } from "./cornices.js";
import { Level1 } from "./level1.js";
import { Level2 } from "./level2.js";
import { Level3 } from "./level3.js";
import { Level4 } from "./level4.js";
import { Level5 } from "./level5.js";
import { SoundEngine } from "./audio.js";

export class Game {
  constructor(canvas, ui = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.ui = ui;

    this.input = new InputHandler();
    this.scene = new SnowyIcefield(this.width, this.height);
    this.level = new AlpineLevel(this.width, this.height);
    this.pyrometer = new Pyrometer(20, 18);
    this.iceCore = new IceCore(this.width - 256, 18);
    this.fog = new DriftingFog(this.width, this.height);
    this.cornices = new CorniceHazards(this.width, this.height, this.level.groundY);
    this.level1 = new Level1(this.width, this.level.groundY);
    this.level2 = new Level2(this.width, this.level.groundY);
    this.level3 = new Level3(this.width, this.level.groundY);
    this.level4 = new Level4(this.width, this.level.groundY);
    this.level5 = new Level5(this.width, this.level.groundY);
    this.audio = new SoundEngine();
    this.currentLevel = 1;

    const unlockAudio = () => this.audio.unlock();
    window.addEventListener("keydown", unlockAudio, { once: true });
    this.canvas.addEventListener("mousedown", unlockAudio, { once: true });
    this.pyrometer.onMatch = () => {
      this.score += 100;
      this.audio.playMatch();
    };

    const toCanvasCoords = (event) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * (this.width / rect.width),
        y: (event.clientY - rect.top) * (this.height / rect.height),
      };
    };

    this.canvas.addEventListener("click", (event) => {
      const { x, y } = toCanvasCoords(event);
      if (!this.pyrometer.handleClick(x, y)) {
        this.iceCore.handleClick(x, y);
      }
    });

    this.canvas.addEventListener("mousedown", (event) => {
      const { x, y } = toCanvasCoords(event);
      this.pyrometer.handleMouseDown(x, y);
    });

    window.addEventListener("mousemove", (event) => {
      const { x, y } = toCanvasCoords(event);
      this.pyrometer.handleMouseMove(x);
      if (this.pyrometer.isDragging) {
        this.canvas.style.cursor = "ew-resize";
      } else if (this.pyrometer.isHoveringInteractive(x, y)) {
        this.canvas.style.cursor = "pointer";
      } else {
        this.canvas.style.cursor = "default";
      }
    });

    window.addEventListener("mouseup", () => {
      this.pyrometer.handleMouseUp();
    });

    this.canvas.addEventListener(
      "wheel",
      (event) => {
        const { x, y } = toCanvasCoords(event);
        if (this.pyrometer.handleWheel(x, y, event.deltaY)) {
          event.preventDefault();
        }
      },
      { passive: false }
    );
    this.paused = false;
    this.score = 0;
    this.highScore = Number(localStorage.getItem("alpine_pyrometer_highscore") || 0);
    this.level1Timer = 60.0;
    this.fps = 0;
    this.lastTime = 0;
    this.rafId = null;

    this.player = new Player(
      110,
      this.level.groundY - 40
    );
  }

  start() {
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  selectLevel(levelNum) {
    this.currentLevel = Math.max(1, Math.min(5, levelNum));
    this.paused = false;
    this.iceCore.reset();
    this.fog.reset();
    this.cornices.reset();
    this.level1.reset();
    this.level2.reset();
    this.level3.reset();
    this.level4.reset();
    this.level5.reset();
    this.level1Timer = 60.0;
    this.player.x = 110;
    this.player.y = this.level.groundY - this.player.height;
    this.updateHUD();
  }

  restart() {
    this.score = 0;
    this.paused = false;
    this.iceCore.reset();
    this.fog.reset();
    this.cornices.reset();
    this.level1.reset();
    this.level2.reset();
    this.level3.reset();
    this.level4.reset();
    this.level5.reset();
    this.currentLevel = 1;
    this.level1Timer = 60.0;
    this.player.x = (this.width - this.player.width) / 2;
    this.player.y = (this.height - this.player.height) / 2;
    this.updateHUD();
  }

  loop(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    if (rawDt > 0) {
      this.fps = Math.round(1 / rawDt);
    }

    this.handleSystemInput();

    if (!this.paused) {
      this.update(dt);
    }

    this.render();
    this.updateHUD();

    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  handleSystemInput() {
    if (this.input.consume("KeyP") || this.input.consume("Escape")) {
      this.paused = !this.paused;
    }
    if (this.input.consume("KeyR")) {
      this.restart();
    }
    if (this.input.consume("KeyL")) {
      this.currentLevel = (this.currentLevel % 5) + 1;
    }
    if (this.input.consume("KeyM")) {
      this.audio.toggleMute();
    }
  }

  update(dt) {
    const activeLvl =
      this.currentLevel === 1
        ? this.level1
        : this.currentLevel === 2
        ? this.level2
        : this.currentLevel === 3
        ? this.level3
        : this.currentLevel === 4
        ? this.level4
        : this.level5;

    if (activeLvl.failed || (this.currentLevel === 5 && activeLvl.completed)) {
      return;
    }

    this.scene.update(dt);
    this.pyrometer.update(dt, this.input);
    this.iceCore.update(dt, this.input, this.pyrometer.temperature);
    const fogDt = this.currentLevel === 5 ? dt * 1.8 : this.currentLevel === 4 ? dt * 1.4 : dt;
    this.fog.update(fogDt, this.input);
    this.player.update(dt, this.input, {
      width: this.width,
      height: this.height,
    });
    const hazardDt = this.currentLevel === 5 ? dt * 2.0 : this.currentLevel === 4 ? dt * 1.65 : dt;
    this.cornices.update(hazardDt, this.player, () => {
      this.score = Math.max(0, this.score - 25);
      this.audio.playHit();
    });
    if (this.currentLevel === 1) {
      if (!this.level1.completed && this.level1Timer > 0) {
        this.level1Timer = Math.max(0, this.level1Timer - dt);
      }
      this.level1.update(dt, this.player, this.pyrometer, this.iceCore, (pts) => {
        this.score += pts;
      });
      if (this.level1.completed && this.level1.completionBannerTimer <= 0) {
        this.currentLevel = 2;
      }
    } else if (this.currentLevel === 2) {
      this.level2.update(dt, this.player, this.pyrometer, this.iceCore, (pts) => {
        this.score += pts;
      });
      if (this.level2.completed) {
        this.currentLevel = 3;
      }
    } else if (this.currentLevel === 3) {
      this.level3.update(dt, this.player, this.pyrometer, this.iceCore, (pts) => {
        this.score += pts;
      });
      if (this.level3.completed) {
        this.currentLevel = 4;
      }
    } else if (this.currentLevel === 4) {
      this.level4.update(dt, this.pyrometer, this.iceCore, (pts) => {
        this.score += pts;
      });
      if (this.level4.completed) {
        this.currentLevel = 5;
      }
    } else {
      this.level5.update(dt, this.pyrometer, this.iceCore, (pts) => {
        this.score += pts;
      });
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this.scene.draw(ctx);
    this.level.draw(ctx);
    if (this.currentLevel === 1) {
      this.level1.draw(ctx);
    } else if (this.currentLevel === 2) {
      this.level2.draw(ctx);
    } else if (this.currentLevel === 3) {
      this.level3.draw(ctx);
    } else if (this.currentLevel === 4) {
      this.level4.draw(ctx);
    } else {
      this.level5.draw(ctx);
    }
    this.player.draw(ctx);
    this.cornices.draw(ctx);
    this.pyrometer.draw(ctx);
    this.iceCore.draw(ctx);
    this.fog.draw(ctx);

    if (this.paused) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 36px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", this.width / 2, this.height / 2);
    }

    const activeLvl =
      this.currentLevel === 1
        ? this.level1
        : this.currentLevel === 2
        ? this.level2
        : this.currentLevel === 3
        ? this.level3
        : this.currentLevel === 4
        ? this.level4
        : this.level5;

    if (activeLvl.failed || (this.currentLevel === 5 && activeLvl.completed)) {
      const isWin = this.currentLevel === 5 && activeLvl.completed;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.fillRect(0, 0, this.width, this.height);

      ctx.textAlign = "center";
      ctx.fillStyle = isWin ? "#facc15" : "#f87171";
      ctx.font = "bold 40px system-ui, sans-serif";
      ctx.fillText(isWin ? "VICTORY!" : "MISSION FAILED", this.width / 2, this.height / 2 - 24);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "600 18px system-ui, sans-serif";
      ctx.fillText(
        `Score: ${this.score}   |   Best: ${this.highScore}`,
        this.width / 2,
        this.height / 2 + 16
      );

      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 14px system-ui, sans-serif";
      ctx.fillText("Press [R] or Click Restart for Instant Restart", this.width / 2, this.height / 2 + 48);
    }
  }

  updateHUD() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem("alpine_pyrometer_highscore", String(this.highScore));
    }

    let progress = "";
    let timeStr = "--";
    if (this.currentLevel === 1) {
      progress = `${Math.min(this.level1.stepIndex + 1, 3)}/3`;
      timeStr = `${this.level1Timer.toFixed(1)}s`;
    } else if (this.currentLevel === 2) {
      progress = `${Math.min(this.level2.roundIndex + 1, 3)}/3`;
      timeStr = `${this.level2.timer.toFixed(1)}s`;
    } else if (this.currentLevel === 3) {
      progress = `${Math.min(this.level3.zoneIndex + 1, 3)}/3`;
      timeStr = `${this.level3.timer.toFixed(1)}s`;
    } else if (this.currentLevel === 4) {
      progress = `${Math.min(this.level4.stageIndex + 1, 3)}/3`;
      timeStr = `${this.level4.timer.toFixed(1)}s`;
    } else {
      progress = `${Math.min(this.level5.roundIndex + 1, 3)}/3`;
      timeStr = `${this.level5.timer.toFixed(1)}s`;
    }

    if (this.ui.level) this.ui.level.textContent = `${this.currentLevel}/5 (${progress})`;
    if (this.ui.score) this.ui.score.textContent = String(this.score);
    if (this.ui.best) this.ui.best.textContent = String(this.highScore);
    if (this.ui.timer) this.ui.timer.textContent = timeStr;
    if (this.ui.fps) this.ui.fps.textContent = String(this.fps);
    if (this.ui.status) this.ui.status.textContent = this.paused ? "Paused" : "Running";
  }
}
