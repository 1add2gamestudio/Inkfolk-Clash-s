import { useState } from 'react';
import {
  AGES,
  STAGES,
  computeAllyBaseMaxHp,
  computeFoodRate,
  getBaseUpgradeCost,
  getFoodUpgradeCost,
  getTimelineAllyMult,
  getTimelineEnemyMult,
} from '../../game/content';
import { APP_VERSION, STUDIO_NAME, SUPPORT_EMAIL } from '../../game/config';
import type { SaveData } from '../../game/types';
import { FlorinCoinIcon } from './GameIcons';
import {
  BookOpen,
  Check,
  ChevronLeft,
  FileText,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const cardStyle = {
  backgroundColor: '#F9F3E6',
  color: '#3A2B23',
  border: '2px solid #3A2B23',
  boxShadow: '0 4px 0 #3A2B23',
};

export function ChaptersModal({
  save,
  selectedStageIdx,
  onSelectStage,
  onAdvanceTimeline,
  onClose,
}: {
  save: SaveData;
  selectedStageIdx: number;
  onSelectStage: (idx: number) => void;
  onAdvanceTimeline?: () => void;
  onClose: () => void;
}) {
  const chapters = [1, 2, 3, 4, 5];
  const timeline = Math.max(1, save.timeline || 1);
  const canShiftTimeline = save.clearedStageIds.includes('5-3') && Boolean(onAdvanceTimeline);

  return (
    <div
      className="absolute inset-0 z-40 bg-[#231914]/65 flex items-center justify-center safe-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Select Chapter and Battle"
    >
      <div className="w-full max-h-full flex flex-col rounded-xl p-3.5" style={cardStyle}>
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#3A2B23]/20">
          <div>
            <h2 className="font-display-serif text-lg font-extrabold leading-tight">
              Valley Chapters · Timeline {timeline}
            </h2>
            <p className="text-[11px] text-[#7D6A5C]">
              Cleared {save.clearedStageIds.length} / {STAGES.length} battles
              {timeline > 1
                ? ` · Vanguard ×${getTimelineAllyMult(timeline)} · Enemy ×${getTimelineEnemyMult(timeline)}`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chapters"
            className="w-8 h-8 rounded-lg border-2 border-[#3A2B23] bg-[#EFE5D1] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-2 overflow-y-auto space-y-2 pr-0.5">
          {chapters.map((ch) => {
            const chapterStages = STAGES.map((s, idx) => ({ s, idx })).filter(
              (item) => item.s.chapter === ch
            );
            const age = AGES[ch - 1];
            return (
              <div
                key={ch}
                className="p-2 rounded-lg border border-[#3A2B23]/25 bg-[#F2E9D5]"
              >
                <div className="flex items-baseline justify-between gap-2 mb-1.5">
                  <span className="font-display-serif text-xs font-bold">
                    Ch.{ch} · {age.name}
                  </span>
                  <span className="text-[10px] font-semibold text-[#7D6A5C]">
                    3 Battles
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {chapterStages.map(({ s, idx }) => {
                    const unlocked = idx <= save.highestUnlockedStageIdx;
                    const cleared = save.clearedStageIds.includes(s.id);
                    const isCurrent = idx === selectedStageIdx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectStage(idx)}
                        className={`py-1.5 px-1 rounded-lg border-2 text-center transition-transform active:translate-y-0.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                          isCurrent
                            ? 'bg-[#C98A2C] text-[#FFFDF7] border-[#3A2B23]'
                            : cleared
                              ? 'bg-[#E1ECE8] text-[#2E6F7E] border-[#2E6F7E]'
                              : 'bg-[#F9F3E6] text-[#3A2B23] border-[#3A2B23]'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1 text-[11px] font-extrabold font-mono-num">
                          {!unlocked ? (
                            <Lock className="w-2.5 h-2.5" />
                          ) : cleared ? (
                            <Check className="w-2.5 h-2.5" />
                          ) : null}
                          <span>{s.id}</span>
                        </div>
                        <div className="mt-0.5 text-[9.5px] font-semibold truncate">
                          {s.title}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {canShiftTimeline && onAdvanceTimeline && (
            <div className="p-2.5 rounded-lg border-2 border-[#2E6F7E] bg-[#E1ECE8] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#2E6F7E]">
                  Timeline {timeline + 1} Ready
                </div>
                <p className="text-[10px] text-[#4C6268] leading-snug">
                  Resets chapters & era · Keeps coins & CGs · +42% Vanguard & +45% Coins
                </p>
              </div>
              <button
                type="button"
                data-testid="advance-timeline-chapters"
                onClick={onAdvanceTimeline}
                className="px-2.5 py-1.5 rounded-lg border-2 border-[#3A2B23] bg-[#C98A2C] text-[#FFFDF7] text-[11px] font-extrabold shrink-0 cursor-pointer"
              >
                Timeline {timeline + 1}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function UpgradesModal({
  save,
  onUpgradeFood,
  onUpgradeBase,
  onEvolveAge,
  onClose,
}: {
  save: SaveData;
  onUpgradeFood: () => void;
  onUpgradeBase: () => void;
  onEvolveAge: () => void;
  onClose: () => void;
}) {
  const timeline = Math.max(1, save.timeline || 1);
  const foodCost = getFoodUpgradeCost(save.foodLevel);
  const baseCost = getBaseUpgradeCost(save.baseLevel);
  const currentAge = AGES[save.allyAgeIndex];
  const nextAge = AGES[save.allyAgeIndex + 1];
  const foodRate = computeFoodRate(STAGES[0].baseFoodRate, save.foodLevel);
  const baseHp = computeAllyBaseMaxHp(save.baseLevel, save.allyAgeIndex, timeline);
  const nextBaseHp = computeAllyBaseMaxHp(save.baseLevel + 1, save.allyAgeIndex, timeline);

  return (
    <div
      className="absolute inset-0 z-40 bg-[#231914]/65 flex items-center justify-center safe-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Tribe Upgrades"
    >
      <div className="w-full max-h-full overflow-y-auto rounded-xl p-4 space-y-3" style={cardStyle}>
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#3A2B23]/20">
          <div>
            <h2 className="font-display-serif text-xl font-extrabold">Tribe Workshop</h2>
            <p className="text-xs text-[#7D6A5C]">
              Timeline {timeline} · {currentAge.eraTag}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-sm font-extrabold font-mono-num">
              <FlorinCoinIcon />
              {save.coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close upgrades"
              className="w-9 h-9 rounded-lg border-2 border-[#3A2B23] bg-[#EFE5D1] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Food Production Upgrade */}
        <div className="p-3 rounded-lg border border-[#3A2B23]/30 bg-[#F2E9D5] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <TrendingUp className="w-4 h-4 text-[#2E6F7E]" />
              <span>Food Speed Lv.{save.foodLevel}</span>
            </div>
            <p className="text-xs text-[#7D6A5C] font-mono-num mt-0.5">
              +{foodRate}/s → +{(foodRate + 0.14).toFixed(2)}/s
            </p>
          </div>
          <button
            type="button"
            disabled={save.coins < foodCost}
            onClick={onUpgradeFood}
            className="px-3 py-2 rounded-lg border-2 border-[#3A2B23] bg-[#C98A2C] text-[#FFFDF7] text-xs font-extrabold font-mono-num flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <FlorinCoinIcon className="w-3.5 h-3.5" />
            <span>{foodCost}</span>
          </button>
        </div>

        {/* Base Health Upgrade */}
        <div className="p-3 rounded-lg border border-[#3A2B23]/30 bg-[#F2E9D5] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Shield className="w-4 h-4 text-[#2E6F7E]" />
              <span>Base Health Lv.{save.baseLevel}</span>
            </div>
            <p className="text-xs text-[#7D6A5C] font-mono-num mt-0.5">
              {baseHp} HP → {nextBaseHp} HP
            </p>
          </div>
          <button
            type="button"
            disabled={save.coins < baseCost}
            onClick={onUpgradeBase}
            className="px-3 py-2 rounded-lg border-2 border-[#3A2B23] bg-[#C98A2C] text-[#FFFDF7] text-xs font-extrabold font-mono-num flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <FlorinCoinIcon className="w-3.5 h-3.5" />
            <span>{baseCost}</span>
          </button>
        </div>

        {/* Age Evolution */}
        <div className="p-3 rounded-lg border-2 border-[#2E6F7E]/50 bg-[#E6EFF0] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-[#2E6F7E]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {nextAge ? `Evolve: ${nextAge.name}` : 'Max Age Reached'}
              </span>
            </div>
            <p className="text-xs text-[#546A70] mt-0.5">
              {nextAge
                ? `Unlocks ${nextAge.units.melee.name}, ${nextAge.units.ranged.name} & ${nextAge.units.heavy.name}`
                : 'Starlight Kin unlocked'}
            </p>
          </div>
          {nextAge && (
            <button
              type="button"
              disabled={save.coins < currentAge.evolveCost}
              onClick={onEvolveAge}
              className="px-3 py-2 rounded-lg border-2 border-[#3A2B23] bg-[#2E6F7E] text-[#FFFDF7] text-xs font-extrabold font-mono-num flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <FlorinCoinIcon className="w-3.5 h-3.5" />
              <span>{currentAge.evolveCost}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({
  save,
  onToggleSound,
  onToggleHaptics,
  onResetSave,
  onClose,
}: {
  save: SaveData;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onResetSave: () => void;
  onClose: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [subView, setSubView] = useState<'main' | 'guide' | 'privacy'>('main');

  return (
    <div
      className="absolute inset-0 z-50 bg-[#231914]/70 flex items-center justify-center safe-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Game Settings"
    >
      <div className="w-full max-h-full overflow-y-auto rounded-xl p-4 space-y-3" style={cardStyle}>
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#3A2B23]/20">
          <div className="flex items-center gap-1.5 min-w-0">
            {subView !== 'main' && (
              <button
                type="button"
                onClick={() => setSubView('main')}
                aria-label="Back to settings"
                className="w-8 h-8 rounded-lg border-2 border-[#3A2B23] bg-[#EFE5D1] flex items-center justify-center cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display-serif text-xl font-extrabold truncate">
              {subView === 'main'
                ? 'Settings'
                : subView === 'guide'
                  ? 'How to Play'
                  : 'Privacy Policy'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-9 h-9 rounded-lg border-2 border-[#3A2B23] bg-[#EFE5D1] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {subView === 'main' && (
          <div className="space-y-2.5 text-sm">
            <button
              type="button"
              onClick={onToggleSound}
              className="w-full p-3 rounded-lg border border-[#3A2B23]/30 bg-[#F2E9D5] flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2 font-bold">
                {save.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#2E6F7E]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#7D6A5C]" />
                )}
                Sound Effects &amp; Music
              </span>
              <span className="text-xs font-extrabold uppercase text-[#2E6F7E]">
                {save.soundEnabled ? 'On' : 'Off'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleHaptics}
              className="w-full p-3 rounded-lg border border-[#3A2B23]/30 bg-[#F2E9D5] flex items-center justify-between cursor-pointer"
            >
              <span className="font-bold">Vibration Feedback</span>
              <span className="text-xs font-extrabold uppercase text-[#2E6F7E]">
                {save.hapticsEnabled ? 'On' : 'Off'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                data-testid="settings-how-to-play-btn"
                onClick={() => setSubView('guide')}
                className="p-2.5 rounded-lg border border-[#3A2B23]/30 bg-[#EFE5D1] flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#2E6F7E] shrink-0" />
                <span>How to Play</span>
              </button>
              <button
                type="button"
                data-testid="settings-privacy-btn"
                onClick={() => setSubView('privacy')}
                className="p-2.5 rounded-lg border border-[#3A2B23]/30 bg-[#EFE5D1] flex items-center justify-center gap-1.5 text-xs font-bold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#2E6F7E] shrink-0" />
                <span>Privacy Policy</span>
              </button>
            </div>

            {/* Reset Save */}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full p-2.5 rounded-lg border border-[#A4423C]/40 text-[#A4423C] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetSave();
                    setConfirmReset(false);
                  }}
                  className="flex-1 py-2 rounded-lg border-2 border-[#3A2B23] bg-[#A4423C] text-white text-xs font-extrabold cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-lg border-2 border-[#3A2B23] bg-[#EFE5D1] text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            {/* Version & Support Footer */}
            <div className="pt-2 border-t border-[#3A2B23]/15 text-center space-y-0.5 text-[10.5px] text-[#7D6A5C]">
              <div className="font-bold text-[#5C493C]">
                Inkfolk Clash v{APP_VERSION} · {STUDIO_NAME}
              </div>
              <div className="font-mono-num">Support: {SUPPORT_EMAIL}</div>
            </div>
          </div>
        )}

        {subView === 'guide' && (
          <div className="space-y-2.5 text-xs text-[#4C3B31] leading-relaxed">
            <div className="p-2.5 rounded-lg bg-[#F2E9D5] border border-[#3A2B23]/20 space-y-1">
              <div className="font-extrabold text-[#3A2B23]">1. Save Food &amp; Push in Squads</div>
              <p>
                Food regenerates automatically and has no summon cooldown. Send Melee Knights (8 Food) ahead of Ranged Marksmen (12 Food), or save 42 Food to deploy an armored Colossus.
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F2E9D5] border border-[#3A2B23]/20 space-y-1">
              <div className="font-extrabold text-[#3A2B23]">2. Upgrade &amp; Evolve Across 5 Ages</div>
              <p>
                Defeated foes drop Florin coins. Spend coins mid-battle or in Upgrades to boost Food Speed, fortify Base Health, or evolve your entire army from Stone &amp; Reed to Starlight Kin.
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F2E9D5] border border-[#3A2B23]/20 space-y-1">
              <div className="font-extrabold text-[#3A2B23]">3. Survive 3 Waves for Final Charge</div>
              <p>
                Watch the top wave meter and storm horn alerts. Defeat all three waves to trigger Final Charge (+80% speed and +50% siege damage) and shatter the enemy fortress!
              </p>
            </div>
          </div>
        )}

        {subView === 'privacy' && (
          <div className="space-y-2.5 text-xs text-[#4C3B31] leading-relaxed">
            <div className="p-2.5 rounded-lg bg-[#E1ECE8] border border-[#2E6F7E]/40 text-[#224F5A] font-semibold">
              100% Offline · Zero Data Collected · No Ads or Tracking
            </div>
            <p>
              <strong>Local Storage Only:</strong> Inkfolk Clash saves your stage progress, coins, upgrades, settings, and unlocked Chronicle CGs exclusively on your device. No account is required.
            </p>
            <p>
              <strong>No Third-Party Tracking:</strong> Version {APP_VERSION} contains zero third-party advertising SDKs, zero analytics trackers, and makes no network requests during gameplay.
            </p>
            <p>
              <strong>Delete Your Data:</strong> You can erase all saved progress at any time via <em>Settings → Reset Progress</em> or by uninstalling the app.
            </p>
            <p className="text-[11px] text-[#7D6A5C]">
              Developer: {STUDIO_NAME} · Contact:{' '}
              <span className="font-mono-num">{SUPPORT_EMAIL}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
