import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Coins,
  Pause,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAMERA_MODES, CameraMode, HudSnapshot } from '../game/brawlerTypes';
import { getLocalizedLevelName } from '../game/levelNames';
import { formatDecimal } from '../i18n';
import { useI18n } from '../I18nContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface BrawlerHudProps {
  hud: HudSnapshot;
  coins: number;
  coinPopup: { amount: number; key: number } | null;
  cameraMode: CameraMode;
  cameraSensitivity: number;
  invertY: boolean;
  muted: boolean;
  onChangeCameraMode: (mode: CameraMode) => void;
  onChangeCameraSensitivity: (sens: number) => void;
  onToggleInvertY: () => void;
  onResetCamera: () => void;
  onPause: () => void;
  onToggleMute: () => void;
}

export function BrawlerHud({
  hud,
  coins,
  coinPopup,
  cameraMode,
  cameraSensitivity,
  invertY,
  muted,
  onChangeCameraMode,
  onChangeCameraSensitivity,
  onToggleInvertY,
  onResetCamera,
  onPause,
  onToggleMute,
}: BrawlerHudProps) {
  const { t, lang, locale } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [settingsOpen]);

  const hpPercent = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const hpLow = hpPercent <= 30;
  const hpMid = hpPercent > 30 && hpPercent <= 60;
  const weaponPercent =
    hud.weaponMaxDurability > 0
      ? Math.max(0, Math.min(100, (hud.weaponDurability / hud.weaponMaxDurability) * 100))
      : 100;

  const zoneName = getLocalizedLevelName(lang, hud.zone);
  const nextZoneName = hud.goPrompt
    ? getLocalizedLevelName(lang, hud.zone + 1)
    : hud.nextZoneName;
  const weaponName = t.weapons[hud.weaponKind] ?? hud.weaponName;
  const nearbyWeaponName = hud.nearbyWeaponKind
    ? t.weapons[hud.nearbyWeaponKind]
    : hud.nearbyWeaponName;

  const comboMoveText =
    hud.comboMoveState === 'perfect_dodge'
      ? t.hud.perfectDodge
      : hud.comboMoveState === 'perfect_parry'
        ? t.hud.perfectParry
        : hud.comboMoveState === 'block'
          ? t.hud.block
          : hud.comboMoveId
            ? t.moves[hud.comboMoveId]
            : hud.comboMoveName;

  const bannerText = hud.bannerInfo
    ? hud.bannerInfo.type === 'victory100'
      ? t.hud.victory100Banner
      : hud.bannerInfo.type === 'victory50'
        ? t.hud.victory50Banner
        : hud.bannerInfo.type === 'zone'
          ? t.hud.zoneBanner(hud.bannerInfo.zone, getLocalizedLevelName(lang, hud.bannerInfo.zone))
          : t.hud.bossBanner(t.bossNames[hud.bannerInfo.bossIndex] ?? t.hud.bossLabel)
    : hud.banner;

  const isFinisherMove =
    hud.comboMoveId === 'brutal_slam' ||
    hud.comboMoveId === 'uppercut_launch' ||
    hud.comboMoveId === 'finisher_combo' ||
    hud.comboMoveId === 'parry_riposte';

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col items-center px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="pointer-events-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-xl border border-stone-500/20 bg-[#0d1016]/92 px-4 py-2.5 shadow-2xl">
        {/* Player HP & Equipped Melee Weapon */}
        <div className="flex min-w-[190px] flex-1 max-w-[290px] flex-col gap-1.5">
          <div>
            <div className="mb-0.5 flex items-baseline justify-between text-xs font-medium text-stone-300">
              <span>{t.hud.health}</span>
              <span className="font-mono tabular-nums text-stone-200">
                {hud.hp}/{hud.maxHp}
                {hpLow ? ` · ${t.hud.critical}` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/70">
              <div
                className={`h-full transition-all duration-150 ${
                  hpLow ? 'bg-red-700' : hpMid ? 'bg-amber-700' : 'bg-emerald-800'
                }`}
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-stone-200 truncate">{weaponName}</span>
            {hud.weaponMaxDurability > 0 ? (
              <div className="flex items-center gap-2 shrink-0">
                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/70">
                  <div
                    className={`h-full transition-all duration-100 ${
                      weaponPercent < 30 ? 'bg-red-700' : 'bg-stone-400'
                    }`}
                    style={{ width: `${weaponPercent}%` }}
                  />
                </div>
                <span className="font-mono tabular-nums text-stone-400">
                  {hud.weaponDurability}/{hud.weaponMaxDurability}
                </span>
              </div>
            ) : (
              <span className="text-stone-500 shrink-0">{t.hud.alwaysReady}</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-stone-500 shrink-0">{t.hud.dodgeLabel}</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.max(1, hud.dodgeMaxCharges) }, (_, idx) => {
                  const isFull = idx < hud.dodgeCharges;
                  const isRecharging = idx === hud.dodgeCharges;
                  const fillPct = isFull
                    ? 100
                    : isRecharging
                      ? Math.max(0, Math.min(100, hud.dodgeRechargeRatio * 100))
                      : 0;
                  return (
                    <div
                      key={idx}
                      className="h-1.5 w-8 overflow-hidden rounded-full bg-black/75 ring-1 ring-stone-500/20"
                    >
                      <div
                        className={`h-full transition-all duration-75 ${
                          isFull ? 'bg-cyan-400/90' : 'bg-cyan-700/70'
                        }`}
                        style={{ width: `${fillPct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
            {hud.isSprinting ? (
              <span className="font-semibold uppercase tracking-wider text-[10px] text-amber-300 shrink-0">
                {t.hud.sprint}
              </span>
            ) : null}
          </div>
        </div>

        {/* Clean unboxed numeric stats */}
        <div className="flex items-center gap-4 sm:gap-6 text-sm text-stone-300">
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] text-stone-500">
              {t.hud.zoneOfTotal(hud.zone, hud.totalLevels)}
            </span>
            <span className="font-medium text-stone-200 whitespace-nowrap">
              {zoneName}
              {hud.enemiesRemaining > 0 ? (
                <span className="ml-1.5 font-mono text-xs text-red-400">
                  · {hud.enemiesRemaining}
                </span>
              ) : null}
            </span>
          </div>

          <div className="hidden sm:block h-6 w-px bg-stone-500/20" aria-hidden="true" />

          <div className="flex flex-col leading-tight">
            <span className="text-[11px] text-stone-500">{t.hud.score}</span>
            <span className="font-mono font-semibold tabular-nums text-stone-200 whitespace-nowrap">
              {hud.score.toLocaleString(locale)}
            </span>
          </div>

          <div className="hidden sm:block h-6 w-px bg-stone-500/20" aria-hidden="true" />

          <div className="flex flex-col leading-tight">
            <span className="text-[11px] text-stone-500">{t.hud.ko}</span>
            <span className="font-mono font-semibold tabular-nums text-stone-300 whitespace-nowrap">
              {hud.koCount}
            </span>
          </div>

          <div className="hidden sm:block h-6 w-px bg-stone-500/20" aria-hidden="true" />

          <div className="relative flex flex-col leading-tight">
            <span className="text-[11px] text-stone-500">{t.hud.coins}</span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-amber-300 whitespace-nowrap">
              <Coins className="h-3.5 w-3.5 text-amber-400" />
              {coins.toLocaleString(locale)}
            </span>
            {coinPopup ? (
              <span
                key={coinPopup.key}
                className="pointer-events-none absolute -bottom-5 left-0 font-mono text-[11px] font-bold text-amber-300 drop-shadow animate-panel-in"
              >
                +{coinPopup.amount}
              </span>
            ) : null}
          </div>
        </div>

        {/* Camera switcher & Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="radiogroup"
            aria-label={t.title.cameraView}
            className="flex items-center gap-0.5 rounded-lg border border-stone-500/20 bg-black/55 p-0.5"
          >
            {CAMERA_MODES.map((m, idx) => {
              const active = cameraMode === m.id;
              const modeCopy = t.cameraModes[m.id];
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeCameraMode(m.id)}
                  title={t.hud.cameraKeyTitle(modeCopy.label, idx === 0 ? '3' : idx === 1 ? '2' : '1')}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 ${
                    active
                      ? 'bg-[#7f1d1d] text-stone-100'
                      : 'text-stone-400 hover:bg-white/5 hover:text-stone-200'
                  }`}
                >
                  {modeCopy.shortLabel}
                </button>
              );
            })}
          </div>

          <div ref={popoverRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-label={t.hud.cameraSettings}
              aria-expanded={settingsOpen}
              title={t.hud.cameraSettingsTitle}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 ${
                settingsOpen
                  ? 'bg-[#7f1d1d] text-stone-100'
                  : 'text-stone-400 hover:bg-white/10 hover:text-stone-100'
              }`}
            >
              <SlidersHorizontal className="h-4.5 w-4.5" />
            </button>

            {settingsOpen ? (
              <div className="absolute right-0 top-11 z-40 w-64 rounded-xl border border-stone-500/25 bg-[#0c0f14]/96 p-3.5 text-left shadow-2xl">
                <div className="mb-2.5 flex items-center justify-between">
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
                <div className="mt-1 flex justify-between text-[10px] font-mono text-stone-500">
                  <span>{formatDecimal(0.3, lang)}×</span>
                  <span>{formatDecimal(1.0, lang)}×</span>
                  <span>{formatDecimal(2.5, lang)}×</span>
                </div>

                <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-stone-500/20 bg-black/40 px-2.5 py-2 text-xs text-stone-300 hover:bg-white/5">
                  <span>{t.hud.invertY}</span>
                  <input
                    type="checkbox"
                    checked={invertY}
                    onChange={onToggleInvertY}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#991b1b]"
                  />
                </label>

                <div className="mt-2.5">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-stone-500">
                    {t.common.language}
                  </div>
                  <LanguageSwitcher compact fullWidth />
                </div>

                <button
                  type="button"
                  onClick={onResetCamera}
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-500/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-stone-200 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.hud.resetCameraKey}</span>
                </button>

                <p className="mt-2.5 text-[11px] leading-snug text-stone-400">
                  {t.hud.cameraHint}
                </p>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? t.common.unmuteSound : t.common.muteSound}
            title={muted ? t.common.unmuteSound : t.common.muteSound}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 hover:bg-white/10 hover:text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors"
          >
            {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label={t.common.pause}
            title={`${t.common.pause} (Esc)`}
            className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-stone-300 hover:bg-white/10 hover:text-stone-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-stone-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden sm:inline">{t.common.pause}</span>
          </button>
        </div>
      </div>

      {/* Live Combo Counter */}
      {hud.combo >= 2 ? (
        <div className="fixed right-5 top-28 z-20 text-right animate-panel-in">
          <div className="font-display text-5xl font-extrabold leading-none tracking-tight text-red-400 drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] tabular-nums">
            {hud.combo}×
          </div>
          <div className="text-xs font-semibold tracking-wide text-stone-300 drop-shadow">
            {t.hud.combo}
          </div>
        </div>
      ) : null}

      {/* Boss bar */}
      {hud.boss ? (
        <div className="mt-2.5 w-full max-w-md rounded-lg border border-red-900/50 bg-[#140a0c]/94 px-4 py-2 shadow-lg animate-panel-in">
          <div className="mb-1 flex items-baseline justify-between text-xs font-semibold">
            <span className="font-display text-lg tracking-wide text-stone-200 leading-none">
              {t.bossNames[hud.boss.bossIndex] ?? hud.boss.name}
            </span>
            <span className="font-mono tabular-nums text-red-300">
              {hud.boss.hp} / {hud.boss.maxHp}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/75">
            <div
              className="h-full bg-gradient-to-r from-[#591111] to-[#991b1b] transition-all duration-100"
              style={{
                width: `${Math.max(0, Math.min(100, (hud.boss.hp / Math.max(1, hud.boss.maxHp)) * 100))}%`,
              }}
            />
          </div>
        </div>
      ) : null}

      {/* Zone Banner */}
      {bannerText ? (
        <div className="mt-6 text-center animate-panel-in">
          <div
            className={`font-display text-3xl sm:text-4xl font-extrabold tracking-wide drop-shadow-[0_4px_14px_rgba(0,0,0,0.95)] ${
              hud.bannerInfo?.type === 'victory50' || hud.bannerInfo?.type === 'victory100'
                ? 'text-amber-300'
                : 'text-stone-200'
            }`}
          >
            {bannerText}
          </div>
        </div>
      ) : null}

      {/* Nearby weapon pickup hint */}
      {nearbyWeaponName ? (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-lg border border-stone-500/35 bg-[#0d1016]/94 px-4 py-2 text-sm font-semibold text-stone-200 shadow-lg hidden md:flex items-center gap-2">
          <kbd className="rounded bg-stone-300 px-1.5 py-0.5 font-mono text-xs font-bold text-[#0c0f14]">
            E
          </kbd>
          <span>{t.hud.pickup(nearbyWeaponName)}</span>
        </div>
      ) : null}

      {/* Go Forward District Waypoint after zone cleared */}
      {hud.goPrompt ? (
        <div className="fixed right-6 top-1/2 -translate-y-1/2 flex items-center gap-3 rounded-xl border border-emerald-500/35 bg-[#0c1412]/94 px-4 py-2.5 text-stone-100 shadow-[0_8px_24px_rgba(0,0,0,0.65)] animate-go-arrow">
          <div className="flex flex-col leading-tight text-right">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
              {t.hud.gateOpen}
              {hud.distanceToGate !== null ? ` · ${hud.distanceToGate} m` : ''}
            </span>
            <span className="font-display text-lg font-extrabold tracking-wide text-stone-100">
              {nextZoneName || t.hud.next}
            </span>
          </div>
          <ArrowRight className="h-5 w-5 text-emerald-400 stroke-[2.6]" />
        </div>
      ) : null}

      {/* Live Combo Move Ribbon & Guard/Parry Feedback */}
      {comboMoveText || hud.isGuarding || hud.riposteReady || hud.comboChain ? (
        <div className="pointer-events-none fixed bottom-16 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          {hud.riposteReady ? (
            <div className="rounded-lg border border-sky-400/50 bg-[#0b1724]/94 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-sky-300 shadow-lg animate-panel-in">
              {t.hud.riposteReady}
            </div>
          ) : comboMoveText ? (
            <div
              className={`font-display text-xl sm:text-2xl font-extrabold tracking-wide drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] ${
                hud.comboMoveState === 'perfect_dodge'
                  ? 'text-cyan-300'
                  : hud.comboMoveState === 'perfect_parry'
                    ? 'text-sky-300'
                    : isFinisherMove
                      ? 'text-amber-300'
                      : 'text-stone-100'
              }`}
            >
              {comboMoveText}
            </div>
          ) : null}

          {hud.comboChain ? (
            <div className="flex items-center gap-1 rounded-lg border border-stone-500/25 bg-[#0c0f14]/90 px-2.5 py-1 text-[11px] font-mono font-bold shadow-lg">
              {hud.comboChain.split('').map((ch, idx) => (
                <span
                  key={`${ch}-${idx}`}
                  className={`rounded px-1.5 py-0.5 leading-none ${
                    ch === 'H'
                      ? 'bg-red-900/90 text-red-100'
                      : 'bg-stone-300/90 text-[#0c0f14]'
                  }`}
                >
                  {ch === 'H' ? t.hud.keyHeavyShort : t.hud.keyLightShort}
                </span>
              ))}
              {hud.comboChain.startsWith('L') && hud.comboChain.length <= 3 ? (
                <>
                  <span className="text-stone-500">→</span>
                  <span className="rounded border border-dashed border-amber-400/55 px-1.5 py-0.5 leading-none text-amber-300/90">
                    {t.hud.keyHeavyShort}
                  </span>
                </>
              ) : null}
            </div>
          ) : hud.isGuarding ? (
            <div className="rounded-lg border border-stone-400/35 bg-[#0c0f14]/90 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-stone-300">
              {t.hud.guardActive}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Subtle crosshair in 1st-person view */}
      {cameraMode === '1p' ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-stone-200/75 ring-2 ring-black/65" />
        </div>
      ) : null}
    </div>
  );
}
