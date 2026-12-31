import { Capacitor, registerPlugin } from '@capacitor/core';

/**
 * Native ads bridge (NbSDK / ExAdsFramework on iOS).
 *
 * Game code only talks to this module. On a native platform it calls the
 * Ads Capacitor plugin (ios/App/App/AdsPlugin.m), which forwards to the
 * NbSDK Objective-C API and reports back through callbacks.
 * On web `isNativeAdsAvailable()` is false and ad entry points stay hidden
 * (no simulation fallback: rewards must never be granted without a real ad).
 * Rewarded only - interstitials were removed (owner decision 2026-12-31)
 * and must not be re-added here without a new decision.
 */

export interface AdsPlugin {
  /** Resolves with rewarded=true only when the SDK reports the reward earned. */
  showRewarded(): Promise<{ rewarded: boolean; error?: string }>;
}

const Ads = registerPlugin<AdsPlugin>('Ads');

export function isNativeAdsAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function showNativeRewarded(): Promise<{ rewarded: boolean; error?: string }> {
  try {
    return await Ads.showRewarded();
  } catch (e) {
    return { rewarded: false, error: String(e) };
  }
}
