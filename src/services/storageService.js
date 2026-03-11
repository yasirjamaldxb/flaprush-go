const STORAGE_KEYS = {
  highScore: "tapbird-high-score",
  selectedSkin: "tapbird-selected-skin",
  removeAds: "tapbird-remove-ads",
  playerName: "tapbird-player-name",
};

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage failures in private modes.
  }
}

export const storageService = {
  getNumber(key, fallback = 0) {
    const raw = readRaw(key);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  },

  getString(key, fallback = "") {
    const raw = readRaw(key);
    return raw ?? fallback;
  },

  getBoolean(key, fallback = false) {
    const raw = readRaw(key);
    if (raw === "1") return true;
    if (raw === "0") return false;
    return fallback;
  },

  setNumber(key, value) {
    writeRaw(key, String(value));
  },

  setString(key, value) {
    writeRaw(key, value);
  },

  setBoolean(key, value) {
    writeRaw(key, value ? "1" : "0");
  },

  keys: STORAGE_KEYS,
};
