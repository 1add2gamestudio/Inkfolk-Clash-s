import type { SaveData } from './types';

const SAVE_KEY = 'inkfolk_clash_save_v1';

export const DEFAULT_SAVE: SaveData = {
  timeline: 1,
  highestUnlockedStageIdx: 0,
  clearedStageIds: [],
  coins: 0,
  foodLevel: 1,
  baseLevel: 1,
  allyAgeIndex: 0,
  soundEnabled: true,
  hapticsEnabled: true,
  adsRemoved: false,
  seenGroupTip: false,
  unlockedCgIds: [],
  claimedAchievementIds: [],
};

export function sanitizeSaveData(rawValue: unknown): SaveData {
  if (!rawValue || typeof rawValue !== 'object' || Array.isArray(rawValue)) {
    return { ...DEFAULT_SAVE };
  }
  const parsed = rawValue as Partial<SaveData>;
  const clampInt = (val: unknown, fallback: number, min: number, max?: number): number => {
    const n = Math.floor(Number(val));
    if (!Number.isFinite(n)) return fallback;
    const lower = Math.max(min, n);
    return max !== undefined ? Math.min(max, lower) : lower;
  };
  const cleanStringList = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    const unique = new Set<string>();
    for (const item of val) {
      if (typeof item === 'string' && item.trim().length > 0) {
        unique.add(item);
      }
    }
    return Array.from(unique);
  };

  return {
    ...DEFAULT_SAVE,
    timeline: clampInt(parsed.timeline, 1, 1, 999),
    highestUnlockedStageIdx: clampInt(parsed.highestUnlockedStageIdx, 0, 0, 14),
    coins: clampInt(parsed.coins, 0, 0, 9999999),
    foodLevel: clampInt(parsed.foodLevel, 1, 1, 99),
    baseLevel: clampInt(parsed.baseLevel, 1, 1, 99),
    allyAgeIndex: clampInt(parsed.allyAgeIndex, 0, 0, 4),
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : true,
    adsRemoved: typeof parsed.adsRemoved === 'boolean' ? parsed.adsRemoved : false,
    seenGroupTip: typeof parsed.seenGroupTip === 'boolean' ? parsed.seenGroupTip : false,
    clearedStageIds: cleanStringList(parsed.clearedStageIds),
    unlockedCgIds: cleanStringList(parsed.unlockedCgIds),
    claimedAchievementIds: cleanStringList(parsed.claimedAchievementIds),
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    return sanitizeSaveData(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function advanceTimelineSave(save: SaveData): SaveData {
  return {
    ...save,
    timeline: Math.max(1, save.timeline || 1) + 1,
    highestUnlockedStageIdx: 0,
    clearedStageIds: [],
    foodLevel: 1,
    baseLevel: 1,
    allyAgeIndex: 0,
  };
}

export function writeSaveData(save: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearSaveData(): SaveData {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return { ...DEFAULT_SAVE };
}
