/**
 * MASTER MONETIZATION SWITCH
 *
 * true  = NbSDK ads on (iOS): rewarded double-coins + interstitial after a
 *         battle. Remove-ads IAP entry is NOT shown (see below).
 * false = no ad entry points at all (web / pre-ads build behaviour).
 *
 * Flipping this changes store declarations: with ads on, App Privacy /
 * age rating / privacy policy must declare third-party advertising + IDFA.
 */
export const MONETIZATION_ENABLED = true;

/**
 * REMOVE-ADS IAP SWITCH (shelved by owner 2026-12-29)
 * false = no Remove Ads entry anywhere; rewarded + interstitial still run.
 * Flip to true only after the IAP exists in App Store Connect
 * (Paid Apps agreement + bank/tax required first).
 */
export const REMOVE_ADS_IAP_ENABLED = false;

/** Minimum seconds between two interstitials (after-battle pacing). */
export const INTERSTITIAL_MIN_INTERVAL_MS = 60_000;

let lastInterstitialShownAt = 0;

/**
 * Whether an interstitial may show now. First battle-end of a session is
 * allowed; afterwards at most one per INTERSTITIAL_MIN_INTERVAL_MS.
 * `now` is injectable for tests.
 */
export function shouldShowInterstitial(now: number = Date.now()): boolean {
  if (!MONETIZATION_ENABLED) return false;
  return now - lastInterstitialShownAt >= INTERSTITIAL_MIN_INTERVAL_MS;
}

export function markInterstitialShown(now: number = Date.now()): void {
  lastInterstitialShownAt = now;
}
