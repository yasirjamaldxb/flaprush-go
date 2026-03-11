import Phaser from "phaser";
import {
  BASE_PIPE_SPEED,
  BIRD_RADIUS,
  FLAP_VELOCITY,
  GAME_HEIGHT,
  GAME_WIDTH,
  GRAVITY,
  GROUND_HEIGHT,
  PIPE_GAP,
  PIPE_SPACING,
  PIPE_WIDTH,
  SKIN_COLORS,
} from "../gameConfig";
import { PipeManager } from "../components/PipeManager";
import { ScoreManager } from "../components/ScoreManager";
import { soundService } from "../services/soundService";
import { leaderboardService } from "../services/supabaseService";
import { storageService } from "../services/storageService";
import { createPixelText } from "../utils/pixelText";

export class PlayScene extends Phaser.Scene {
  constructor() {
    super("PlayScene");
  }

  create() {
    this.phase = "menu";
    this.mode = "classic";
    this.groundY = GAME_HEIGHT - GROUND_HEIGHT;
    this.birdVelocity = 0;
    this.wingPhase = 0;
    this.speedTier = 0;
    this.hasSubmittedScore = false;
    this.isCompactMobile = window.matchMedia("(max-width: 720px)").matches;

    this.scoreManager = new ScoreManager();
    this.randomFn = () => Math.random();
    this.skinIndex = this.getCurrentSkinIndex();

    this.createWorld();
    this.createHud();
    this.createMenuOverlay();
    this.createReadyOverlay();
    this.createGameOverOverlay();
    this.resetRunState();
    this.showMenu();

    this.input.on("pointerdown", () => {
      soundService.unlock();
      if (this.phase === "ready") {
        this.beginPlay();
        return;
      }
      if (this.phase === "playing") {
        this.handleFlap();
      }
    });

    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.spaceKey.on("down", () => {
      soundService.unlock();
      if (this.phase === "ready") {
        this.beginPlay();
        return;
      }
      if (this.phase === "playing") {
        this.handleFlap();
      }
    });

    const fKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
    fKey.on("down", () => {
      if (this.scale.isFullscreen) {
        this.scale.stopFullscreen();
      } else {
        this.scale.startFullscreen();
      }
    });
  }

  createWorld() {
    this.background = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, "background").setOrigin(0);
    this.cloudA = this.add.image(82, 104, "cloud").setAlpha(0.92).setScale(0.82);
    this.cloudB = this.add.image(GAME_WIDTH - 62, 146, "cloud").setScale(0.64).setAlpha(0.88);
    this.cloudC = this.add.image(GAME_WIDTH * 0.5, this.groundY - 174, "cloud-band").setAlpha(0.94).setScale(0.92);

    this.groundTop = this.add.tileSprite(0, this.groundY - 18, GAME_WIDTH, 18, "ground-top").setOrigin(0, 0);
    this.ground = this.add.tileSprite(0, this.groundY, GAME_WIDTH, GROUND_HEIGHT, "ground").setOrigin(0, 0);

    this.bird = this.add.container(110, 290);
    this.birdWing = this.add.image(-8, 8, `wing-${this.skinIndex}`).setDisplaySize(30, 23);
    this.birdBody = this.add.image(0, 0, `bird-${this.skinIndex}`).setDisplaySize(58, 48);
    this.bird.add([this.birdWing, this.birdBody]);

