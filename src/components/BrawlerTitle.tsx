import { Camera, Coins, Flag, PackageOpen, Play, Swords, Volume2, VolumeX } from 'lucide-react';
import {
  CAMERA_MODES,
  CameraMode,
  Difficulty,
  GameRecords,
} from '../game/brawlerTypes';
import { CRATE_COST } from '../game/skins';
import { LEVEL_CHAPTERS } from '../game/worldConfig';
import { useI18n } from '../I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface BrawlerTitleProps {
  difficulty: Difficulty;
  startZone: number;
  cameraMode: CameraMode;
  records: GameRecords;
  coins: number;
  muted: boolean;
  onSelectDifficulty: (d: Difficulty) => void;
  onSelectStartZone: (zone: number) => void;
  onChangeCameraMode: (mode: CameraMode) => void;
  onOpenSkins: () => void;
  onStart: () => void;
  onToggleMute: () => void;
}

const DIFF_ORDER: Difficulty[] = ['easy', 'normal', 'hard'];

export function BrawlerTitle({
  difficulty,
  startZone,
  cameraMode,
  records,
  coins,
  muted,
  onSelectDifficulty,
  onSelectStartZone,
  onChangeCameraMode,
  onOpenSkins,
  onStart,
  onToggleMute,
}: BrawlerTitleProps) {
  const { t, locale } = useI18n();
  const selected = t.difficulties[difficulty];
  const hasCrate = coins >= CRATE_COST;
  const dodgeKeyLabel = t.title.keySpaceShift.split('/')[0]?.trim() || 'Space';

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-b from-[#07090d]/78 via-[#07090d]/48 to-[#07090d]/90 px-6 py-6 sm:px-10 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-stone-300">
          <Swords className="h-4 w-4 text-red-700" />
          <span>{t.title.brandTag}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LanguageSwitcher />

          <button
            type="button"
            onClick={onOpenSkins}
            className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              hasCrate
                ? 'border-amber-500/60 bg-amber-950/45 text-amber-200 hover:bg-amber-900/50'
                : 'border-stone-500/25 bg-[#0c0f14]/85 text-stone-200 hover:bg-white/10'
            }`}
          >
            <PackageOpen className="h-4 w-4 text-amber-400" />
            <span>{t.common.skinsAndCrates}</span>
            <span className="inline-flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 font-mono text-xs text-amber-300 tabular-nums">
              <Coins className="h-3 w-3" />
              {coins}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-stone-300 hover:bg-white/10 hover:text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap shrink-0"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{muted ? t.common.muted : t.common.sound}</span>
          </button>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-xl flex-col items-center text-center animate-panel-in">
        <h1 className="font-display text-7xl sm:text-8xl font-extrabold leading-none tracking-[0.08em] text-stone-200 drop-shadow-[0_10px_32px_rgba(0,0,0,0.95)]">
          BRUK 3D
        </h1>

        <p className="mt-3 max-w-md text-base sm:text-lg text-stone-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
          {t.title.tagline}
        </p>

        {/* Segmented difficulty selector */}
        <div className="mt-7 w-full max-w-md">
          <div
            role="radiogroup"
            aria-label={t.title.difficultyAria}
            className="grid grid-cols-3 gap-1 rounded-xl border border-stone-500/25 bg-[#0c0f14]/92 p-1"
          >
            {DIFF_ORDER.map((id) => {
              const cfg = t.difficulties[id];
              const active = difficulty === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectDifficulty(id)}
                  className={`rounded-lg px-2 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-300 ${
                    active
                      ? 'bg-[#7f1d1d] text-stone-100 shadow-sm'
                      : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-stone-400">{selected.description}</p>
        </div>

        {/* Segmented camera mode selector */}
        <div className="mt-4 w-full max-w-md">
          <div className="mb-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-stone-400">
            <Camera className="h-3.5 w-3.5 text-stone-400" />
            <span>{t.title.cameraView}</span>
          </div>
          <div
            role="radiogroup"
            aria-label={t.title.cameraView}
            className="grid grid-cols-3 gap-1 rounded-xl border border-stone-500/25 bg-[#0c0f14]/92 p-1"
          >
            {CAMERA_MODES.map((m) => {
              const active = cameraMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeCameraMode(m.id)}
                  className={`rounded-lg px-2 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap truncate focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-300 ${
                    active
                      ? 'bg-stone-300 text-[#0c0f14] shadow-sm'
                      : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
                  }`}
                >
                  {t.cameraModes[m.id].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Starting chapter selector (100 levels) */}
        <div className="mt-3.5 w-full max-w-md">
          <div className="mb-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-stone-400">
            <Flag className="h-3.5 w-3.5 text-stone-400" />
            <span>{t.title.startChapter}</span>
          </div>
          <div
            role="radiogroup"
            aria-label={t.title.startChapter}
            className="grid grid-cols-5 gap-1 rounded-xl border border-stone-500/25 bg-[#0c0f14]/92 p-1"
          >
            {LEVEL_CHAPTERS.map((chap) => {
              const active = startZone === chap;
              const end = chap + 9;
              return (
                <button
                  key={chap}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectStartZone(chap)}
                  className={`rounded-lg px-1 py-1.5 text-[11px] font-mono font-semibold transition-colors whitespace-nowrap tabular-nums focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-300 ${
                    active
                      ? 'bg-amber-700/90 text-stone-100 shadow-sm'
                      : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
                  }`}
                >
                  {chap}–{end}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="mt-6 inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#991b1b] px-10 py-3.5 text-base font-bold text-stone-100 shadow-[0_10px_28px_rgba(0,0,0,0.65)] hover:bg-[#b91c1c] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 transition-all whitespace-nowrap shrink-0"
        >
          <Play className="h-5 w-5 fill-current" />
          <span>{t.common.start}</span>
        </button>

        {records.bestScore > 0 ? (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-stone-400 tabular-nums">
            <span>{t.title.bestScore(records.bestScore.toLocaleString(locale))}</span>
            <span aria-hidden="true">·</span>
            <span>{t.title.bestZone(records.bestZone)}</span>
            <span aria-hidden="true">·</span>
            <span>{t.title.maxCombo(records.bestCombo)}</span>
          </div>
        ) : null}
      </main>

      <footer className="mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-stone-400">
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            WASD
          </kbd>
          {t.title.keyMove}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            {t.title.keyLightBinding}
          </kbd>
          {t.title.keyLightCombo}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            {t.title.keyHeavyBinding}
          </kbd>
          {t.title.keyHeavyStrike}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            E
          </kbd>
          {t.title.keyPickupWeapon}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            {dodgeKeyLabel}
          </kbd>
          {t.title.keyDodge}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            Shift
          </kbd>
          {t.title.keySprint}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            V / 1-3
          </kbd>
          {t.title.keyCamera}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            {t.title.keyMouseArrows}
          </kbd>
          {t.title.keyRotate360}
        </span>
        <span>
          <kbd className="mr-1.5 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-stone-200">
            R
          </kbd>
          {t.title.keyResetCamera}
        </span>
      </footer>
    </div>
  );
}
