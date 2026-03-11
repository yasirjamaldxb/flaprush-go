function toDateId(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0) || 1;
}

export class DailyChallenge {
  constructor(date = new Date()) {
    this.dayId = toDateId(date);
    this.seed = hashString(this.dayId);
  }

  nextFloat() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  between(min, max) {
    return min + (max - min) * this.nextFloat();
  }

  static getTodayId() {
    return toDateId(new Date());
  }

  static createRandomizer(mode) {
    if (mode !== "daily") {
      return () => Math.random();
    }

    const challenge = new DailyChallenge();
    return () => challenge.nextFloat();
  }
}
