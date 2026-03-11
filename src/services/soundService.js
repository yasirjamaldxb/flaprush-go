class SoundService {
  constructor() {
    this.context = null;
  }

  unlock() {
    if (!this.context) {
      this.context = new window.AudioContext();
    }

    if (this.context.state === "suspended") {
      this.context.resume();
    }
  }

  playFlap() {
    this.unlock();
    this.playTone(880, "triangle", 0.08, 0.05);
  }

  playHit() {
    this.unlock();
    this.playTone(130, "square", 0.2, 0.07);
  }

  playTone(frequency, type, duration, volume) {
    if (!this.context) {
      return;
    }

    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(60, frequency * 0.68), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gain);
    gain.connect(this.context.destination);

    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }
}

export const soundService = new SoundService();
