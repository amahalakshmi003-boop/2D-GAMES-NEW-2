import { InputHandler } from "./input.js";
import { Player } from "./player.js";

export class Game {
  constructor(canvas, ui = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;
    this.ui = ui;

    this.input = new InputHandler();
    this.paused = false;
    this.score = 0;
    this.fps = 0;
    this.lastTime = 0;
    this.rafId = null;

    this.player = new Player(
      (this.width - 40) / 2,
      (this.height - 40) / 2
    );
  }

  start() {
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((time) => this.loop(time));
  }

  restart() {
    this.score = 0;
    this.paused = false;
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
  }

  update(dt) {
    this.player.update(dt, this.input, {
      width: this.width,
      height: this.height,
    });
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Background grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1;
    const gridSize = 48;
    for (let x = gridSize; x < this.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = gridSize; y < this.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }

    this.player.draw(ctx);

    if (this.paused) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 36px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAUSED", this.width / 2, this.height / 2);
    }
  }

  updateHUD() {
    if (this.ui.score) this.ui.score.textContent = String(this.score);
    if (this.ui.fps) this.ui.fps.textContent = String(this.fps);
    if (this.ui.status) this.ui.status.textContent = this.paused ? "Paused" : "Running";
  }
}
