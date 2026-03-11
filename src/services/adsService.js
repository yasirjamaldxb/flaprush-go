import { storageService } from "./storageService";

const ENABLE_AD_PLACEHOLDERS = import.meta.env.VITE_ENABLE_AD_PLACEHOLDERS === "true";

class AdsService {
  isRemoveAdsPurchased() {
    return storageService.getBoolean(storageService.keys.removeAds, false);
  }

  setRemoveAdsPurchased(value) {
    storageService.setBoolean(storageService.keys.removeAds, value);
  }

  supportsInterstitial() {
    return ENABLE_AD_PLACEHOLDERS && !this.isRemoveAdsPurchased();
  }

  supportsRewarded() {
    return ENABLE_AD_PLACEHOLDERS && !this.isRemoveAdsPurchased();
  }

  async showInterstitial(context = "generic") {
    if (!this.supportsInterstitial()) {
      return { shown: false, reason: this.isRemoveAdsPurchased() ? "ads_removed" : "disabled" };
    }

    console.info(`[ads-placeholder] interstitial shown for ${context}`);
    await sleep(250);
    return { shown: true };
  }

  async showRewarded(onReward) {
    if (!this.supportsRewarded()) {
      return { shown: false, rewarded: false, reason: this.isRemoveAdsPurchased() ? "ads_removed" : "disabled" };
    }

    console.info("[ads-placeholder] rewarded ad requested");
    await sleep(850);
    if (typeof onReward === "function") {
      onReward();
    }
    return { shown: true, rewarded: true };
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const adsService = new AdsService();
