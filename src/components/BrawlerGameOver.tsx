import { Coins, Home, PackageOpen, RotateCcw } from 'lucide-react';
import { RunSummary } from '../game/brawlerTypes';
import { CRATE_COST } from '../game/skins';
import { useI18n } from '../I18nContext';

interface BrawlerGameOverProps {
  summary: RunSummary;
  coins: number;
  onOpenSkins: () => void;
  onPlayAgain: () => void;
  onMenu: () => void;
}

export function BrawlerGameOver({
  summary,
  coins,
  onOpenSkins,
  onPlayAgain,
  onMenu,
}: BrawlerGameOverProps) {
  const { t, locale } = useI18n();
  const hasCrate = coins >= CRATE_COST;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 px-4">
      <div className="w-full max-w-md rounded-2xl border border-stone-500/25 bg-[#0c0f14]/96 p-7 text-center shadow-2xl animate-panel-in">
        <div className="text-xs font-medium text-stone-500">
          {t.difficulties[summary.difficulty].label}
        </div>
        <h2 className="mt-1 font-display text-4xl font-extrabold tracking-wide text-stone-200">
          {t.gameOver.title}
        </h2>

        {summary.isNewBestScore || summary.isNewBestZone ? (
          <div className="mt-2 text-sm font-semibold text-red-400">
            {summary.isNewBestScore ? t.gameOver.newBestScore : t.gameOver.newBestZone}
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-stone-500/20 py-5 text-left">
          <div>
            <div className="text-xs text-stone-500">{t.gameOver.finalScore}</div>
            <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-stone-200">
              {summary.score.toLocaleString(locale)}
            </div>
          </div>

          <div>
            <div className="text-xs text-stone-500">{t.gameOver.zoneReached}</div>
            <div className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-stone-200">
              {summary.zone}
            </div>
          </div>

          <div>
            <div className="text-xs text-stone-500">{t.gameOver.knockedOut}</div>
            <div className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-stone-300">
              {summary.koCount}
            </div>
          </div>

          <div>
            <div className="text-xs text-stone-500">{t.gameOver.coinsEarned}</div>
            <div className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-xl font-semibold tabular-nums text-amber-300">
              <Coins className="h-4 w-4 text-amber-400" />
              +{summary.coinsEarned}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSkins}
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${
            hasCrate
              ? 'border-amber-500/60 bg-amber-950/40 text-amber-200 hover:bg-amber-900/45'
              : 'border-stone-500/20 bg-white/5 text-stone-200 hover:bg-white/10'
          }`}
        >
          <PackageOpen className="h-4 w-4 text-amber-400" />
          <span>{t.gameOver.skinsAndCratesCoins(coins)}</span>
        </button>

        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#991b1b] px-6 py-3 text-sm font-bold text-stone-100 hover:bg-[#b91c1c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.common.playAgain}</span>
          </button>

          <button
            type="button"
            onClick={onMenu}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-500/20 bg-white/5 px-5 py-3 text-sm font-medium text-stone-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap"
          >
            <Home className="h-4 w-4" />
            <span>{t.common.menu}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
