import { storageService } from "../services/storageService";

export class ScoreManager {
  constructor() {
    this.score = 0;
    this.highScore = ScoreManager.getHighScore();
  }

  reset() {
    this.score = 0;
  }

  increment() {
    this.score += 1;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      ScoreManager.setHighScore(this.highScore);
    }
    return this.score;
  }

  getScore() {
    return this.score;
  }

  getHighScore() {
    return this.highScore;
  }

  static getHighScore() {
    return storageService.getNumber(storageService.keys.highScore, 0);
  }

  static setHighScore(value) {
    storageService.setNumber(storageService.keys.highScore, Math.max(0, value));
  }

  static getUnlockedSkinCount(totalSkins) {
    const unlocked = Math.floor(ScoreManager.getHighScore() / 10) + 1;
    return Math.max(1, Math.min(totalSkins, unlocked));
  }

  static getSelectedSkin(unlockedSkins) {
    const stored = storageService.getNumber(storageService.keys.selectedSkin, 0);
    return Math.max(0, Math.min(unlockedSkins - 1, stored));
  }

  static setSelectedSkin(index) {
    storageService.setNumber(storageService.keys.selectedSkin, Math.max(0, index));
  }
}
