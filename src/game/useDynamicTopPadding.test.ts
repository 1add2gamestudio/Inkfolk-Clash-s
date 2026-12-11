import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDynamicTopPadding } from './useDynamicTopPadding';

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36';

test('detects Dynamic Island clearance (59px) on iPhone 15 Pro / 16 Pro Max full-screen viewports', () => {
  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 393,
      screenHeight: 852,
      viewportWidth: 393,
      viewportHeight: 852,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 0,
      isStandalone: true,
    }),
    59
  );

  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 440,
      screenHeight: 956,
      viewportWidth: 440,
      viewportHeight: 956,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 0,
      isStandalone: false, // full-bleed WKWebView where viewport matches screen
    }),
    59
  );
});

test('detects notch clearance (47px) on iPhone X / 13 / 14 full-screen viewports', () => {
  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 390,
      screenHeight: 844,
      viewportWidth: 390,
      viewportHeight: 844,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 0,
      isStandalone: true,
    }),
    47
  );

  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 375,
      screenHeight: 812,
      viewportWidth: 375,
      viewportHeight: 812,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 0,
      isStandalone: true,
    }),
    47
  );
});

test('avoids double-padding when Safari chrome occupies top or env(safe-area-inset-top) is already active', () => {
  // Regular Safari tab on iPhone 15 Pro: viewport is significantly shorter than screenHeight
  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 393,
      screenHeight: 852,
      viewportWidth: 393,
      viewportHeight: 718,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 0,
      isStandalone: false,
    }),
    0
  );

  // Full-screen iPhone 16 Pro where CSS env(safe-area-inset-top) already reports 62px
  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 402,
      screenHeight: 874,
      viewportWidth: 402,
      viewportHeight: 874,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 62,
      isStandalone: true,
    }),
    62
  );
});

test('returns 0 on desktop/tablet framed layouts and standard Android browsers without safe-area inset', () => {
  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 1440,
      screenHeight: 900,
      viewportWidth: 1280,
      viewportHeight: 800,
      userAgent: IPHONE_UA,
      cssSafeTopPx: 59,
      isStandalone: true,
    }),
    0
  );

  assert.equal(
    computeDynamicTopPadding({
      screenWidth: 412,
      screenHeight: 915,
      viewportWidth: 412,
      viewportHeight: 915,
      userAgent: ANDROID_UA,
      cssSafeTopPx: 0,
      isStandalone: true,
    }),
    0
  );
});
