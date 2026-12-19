/**
 * CrazyGames SDK v3 Wrapper with safe local/offline fallback.
 * Ready for CrazyGames QA & monetization (midgame + rewarded ads, gameplayStart/Stop, happytime).
 */
class CrazyGamesService {
  constructor() {
    this.initialized = false;
    this.sdkAvailable = false;
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    try {
      if (window.CrazyGames?.SDK) {
        await window.CrazyGames.SDK.init();
        this.sdkAvailable = true;
      }
    } catch {
      this.sdkAvailable = false;
    }
  }

  gameplayStart() {
    try {
      if (this.sdkAvailable) {
        window.CrazyGames.SDK.game.gameplayStart();
      }
    } catch {
      // ignore in local mode
    }
  }

  gameplayStop() {
    try {
      if (this.sdkAvailable) {
        window.CrazyGames.SDK.game.gameplayStop();
      }
    } catch {
      // ignore in local mode
    }
  }

  happytime() {
    try {
      if (this.sdkAvailable) {
        window.CrazyGames.SDK.game.happytime();
      }
    } catch {
      // ignore in local mode
    }
  }

  /**
   * Request a 'midgame' or 'rewarded' ad.
   * Returns true if reward/ad completed (in local dev mode, simulates a quick ad).
   */
  async requestAd(type = 'rewarded', onPauseGame, onResumeGame) {
    onPauseGame?.();
    if (!this.sdkAvailable) {
      // Local preview simulation so you can test rewarded flow before uploading
      await new Promise((r) => setTimeout(r, 600));
      onResumeGame?.();
      return true;
    }

    return new Promise((resolve) => {
      try {
        window.CrazyGames.SDK.ad.requestAd(type, {
          adStarted: () => {
            onPauseGame?.();
          },
          adFinished: () => {
            onResumeGame?.();
            resolve(true);
          },
          adError: () => {
            onResumeGame?.();
            resolve(false);
          },
        });
      } catch {
        onResumeGame?.();
        resolve(false);
      }
    });
  }
}

export const crazyGames = new CrazyGamesService();
