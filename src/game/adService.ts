/**
 * MASTER MONETIZATION SWITCH
 *
 * true  = NbSDK ads on (iOS): rewarded double-coins + defeat retry
 *         with bonus starting Food only.
 *         Interstitials removed by owner decision (2026-12-31):
 *         no interstitial is ever shown. Remove-ads IAP entry is
 *         NOT shown (see below).
 * false = no ad entry points at all (web / pre-ads build behaviour).
 *
 * Flipping this changes store declarations: with ads on, App Privacy /
 * age rating / privacy policy must declare third-party advertising + IDFA.
 */
export const MONETIZATION_ENABLED = true;

/**
 * REMOVE-ADS IAP SWITCH (shelved by owner 2026-12-29)
 * false = no Remove Ads entry anywhere; rewarded ads still run.
 * Flip to true only after the IAP exists in App Store Connect
 * (Paid Apps agreement + bank/tax required first).
 */
export const REMOVE_ADS_IAP_ENABLED = false;
