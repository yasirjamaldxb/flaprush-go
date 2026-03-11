import Phaser from "phaser";
import { adsService } from "../services/adsService";
import { storageService } from "../services/storageService";
import { leaderboardService } from "../services/supabaseService";
import { soundService } from "../services/soundService";

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super("GameOverScene");
  }

  async create(data) {
    this.score = data.score ?? 0;
    this.highScore = data.highScore ?? 0;
    this.skinIndex = data.skinIndex ?? 0;
    this.hasSubmittedScore = false;

    await adsService.showInterstitial("game_over");

    const { width, height } = this.scale;
    this.add.tileSprite(0, 0, width, height, "background").setOrigin(0);
    this.add.image(64, 126, "cloud").setAlpha(0.52);
    this.add.image(width - 64, 198, "cloud").setScale(0.78).setAlpha(0.44);

    const panel = this.add
      .rectangle(width * 0.5, height * 0.52, width - 20, height - 100, 0x1b6ab1, 0.28)
      .setStrokeStyle(2, 0xcfeeff, 0.3);
    this.add.rectangle(panel.x, panel.y - panel.height * 0.45, panel.width - 10, 16, 0xffffff, 0.07);

    this.add
      .text(width * 0.5, 72, "FlapRush Go", {
        fontFamily: "Sora, Manrope, sans-serif",
        fontSize: "46px",
        color: "#ffffff",
        fontStyle: "800",
        stroke: "#1c4f86",
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.add
      .text(width * 0.5, 118, "Nice try", {
        fontFamily: "Manrope, sans-serif",
        fontSize: "20px",
        color: "#ebf8ff",
      })
      .setOrigin(0.5);

    this.add
      .text(width * 0.5, 158, `Score: ${this.score}`, {
        fontFamily: "Sora, Manrope, sans-serif",
        fontSize: "31px",
        color: "#ffe7a8",
        fontStyle: "700",
      })
      .setOrigin(0.5);

    this.add
      .text(width * 0.5, 192, `Best Score: ${this.highScore}`, {
        fontFamily: "Manrope, sans-serif",
        fontSize: "21px",
        color: "#ffffff",
      })
      .setOrigin(0.5);

    this.add
      .text(width * 0.5, 220, "Your score will be sent automatically once we know your name.", {
        fontFamily: "Manrope, sans-serif",
        fontSize: "15px",
        color: "#d6f0ff",
        wordWrap: { width: width - 50 },
        align: "center",
      })
      .setOrigin(0.5);

    this.createButton(width * 0.5, 278, "Restart", () => this.restartRun(), 0x00ad78, 0x018461);
    this.createButton(width * 0.5, 324, "Main Menu", () => this.scene.start("BootScene"), 0x2e65cf, 0x204fa9);

    this.rewardedButton = null;
    if (adsService.supportsRewarded()) {
      this.rewardedButton = this.createButton(
        width * 0.5,
        370,
        "Continue with Ad",
        () => this.useRewardedPlaceholder(),
        0xb07a2d,
        0x8f601f,
      );
    }

    this.statusText = this.add
      .text(width * 0.5, adsService.supportsRewarded() ? 426 : 382, "", {
        fontFamily: "Manrope, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        wordWrap: { width: width - 46 },
        align: "center",
      })
      .setOrigin(0.5);

    this.leaderboardTitle = this.add
      .text(width * 0.5, adsService.supportsRewarded() ? 474 : 430, "Leaderboard", {
        fontFamily: "Sora, Manrope, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        fontStyle: "700",
      })
      .setOrigin(0.5);

    this.leaderboardText = this.add
      .text(width * 0.5, adsService.supportsRewarded() ? 498 : 454, "Loading...", {
        fontFamily: "JetBrains Mono, Consolas, monospace",
        fontSize: "12px",
        color: "#ecf8ff",
        align: "center",
      })
      .setOrigin(0.5, 0);

    await this.refreshLeaderboard();
    await this.submitScoreIfPossible();

    const space = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    space.on("down", () => this.restartRun());
  }

  restartRun() {
    soundService.playFlap();
    this.scene.start("PlayScene", {
      mode: "classic",
      skinIndex: this.skinIndex,
    });
  }

  createButton(x, y, label, onClick, topColor, bottomColor) {
    const width = Math.min(324, this.scale.width - 34);
    const container = this.add.container(x, y);

    const shadow = this.add.rectangle(0, 4, width, 38, 0x041224, 0.35);
    const base = this.add.rectangle(0, 0, width, 36, bottomColor, 0.98).setStrokeStyle(2, 0xffffff, 0.33);
    const top = this.add.rectangle(0, -8, width - 4, 14, topColor, 0.8);
    const text = this.add
      .text(0, 1, label, {
        fontFamily: "Sora, Manrope, sans-serif",
        fontSize: "17px",
        color: "#ffffff",
        fontStyle: "700",
      })
      .setOrigin(0.5);

    container.add([shadow, base, top, text]);
    container.setData("label", text);

    base.setInteractive({ useHandCursor: true });
    base.on("pointerover", () => container.setScale(1.014));
    base.on("pointerout", () => container.setScale(1));
    base.on("pointerdown", () => onClick());

    return container;
  }

  async useRewardedPlaceholder() {
    this.statusText.setText("Showing rewarded ad placeholder...");
    await adsService.showRewarded(() => {
      this.statusText.setText("Reward granted placeholder: instant retry available.");
    });
  }

  async submitScoreIfPossible() {
    if (this.hasSubmittedScore || this.score <= 0) {
      return;
    }

    if (!leaderboardService.isEnabled()) {
      this.statusText.setText("Leaderboard is offline right now, but your best score is still saved here.");
      return;
    }

    const savedName = storageService.getString(storageService.keys.playerName, "").trim();
    const promptValue = savedName || window.prompt("What should we call you on the FlapRush Go leaderboard?", "") || "";
    const name = promptValue.trim().slice(0, 16);

    if (!name) {
      this.statusText.setText("We will ask for your name next time and send your score automatically.");
      return;
    }

    storageService.setString(storageService.keys.playerName, name);
    this.statusText.setText(`Submitting ${name}'s score...`);

    const result = await leaderboardService.submitScore(name, this.score, "classic");
    if (!result.ok) {
      this.statusText.setText(`Submit failed: ${result.error}`);
      return;
    }

    this.hasSubmittedScore = true;
    this.statusText.setText(`Score sent for ${name}.`);
    await this.refreshLeaderboard();
  }

  async refreshLeaderboard() {
    if (!leaderboardService.isEnabled()) {
      this.leaderboardTitle.setText("Leaderboard");
      this.leaderboardText.setText("No backend configured.\nTop score is saved locally.");
      return;
    }

    const result = await leaderboardService.fetchTopScores(8);
    if (!result.ok) {
      this.leaderboardText.setText(`Error loading leaderboard:\n${result.error}`);
      return;
    }

    if (result.scores.length === 0) {
      this.leaderboardText.setText("No scores yet. Yours can be first.");
      return;
    }

    const lines = result.scores.map((row, index) => {
      return `${String(index + 1).padStart(2, "0")}. ${String(row.player_name).padEnd(10, " ")} ${String(row.score).padStart(3, " ")}`;
    });

    this.leaderboardText.setText(lines.join("\n"));
  }

  renderGameToText() {
    return JSON.stringify({
      scene: "game_over",
      coordinate_system: "origin top-left, +x right, +y down",
      score: this.score,
      high_score: this.highScore,
      leaderboard_enabled: leaderboardService.isEnabled(),
      rewarded_ads_enabled: adsService.supportsRewarded(),
    });
  }
}
