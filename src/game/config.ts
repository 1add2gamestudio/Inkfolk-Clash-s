/**
 * Centralized release configuration flags for Inkfolk Clash.
 *
 * MONETIZATION_ENABLED controls all ad placements and IAP UI entry points.
 * Keep `false` until real native Ad SDK (e.g. AdMob / LevelPlay) and real
 * StoreKit / Google Play Billing (with Restore Purchases & receipt recovery)
 * are integrated and verified on device.
 */
export const MONETIZATION_ENABLED = false;

export const APP_VERSION = '1.0.0';
export const STUDIO_NAME = '1add2 Game Studio';
export const SUPPORT_EMAIL = 'support@1add2gamestudio.com';

/**
 * Enable URL debug helpers (?autostart=1, ?freeze=1) strictly in development builds.
 */
export const DEV_URL_TOOLS_ENABLED = Boolean(
  typeof import.meta !== 'undefined' && import.meta.env?.DEV
);
