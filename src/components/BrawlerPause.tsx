import { Coins, Home, PackageOpen, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { CRATE_COST } from '../game/skins';
import { formatDecimal } from '../i18n';
import { useI18n } from '../I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface BrawlerPauseProps {
  muted: boolean;
  coins: number;
  cameraSensitivity: number;
  invertY: boolean;
  onChangeCameraSensitivity: (sens: number) => void;
  onToggleInvertY: () => void;
  onResetCamera: () => void;
  onOpenSkins: () => void;
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
  onToggleMute: () => void;
}

export function BrawlerPause({
  muted,
  coins,
  cameraSensitivity,
  invertY,
  onChangeCameraSensitivity,
  onToggleInvertY,
  onResetCamera,
  onOpenSkins,
  onResume,
  onRestart,
  onMenu,
  onToggleMute,
}: BrawlerPauseProps) {
  const { t, lang } = useI18n();
  const hasCrate = coins >= CRATE_COST;
  const L = t.hud.keyLightShort;
  const H = t.hud.keyHeavyShort;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-500/25 bg-[#0c0f14]/96 p-6 text-center shadow-2xl animate-panel-in">
        <h2 className="font-display text-3xl font-extrabold tracking-wide text-stone-200">
          {t.pause.title}
        </h2>
        <p className="mt-1 text-sm text-stone-400">{t.pause.subtitle}</p>

        {/* Inline language & camera settings */}
        <div className="mt-5 rounded-xl border border-stone-500/20 bg-black/45 p-3.5 text-left">
          <div className="mb-3">
            <div className="mb-1.5 text-[11px] font-semibold text-stone-400">
              {t.common.language}
            </div>
            <LanguageSwitcher fullWidth />
          </div>

          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-200">{t.hud.cameraSensitivity}</span>
            <span className="font-mono text-xs font-semibold tabular-nums text-stone-200">
              {formatDecimal(cameraSensitivity, lang)}×
            </span>
          </div>
          <input
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={cameraSensitivity}
            onChange={(e) => onChangeCameraSensitivity(parseFloat(e.target.value))}
            aria-label={t.hud.cameraSensitivity}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-stone-700 accent-[#991b1b]"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-stone-300">
              <input
                type="checkbox"
                checked={invertY}
                onChange={onToggleInvertY}
                className="h-3.5 w-3.5 cursor-pointer accent-[#991b1b]"
              />
              <span>{t.hud.invertY}</span>
            </label>
            <button
              type="button"
              onClick={onResetCamera}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-500/20 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-stone-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.pause.resetCamera}</span>
            </button>
          </div>
        </div>

        {/* Compact combo cheatsheet */}
        <div className="mt-3 rounded-xl border border-stone-500/20 bg-black/45 p-3 text-left text-[11px] text-stone-300">
          <div className="mb-1.5 font-semibold text-stone-200">{t.pause.combosTitle}</div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono text-[10px]">
            <span className="text-stone-400">
              {L} → {H} · <strong className="font-sans text-stone-200">{t.pause.comboSweep}</strong>
            </span>
            <span className="text-stone-400">
              {L} → {L} → {H} · <strong className="font-sans text-amber-300">{t.pause.comboUppercut}</strong>
            </span>
            <span className="text-stone-400">
              {L}→{L}→{L}→{H} · <strong className="font-sans text-amber-300">{t.pause.comboBreaker}</strong>
            </span>
            <span className="text-stone-400">
              F · <strong className="font-sans text-sky-300">{t.pause.comboBlockParry}</strong>
            </span>
            <span className="text-stone-400 col-span-2">
              {t.pause.comboDodgeCounter} · <strong className="font-sans text-stone-200">{t.pause.comboLegend}</strong>
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#991b1b] px-5 py-3 text-sm font-bold text-stone-100 hover:bg-[#b91c1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400 transition-colors whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{t.common.resume}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSkins}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
              hasCrate
                ? 'border-amber-500/60 bg-amber-950/40 text-amber-200 hover:bg-amber-900/45'
                : 'border-stone-500/20 bg-white/5 text-stone-200 hover:bg-white/10'
            }`}
          >
            <PackageOpen className="h-4 w-4 text-amber-400" />
            <span>{t.common.skinsAndCrates}</span>
            <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-300 tabular-nums">
              <Coins className="h-3 w-3" />
              {coins}
            </span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-500/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-stone-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.common.restart}</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-500/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-stone-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span>{muted ? t.common.unmuteSound : t.common.muteSound}</span>
          </button>

          <button
            type="button"
            onClick={onMenu}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-stone-400 hover:bg-white/5 hover:text-stone-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap"
          >
            <Home className="h-4 w-4" />
            <span>{t.common.mainMenu}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