    this.pipeManager = new PipeManager(this, {
      gameWidth: GAME_WIDTH,
      groundY: this.groundY,
      pipeGap: PIPE_GAP,
      pipeWidth: PIPE_WIDTH,
      pipeSpacing: PIPE_SPACING,
      randomFn: this.randomFn,
    });
  }

  createHud() {
    this.scoreBox = this.add.image(GAME_WIDTH * 0.5, 48, "score-box").setDepth(20);
    this.scoreText = createPixelText(this, GAME_WIDTH * 0.5, 48, "0", {
      scale: 4,
      color: 0x34485d,
      shadowColor: 0xffffff,
      align: "center",
    });
    this.bestText = createPixelText(this, 12, 17, "BEST 0", {
      scale: 2,
      color: 0xffffff,
      shadowColor: 0x51749b,
      align: "left",
    });

    this.scoreText.container.setDepth(21);
    this.bestText.container.setDepth(21);
  }

  createMenuOverlay() {
    this.menuOverlay = this.add.container(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.5 + 8).setDepth(120);

    this.logoImage = this.add.image(0, -150, "logo");
    this.logoBird = this.add.image(118, -136, `bird-${this.skinIndex}`).setScale(0.34);
    this.startButton = this.createUiButton(0, 168, "start-button", () => this.showReadyPrompt());

    this.menuOverlay.add([this.logoImage, this.logoBird, this.startButton]);
  }

  createReadyOverlay() {
    this.readyOverlay = this.add.container(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.5 + 12).setDepth(118).setVisible(false);

    this.tapLabel = this.add.image(42, -2, "tap-badge");
    this.tapHand = this.add.image(-18, 24, "tap-hand").setScale(0.92);
    this.readyOverlay.add([this.tapHand, this.tapLabel]);

    this.readyTween = this.tweens.add({
      targets: this.readyOverlay,
      y: this.readyOverlay.y - 6,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
      paused: true,
    });
  }

  createGameOverOverlay() {
    this.gameOverOverlay = this.add.container(GAME_WIDTH * 0.5, GAME_HEIGHT * 0.5 + 4).setDepth(130).setVisible(false);

    this.gameOverTitle = this.add.image(0, -156, "game-over-title");
    this.scoreBoard = this.add.image(0, -22, "score-board");

    this.gameOverScoreValue = createPixelText(this, 0, -35, "0", {
      scale: 4,
      color: 0x2f2419,
      shadowColor: 0xfff7e8,
      align: "center",
    });
    this.gameOverBestValue = createPixelText(this, 0, 15, "0", {
      scale: 4,
      color: 0x2f2419,
      shadowColor: 0xfff7e8,
      align: "center",
    });

    this.gameOverStatus = this.add
      .text(0, 110, "", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 260 },
      })
      .setOrigin(0.5);

    this.playAgainButton = this.createUiButton(-68, 130, "play-button", () => this.showReadyPrompt());
    this.shareButton = this.createUiButton(74, 130, "share-button", () => this.shareScore());

    this.gameOverOverlay.add([
      this.gameOverTitle,
      this.scoreBoard,
      this.gameOverScoreValue.container,
      this.gameOverBestValue.container,
      this.playAgainButton,
      this.shareButton,
      this.gameOverStatus,
    ]);
  }

  createUiButton(x, y, textureKey, onClick) {
    const image = this.add.image(x, y, textureKey).setInteractive({ useHandCursor: true });
    image.on("pointerover", () => image.setScale(1.02));
    image.on("pointerout", () => image.setScale(1));
    image.on("pointerdown", () => {
      soundService.playFlap();
      onClick();
    });
    return image;
  }

  getCurrentSkinIndex() {
    return Math.max(0, ScoreManager.getUnlockedSkinCount(SKIN_COLORS.length) - 1);
  }

  showMenu() {
    this.phase = "menu";
    this.menuOverlay.setVisible(true);
    this.readyOverlay.setVisible(false);
    this.gameOverOverlay.setVisible(false);
    this.readyTween.pause();
    this.scoreBox.setVisible(false);
    this.scoreText.setVisible(false);
    this.bestText.setVisible(false);
    this.bird.setVisible(false);
  }

  showReadyPrompt() {
    this.resetRunState();
    this.phase = "ready";
    this.menuOverlay.setVisible(false);
    this.readyOverlay.setVisible(true);
    this.gameOverOverlay.setVisible(false);
    this.readyTween.play();
    this.scoreBox.setVisible(true);
    this.scoreText.setVisible(true);
    this.bestText.setVisible(false);
    this.bird.setVisible(true);
    this.bird.x = 108;
    this.bird.y = 266;
    this.bird.rotation = -0.18;
    this.birdVelocity = 0;
  }

  beginPlay() {
    if (this.phase !== "ready") {
      return;
    }

    this.phase = "playing";
    this.readyOverlay.setVisible(false);
    this.readyTween.pause();
    this.bestText.setVisible(true);
    this.handleFlap();
  }

  resetRunState() {
    this.skinIndex = this.getCurrentSkinIndex();
    this.birdBody.setTexture(`bird-${this.skinIndex}`);
    this.birdWing.setTexture(`wing-${this.skinIndex}`);
    this.logoBird.setTexture(`bird-${this.skinIndex}`);
    this.birdVelocity = 0;
    this.wingPhase = 0;
    this.speedTier = 0;
    this.hasSubmittedScore = false;
    this.scoreManager.reset();
    this.scoreText.setText("0");
    this.bestText.setText(`BEST ${this.scoreManager.getHighScore()}`);
    this.gameOverScoreValue.setText("0");
    this.gameOverBestValue.setText(String(this.scoreManager.getHighScore()));
    this.gameOverStatus.setText("");
    this.pipeManager.reset();
    this.bird.x = 108;
    this.bird.y = 266;
    this.bird.rotation = -0.18;
  }

  handleFlap() {
    if (this.phase !== "playing") {
      return;
    }

    this.birdVelocity = FLAP_VELOCITY;
    this.wingPhase += 1.8;
    soundService.playFlap();
  }

  update(_, delta) {
    const dt = delta / 1000;
    this.updateAmbient(dt);

    if (this.phase === "menu") {
      return;
    }

    if (this.phase === "ready") {
      this.bird.y = 266 + Math.sin(this.time.now * 0.006) * 7;
      this.bird.rotation = -0.18 + Math.sin(this.time.now * 0.006) * 0.03;
      this.updateWing(dt, true);
      return;
    }

    if (this.phase === "playing") {
      this.stepSimulation(dt);
      return;
    }

    if (this.phase === "dying") {
      this.stepDeath(dt);
    }
  }

  updateAmbient(dt) {
    this.cloudA.x += dt * 8;
    this.cloudB.x -= dt * 6;
    this.cloudC.x -= dt * 3;
    this.groundTop.tilePositionX += dt * (this.phase === "playing" ? this.getPipeSpeed() : 26);
    this.ground.tilePositionX += dt * (this.phase === "playing" ? this.getPipeSpeed() : 26);

    if (this.cloudA.x > GAME_WIDTH + 70) this.cloudA.x = -70;
    if (this.cloudB.x < -70) this.cloudB.x = GAME_WIDTH + 70;
    if (this.cloudC.x < -40) this.cloudC.x = GAME_WIDTH * 0.5 + 30;

    if (this.phase === "menu") {
      this.menuOverlay.y = GAME_HEIGHT * 0.5 + 8 + Math.sin(this.time.now * 0.004) * 3;
    }
  }

  updateWing(dt, idle = false) {
    this.wingPhase += dt * (idle ? 6 : 8 + Math.min(8, Math.abs(this.birdVelocity) * 0.018));
    const flapWave = Math.sin(this.wingPhase);
    this.birdWing.scaleY = 0.8 + Math.abs(flapWave) * 0.65;
    this.birdWing.angle = idle
      ? -10 + flapWave * 18
      : -25 + flapWave * 24 + Phaser.Math.Clamp(-this.birdVelocity / 45, -8, 8);
  }

  stepSimulation(dt) {
    this.birdVelocity += GRAVITY * dt;
    this.bird.y += this.birdVelocity * dt;
    this.bird.rotation = Phaser.Math.Clamp(this.birdVelocity / 740, -0.48, 1.02);
    this.updateWing(dt);

    const speed = this.getPipeSpeed();
    this.pipeManager.update(dt, speed);
    this.pipeManager.handlePassing(this.bird.x, () => this.onPipePassed());

    this.background.tilePositionX += speed * dt * 0.05;

    if (this.bird.y - BIRD_RADIUS <= 0) {
      this.triggerDeath();
      return;
    }

    if (this.bird.y + BIRD_RADIUS >= this.groundY) {
      this.bird.y = this.groundY - BIRD_RADIUS;
      this.triggerDeath(true);
      return;
    }

    if (this.pipeManager.checkCollision(this.getBirdRect())) {
      this.triggerDeath();
    }
  }

  stepDeath(dt) {
    this.birdVelocity += GRAVITY * dt;
    this.bird.y += this.birdVelocity * dt;
    this.bird.rotation = Phaser.Math.Clamp(this.birdVelocity / 500, -0.2, 1.45);
    this.updateWing(dt);

    if (this.bird.y + BIRD_RADIUS >= this.groundY) {
      this.bird.y = this.groundY - BIRD_RADIUS;
      this.bird.rotation = 1.45;
      this.phase = "gameover";
      this.showGameOverOverlay();
    }
  }

  triggerDeath(hitGround = false) {
    if (this.phase !== "playing") {
      return;
    }

    this.phase = hitGround ? "gameover" : "dying";
    this.birdVelocity = Math.max(this.birdVelocity, 80);

    if (hitGround) {
      this.showGameOverOverlay();
    }
  }

  showGameOverOverlay() {
    this.gameOverOverlay.setVisible(true);
    this.gameOverScoreValue.setText(String(this.scoreManager.getScore()));
    this.gameOverBestValue.setText(String(this.scoreManager.getHighScore()));
    this.submitScoreSilently();
  }

  async submitScoreSilently() {
    if (!leaderboardService.isEnabled() || this.hasSubmittedScore || this.scoreManager.getScore() <= 0) {
      return;
    }

    const savedName = storageService.getString(storageService.keys.playerName, "").trim();
    if (!savedName) {
      return;
    }

    const result = await leaderboardService.submitScore(savedName, this.scoreManager.getScore(), this.mode);
    if (result.ok) {
      this.hasSubmittedScore = true;
    }
  }

  async shareScore() {
    const score = this.scoreManager.getScore();
    const shareText = `I scored ${score} in FlapRush Go.`;
    const shareUrl = window.location.origin;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "FlapRush Go",
          text: shareText,
          url: shareUrl,
        });
        this.gameOverStatus.setText("Shared.");
        return;
      }

      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      this.gameOverStatus.setText("Link copied.");
    } catch {
      this.gameOverStatus.setText("Share unavailable.");
    }
  }

  getPipeSpeed() {
    return BASE_PIPE_SPEED + this.speedTier * 20;
  }

  getBirdRect() {
    return {
      x: this.bird.x - BIRD_RADIUS,
      y: this.bird.y - BIRD_RADIUS,
      width: BIRD_RADIUS * 2,
      height: BIRD_RADIUS * 2,
    };
  }

  onPipePassed() {
    const score = this.scoreManager.increment();
    this.scoreText.setText(String(score));
    this.bestText.setText(`BEST ${this.scoreManager.getHighScore()}`);

    const nextSpeedTier = Math.floor(score / 5);
    if (nextSpeedTier > this.speedTier) {
      this.speedTier = nextSpeedTier;
    }

    const nextSkinIndex = this.getCurrentSkinIndex();
    if (nextSkinIndex > this.skinIndex) {
      this.skinIndex = nextSkinIndex;
      this.birdBody.setTexture(`bird-${this.skinIndex}`);
      this.birdWing.setTexture(`wing-${this.skinIndex}`);
      this.logoBird.setTexture(`bird-${this.skinIndex}`);
    }
  }

  simulateAdvance(ms) {
    if (this.phase === "menu") {
      this.showReadyPrompt();
    }
    if (this.phase === "ready") {
      this.beginPlay();
    }

    const step = 1000 / 60;
    const loops = Math.max(1, Math.round(ms / step));
    for (let i = 0; i < loops; i += 1) {
      this.update(0, step);
      if (this.phase === "gameover") break;
    }
  }

  renderGameToText() {
    return JSON.stringify({
      scene: "play",
      coordinate_system: "origin top-left, +x right, +y down",
      phase: this.phase,
      score: this.scoreManager.getScore(),
      high_score: this.scoreManager.getHighScore(),
      bird: {
        x: Math.round(this.bird.x),
        y: Math.round(this.bird.y),
        velocity_y: Number(this.birdVelocity.toFixed(2)),
        radius: BIRD_RADIUS,
      },
      speed: this.phase === "playing" ? this.getPipeSpeed() : 0,
      ground_y: this.groundY,
      pipes: this.pipeManager.toDebugState(),
      game_over_visible: this.gameOverOverlay.visible,
    });
  }
}
