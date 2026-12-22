import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ui = {
  level: document.getElementById("levelValue"),
  score: document.getElementById("scoreValue"),
  best: document.getElementById("bestValue"),
  timer: document.getElementById("timerValue"),
  fps: document.getElementById("fpsValue"),
  status: document.getElementById("statusText"),
};

const game = new Game(canvas, ui);
game.start();

document.querySelectorAll("#levelSelect button[data-level]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const lvl = Number(btn.dataset.level);
    game.selectLevel(lvl);
  });
});

const restartBtn = document.getElementById("restartBtn");
if (restartBtn) {
  restartBtn.addEventListener("click", () => game.restart());
}
