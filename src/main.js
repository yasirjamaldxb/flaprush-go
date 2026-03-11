import Phaser from "phaser";
import "./styles.css";
import { GAME_HEIGHT, GAME_WIDTH } from "./gameConfig";
import { BootScene } from "./scenes/BootScene";
import { PlayScene } from "./scenes/PlayScene";

const search = new URLSearchParams(window.location.search);
const forceCanvas = search.get("renderer") === "canvas" || navigator.webdriver === true;

function syncAppHeight() {
  document.documentElement.style.setProperty("--app-height", `${window.innerHeight}px`);
}

syncAppHeight();
window.addEventListener("resize", syncAppHeight);
window.addEventListener("orientationchange", syncAppHeight);

const config = {
  type: forceCanvas ? Phaser.CANVAS : Phaser.AUTO,
  parent: "app",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#4ab8ff",
  scene: [BootScene, PlayScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  dom: {
    createContainer: true,
  },
  render: {
    antialias: true,
    roundPixels: false,
  },
};

const game = new Phaser.Game(config);

function safeSceneState() {
  const play = game.scene.getScene("PlayScene");
  if (play && play.scene && play.scene.isActive() && typeof play.renderGameToText === "function") {
    return play.renderGameToText();
  }

  const boot = game.scene.getScene("BootScene");
  if (boot && boot.scene && boot.scene.isActive() && typeof boot.renderGameToText === "function") {
    return boot.renderGameToText();
  }

  return JSON.stringify({ scene: "loading" });
}

window.render_game_to_text = () => safeSceneState();
window.advanceTime = (ms) => {
  const play = game.scene.getScene("PlayScene");
  if (play && play.scene && play.scene.isActive() && typeof play.simulateAdvance === "function") {
    play.simulateAdvance(ms);
  }
};

