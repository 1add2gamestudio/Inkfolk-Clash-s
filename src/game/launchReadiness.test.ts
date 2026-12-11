import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_VERSION, MONETIZATION_ENABLED, STUDIO_NAME, SUPPORT_EMAIL } from './config';
import { AGES, STAGES } from './content';
import {
  createBattleState,
  evolveAgeInBattle,
  stepBattle,
  summonPlayerUnit,
  upgradeBaseInBattle,
  upgradeFoodInBattle,
} from './engine';
import { DEFAULT_SAVE, advanceTimelineSave, sanitizeSaveData } from './storage';

test('release config matches pure-offline v1.0.0 store declaration', () => {
  assert.equal(MONETIZATION_ENABLED, false);
  assert.equal(APP_VERSION, '1.0.0');
  assert.ok(STUDIO_NAME.trim().length > 0);
  assert.ok(SUPPORT_EMAIL.includes('@'));
});

test('sanitizeSaveData safely recovers from corrupted, null, out-of-range, or malformed payloads', () => {
  assert.deepEqual(sanitizeSaveData(null), DEFAULT_SAVE);
  assert.deepEqual(sanitizeSaveData('corrupted'), DEFAULT_SAVE);
  assert.deepEqual(sanitizeSaveData([1, 2, 3]), DEFAULT_SAVE);

  const sanitized = sanitizeSaveData({
    timeline: -5,
    highestUnlockedStageIdx: 999,
    coins: Number.NaN,
    foodLevel: 0,
    baseLevel: -10,
    allyAgeIndex: 42,
    soundEnabled: 'yes',
    hapticsEnabled: false,
    clearedStageIds: ['1-1', '1-1', 123, '', null, '1-2'],
    unlockedCgIds: ['victory_banner_dawn', 'victory_banner_dawn', 42],
  });

  assert.equal(sanitized.timeline, 1);
  assert.equal(sanitized.highestUnlockedStageIdx, 14);
  assert.equal(sanitized.coins, 0);
  assert.equal(sanitized.foodLevel, 1);
  assert.equal(sanitized.baseLevel, 1);
  assert.equal(sanitized.allyAgeIndex, 4);
  assert.equal(sanitized.soundEnabled, true);
  assert.equal(sanitized.hapticsEnabled, false);
  assert.deepEqual(sanitized.clearedStageIds, ['1-1', '1-2']);
  assert.deepEqual(sanitized.unlockedCgIds, ['victory_banner_dawn']);
});

test('20-minute continuous endurance simulation maintains strict entity bounds without leaks or crashes', () => {
  let save = { ...DEFAULT_SAVE };
  let stageIdx = 0;
  let state = createBattleState(STAGES[stageIdx], save);

  let totalSimulatedSec = 0;
  let battlesCompleted = 0;
  let peakUnits = 0;
  let peakParticles = 0;
  let peakProjectiles = 0;
  let peakPopups = 0;

  // Simulate 20 full minutes (1,200s) at 50ms fixed steps (24,000 ticks)
  for (let tick = 0; tick < 24000; tick++) {
    if (state.allyAgeIndex < AGES.length - 1 && state.coins >= AGES[state.allyAgeIndex].evolveCost) {
      evolveAgeInBattle(state);
    }
    if (state.foodLevel < 8) upgradeFoodInBattle(state);
    if (state.baseLevel < 6) upgradeBaseInBattle(state);

    if (state.food >= 42 && tick % 24 === 0) {
      summonPlayerUnit(state, 'heavy');
    } else if (state.food >= 20) {
      summonPlayerUnit(state, 'melee');
      summonPlayerUnit(state, 'ranged');
    } else if (state.food >= 8) {
      summonPlayerUnit(state, 'melee');
    }

    stepBattle(state, 0.05);
    totalSimulatedSec += 0.05;

    peakUnits = Math.max(peakUnits, state.units.length);
    peakParticles = Math.max(peakParticles, state.particles.length);
    peakProjectiles = Math.max(peakProjectiles, state.projectiles.length);
    peakPopups = Math.max(peakPopups, state.callouts.length);

    if (state.phase !== 'playing') {
      battlesCompleted++;
      save = {
        ...save,
        coins: state.coins,
        allyAgeIndex: state.allyAgeIndex,
        foodLevel: state.foodLevel,
        baseLevel: state.baseLevel,
      };
      if (state.phase === 'victory') {
        if (stageIdx >= STAGES.length - 1) {
          save = advanceTimelineSave(save);
          stageIdx = 0;
        } else {
          stageIdx++;
        }
      }
      state = createBattleState(STAGES[stageIdx], save);
    }
  }

  assert.ok(Math.round(totalSimulatedSec) >= 1200, 'completed full 20-minute endurance run');
  assert.ok(battlesCompleted >= 10, `expected >=10 battles completed in 20m, got ${battlesCompleted}`);
  assert.ok(peakUnits <= 190, `unit count stayed bounded, peak=${peakUnits}`);
  assert.ok(peakParticles <= 180, `particle pool stayed bounded, peak=${peakParticles}`);
  assert.ok(peakProjectiles <= 120, `projectiles stayed bounded, peak=${peakProjectiles}`);
  assert.ok(peakPopups <= 120, `damage/coin callouts stayed bounded, peak=${peakPopups}`);
});
