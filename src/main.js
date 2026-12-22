import { Game } from "./game.js";

const canvas = document.getElementById("gameCanvas");
const ui = {
  score: document.getElementById("scoreValue"),
  fps: document.getElementById("fpsValue"),
  status: document.getElementById("statusText"),
};

const game = new Game(canvas, ui);
game.start();
