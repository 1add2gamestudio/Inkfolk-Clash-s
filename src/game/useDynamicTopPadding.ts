import { useEffect, useState } from 'react';

export interface ScreenInsetMetrics {
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  cssSafeTopPx: number;
  isStandalone: boolean;
}

const DYNAMIC_ISLAND_TOP_PX = 59;
const NOTCH_TOP_PX = 47;
const CLASSIC_IOS_STATUS_BAR_PX = 20;

// Known portrait logical heights for notched (non-Dynamic Island) iPhones
const NOTCH_SCREEN_HEIGHTS = new Set([812, 844, 896, 926]);
// Known portrait logical heights for Dynamic Island iPhones (14 Pro / 15 / 16 series)
const DYNAMIC_ISLAND_SCREEN_HEIGHTS = new Set([852, 874, 932, 956]);

function isIOSPhone(userAgent: string): boolean {
  return /iPhone|iPod/i.test(userAgent);
}

/**
 * Computes a dynamic top-padding clearance (in px) based on screen height and
 * runtime safe-area metrics so full-screen iOS WebViews / PWAs never collide
 * with the Dynamic Island or notch even when `env(safe-area-inset-top)` reports 0.
 */
export function computeDynamicTopPadding(metrics: ScreenInsetMetrics): number {
  const {
    screenWidth,
    screenHeight,
    viewportWidth,
    viewportHeight,
    userAgent,
    cssSafeTopPx,
    isStandalone,
  } = metrics;

  // Desktop / tablet framed shell (sm: breakpoint >= 640px) renders inside a centered phone frame
  if (viewportWidth >= 640) {
    return 0;
  }

  const measuredSafeTop = Number.isFinite(cssSafeTopPx) && cssSafeTopPx > 0 ? Math.round(cssSafeTopPx) : 0;

  // Only apply hardware-height fallback on portrait iOS phones
  if (!isIOSPhone(userAgent) || viewportHeight < viewportWidth) {
    return measuredSafeTop;
  }

  const logicalHeight = Math.round(Math.max(screenWidth, screenHeight));
  const logicalWidth = Math.round(Math.min(screenWidth, screenHeight));
  const aspectRatio = logicalWidth > 0 ? logicalHeight / logicalWidth : 0;

  // When running inside regular mobile Safari (not standalone/WKWebView), browser chrome
  // already occupies the top status/island region and shrinks visual viewport height.
  const browserChromeHeight = logicalHeight - viewportHeight;
  const isFullBleedViewport = isStandalone || browserChromeHeight < 60;

  if (!isFullBleedViewport) {
    return measuredSafeTop;
  }

  let fallbackTopPx = 0;

  if (
    DYNAMIC_ISLAND_SCREEN_HEIGHTS.has(logicalHeight) ||
    (logicalHeight >= 852 && !NOTCH_SCREEN_HEIGHTS.has(logicalHeight) && aspectRatio >= 1.95)
  ) {
    fallbackTopPx = DYNAMIC_ISLAND_TOP_PX;
  } else if (
    NOTCH_SCREEN_HEIGHTS.has(logicalHeight) ||
    (logicalHeight >= 812 && aspectRatio >= 1.95)
  ) {
    fallbackTopPx = NOTCH_TOP_PX;
  } else if (isStandalone && logicalHeight > 0) {
    fallbackTopPx = CLASSIC_IOS_STATUS_BAR_PX;
  }

  return Math.max(measuredSafeTop, fallbackTopPx);
}

function measureCssSafeTopPx(): number {
  if (typeof window === 'undefined' || typeof document === 'undefined' || !document.body) {
    return 0;
  }

  // Probe the real resolved pixel value of env(safe-area-inset-top)
  const probe = document.createElement('div');
  probe.style.position = 'fixed';
  probe.style.top = '0';
  probe.style.left = '0';
  probe.style.visibility = 'hidden';
  probe.style.pointerEvents = 'none';
  probe.style.paddingTop = 'env(safe-area-inset-top, 0px)';
  document.body.appendChild(probe);
  const parsed = Number.parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  document.body.removeChild(probe);
  return parsed;
}

function readCurrentMetrics(): ScreenInsetMetrics {
  if (typeof window === 'undefined') {
    return {
      screenWidth: 0,
      screenHeight: 0,
      viewportWidth: 1024,
      viewportHeight: 768,
      userAgent: '',
      cssSafeTopPx: 0,
      isStandalone: false,
    };
  }

  const nav = window.navigator as Navigator & { standalone?: boolean };
  const isStandalone =
    Boolean(nav.standalone) ||
    Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches) ||
    Boolean(window.matchMedia?.('(display-mode: fullscreen)')?.matches);

  const viewportWidth = window.visualViewport?.width ?? window.innerWidth;
  const viewportHeight = window.visualViewport?.height ?? window.innerHeight;

  return {
    screenWidth: window.screen?.width ?? viewportWidth,
    screenHeight: window.screen?.height ?? viewportHeight,
    viewportWidth,
    viewportHeight,
    userAgent: nav.userAgent ?? '',
    platform: nav.platform,
    maxTouchPoints: nav.maxTouchPoints,
    cssSafeTopPx: measureCssSafeTopPx(),
    isStandalone,
  };
}

/**
 * React hook that detects viewport/screen height and iOS Dynamic Island / notch geometry,
 * returning a dynamic top-padding pixel value and syncing `--dynamic-top-padding` on `:root`
 * to complement the existing `.safe-screen-*` / `.safe-modal-overlay` CSS classes.
 */
export function useDynamicTopPadding(): number {
  const [dynamicTopPadding, setDynamicTopPadding] = useState<number>(() =>
    computeDynamicTopPadding(readCurrentMetrics())
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      const next = computeDynamicTopPadding(readCurrentMetrics());
      setDynamicTopPadding((prev) => (prev === next ? prev : next));
      document.documentElement.style.setProperty('--dynamic-top-padding', `${next}px`);
    };

    update();

    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('orientationchange', update, { passive: true });
    window.visualViewport?.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  return dynamicTopPadding;
}
