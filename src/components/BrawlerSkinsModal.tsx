import { useEffect, useRef, useState } from 'react';
import { Check, Coins, Lock, PackageOpen, Shield, Sword, X } from 'lucide-react';
import { brawlerAudio } from '../game/brawlerAudio';
import {
  CRATE_TYPES,
  CrateDrop,
  CrateId,
  RARITY_META,
  rollCrate,
  SkinDef,
  SKINS,
  SkinRarity,
  WEAPON_SKINS,
  WeaponSkinDef,
} from '../game/skins';
import { TranslationPack } from '../i18n';
import { useI18n } from '../I18nContext';

interface BrawlerSkinsModalProps {
  coins: number;
  unlockedSkinIds: string[];
  equippedSkinId: string;
  unlockedWeaponSkinIds: string[];
  equippedWeaponSkinId: string;
  onSpendCoins: (amount: number) => void;
  onUnlockDrop: (drop: CrateDrop, refundCoins: number) => void;
  onEquipSkin: (skinId: string) => void;
  onEquipWeaponSkin: (skinId: string) => void;
  onClose: () => void;
}

interface SpinResult {
  drop: CrateDrop;
  isDuplicate: boolean;
  refund: number;
}

const ITEM_W = 136;
const ITEM_GAP = 10;
const STEP_W = ITEM_W + ITEM_GAP;
const WIN_INDEX = 26;
const STRIP_LEN = 36;

function CharacterSwatch({ skin, locked }: { skin: SkinDef; locked?: boolean }) {
  return (
    <div
      className={`relative mx-auto flex h-16 w-14 flex-col items-center justify-end overflow-hidden rounded-lg border border-black/40 bg-black/40 p-1.5 ${
        locked ? 'opacity-45 grayscale' : ''
      }`}
    >
      <div className="relative flex flex-col items-center">
        {skin.headwear === 'beanie' ? (
          <div className="h-2.5 w-5 rounded-t-full" style={{ backgroundColor: skin.accentColor }} />
        ) : skin.headwear === 'cap' ? (
          <div className="relative flex items-end">
            <div className="h-2.5 w-5 rounded-t-full" style={{ backgroundColor: skin.accentColor }} />
            <div className="h-1 w-2.5 -ml-1 rounded-r-sm" style={{ backgroundColor: skin.accentColor }} />
          </div>
        ) : (
          <div className="h-2 w-4.5 rounded-t-full" style={{ backgroundColor: skin.hairColor }} />
        )}
        <div className="h-3.5 w-4 rounded-b-md" style={{ backgroundColor: skin.skinColor }} />
      </div>
      <div
        className="relative mt-0.5 flex h-5 w-8 justify-center rounded-t-sm"
        style={{ backgroundColor: skin.jacketColor }}
      >
        <div className="h-full w-2" style={{ backgroundColor: skin.accentColor }} />
      </div>
      <div className="flex h-3.5 w-6 justify-between" style={{ backgroundColor: skin.pantsColor }}>
        <div className="w-2 bg-black/25" />
      </div>
      <div className="flex w-7 justify-between">
        <div className="h-1.5 w-3 rounded-sm" style={{ backgroundColor: skin.shoeColor }} />
        <div className="h-1.5 w-3 rounded-sm" style={{ backgroundColor: skin.shoeColor }} />
      </div>

      {locked ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
          <Lock className="h-4 w-4 text-stone-300" />
        </div>
      ) : null}
    </div>
  );
}

function WeaponSwatch({ skin, locked }: { skin: WeaponSkinDef; locked?: boolean }) {
  return (
    <div
      className={`relative mx-auto flex h-16 w-14 flex-col items-center justify-center overflow-hidden rounded-lg border border-black/40 bg-black/40 p-1.5 ${
        locked ? 'opacity-45 grayscale' : ''
      }`}
    >
      {/* Stylized angled melee bat / crowbar metallic finish preview */}
      <div className="flex -rotate-45 items-center">
        <div
          className="h-2.5 w-4 rounded-l-sm border border-black/30"
          style={{ backgroundColor: skin.handleColor }}
        />
        <div
          className="h-3.5 w-8 rounded-r-full border border-white/15"
          style={{
            background: `linear-gradient(135deg, ${skin.bladeColor} 0%, ${skin.bladeColor}bb 55%, #0f1115 100%)`,
            boxShadow: skin.emissive ? `0 0 10px ${skin.emissive}` : undefined,
          }}
        />
      </div>
      <div className="mt-2 flex items-center gap-1">
        <span
          className="h-2 w-4 rounded-sm border border-white/10"
          style={{ backgroundColor: skin.bladeColor }}
        />
        <span
          className="h-2 w-2.5 rounded-sm border border-white/10"
          style={{ backgroundColor: skin.handleColor }}
        />
      </div>

      {locked ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
          <Lock className="h-4 w-4 text-stone-300" />
        </div>
      ) : null}
    </div>
  );
}

function formatOdds(
  weights: Record<SkinRarity, number>,
  shortLabels: TranslationPack['skinsModal']['rarityShort']
): string {
  const parts: string[] = [];
  if (weights.common > 0) parts.push(`${shortLabels.common} ${weights.common}%`);
  if (weights.rare > 0) parts.push(`${shortLabels.rare} ${weights.rare}%`);
  if (weights.epic > 0) parts.push(`${shortLabels.epic} ${weights.epic}%`);
  if (weights.legendary > 0) parts.push(`${shortLabels.legendary} ${weights.legendary}%`);
  return parts.join(' · ');
}

export function BrawlerSkinsModal({
  coins,
  unlockedSkinIds,
  equippedSkinId,
  unlockedWeaponSkinIds,
  equippedWeaponSkinId,
  onSpendCoins,
  onUnlockDrop,
  onEquipSkin,
  onEquipWeaponSkin,
  onClose,
}: BrawlerSkinsModalProps) {
  const { t, locale } = useI18n();
  const [selectedCrateId, setSelectedCrateId] = useState<CrateId>('street_skin');
  const [wardrobeTab, setWardrobeTab] = useState<'character' | 'weapon'>('character');
  const [strip, setStrip] = useState<CrateDrop[] | null>(null);
  const [offsetPx, setOffsetPx] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinResult | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeCrate = CRATE_TYPES.find((c) => c.id === selectedCrateId) || CRATE_TYPES[0];
  const canAfford = coins >= activeCrate.cost && !spinning;

  const handleSelectCrate = (id: CrateId) => {
    if (spinning) return;
    brawlerAudio.playClick();
    setSelectedCrateId(id);
    setResult(null);
    const chosen = CRATE_TYPES.find((c) => c.id === id);
    if (chosen?.pool === 'weapon') setWardrobeTab('weapon');
    else if (chosen?.pool === 'character') setWardrobeTab('character');
  };

  const handleOpenCrate = () => {
    if (!canAfford) return;
    brawlerAudio.unlock();
    brawlerAudio.playClick();
    onSpendCoins(activeCrate.cost);
    setResult(null);

    const winner = rollCrate(activeCrate.id);
    const isDuplicate =
      winner.kind === 'character'
        ? unlockedSkinIds.includes(winner.item.id)
        : unlockedWeaponSkinIds.includes(winner.item.id);
    const refund = isDuplicate ? RARITY_META[winner.item.rarity].refund : 0;

    const nextStrip: CrateDrop[] = [];
    for (let i = 0; i < STRIP_LEN; i++) {
      nextStrip.push(i === WIN_INDEX ? winner : rollCrate(activeCrate.id));
    }

    setStrip(nextStrip);
    setSpinning(true);
    setOffsetPx(0);

    const jitter = (Math.random() - 0.5) * 44;
    const targetOffset = WIN_INDEX * STEP_W + ITEM_W / 2 + jitter;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setOffsetPx(targetOffset);
      });
    });

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setSpinning(false);
      onUnlockDrop(winner, refund);
      setResult({ drop: winner, isDuplicate, refund });
      setWardrobeTab(winner.kind);
      brawlerAudio.playCrateOpen(winner.item.rarity);
    }, 2350);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 p-3 sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-500/25 bg-[#0c0f14]/98 shadow-2xl animate-panel-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-500/20 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <PackageOpen className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-2xl font-extrabold tracking-wide text-stone-200">
              {t.skinsModal.title}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/35 px-3 py-1.5 text-sm font-bold text-amber-300 tabular-nums">
              <Coins className="h-4 w-4 text-amber-400" />
              <span>{coins.toLocaleString(locale)}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              disabled={spinning}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-400 hover:bg-white/10 hover:text-stone-100 disabled:opacity-40 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {/* Crate Picker (15 crate types) */}
          <section className="rounded-xl border border-stone-500/20 bg-black/45 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-300">
                {t.skinsModal.chooseCrate(CRATE_TYPES.length)}
              </span>
              <span className="text-[11px] text-stone-500">
                {t.skinsModal.priceRange}
              </span>
            </div>
            <div className="grid max-h-[296px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {CRATE_TYPES.map((crate) => {
                const selected = crate.id === selectedCrateId;
                const affordable = coins >= crate.cost;
                const locCrate = t.crates[crate.id];
                return (
                  <button
                    key={crate.id}
                    type="button"
                    disabled={spinning}
                    onClick={() => handleSelectCrate(crate.id)}
                    className={`flex flex-col items-start rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? `${crate.borderClass} bg-white/[0.08] ring-1 ring-white/20`
                        : 'border-stone-700/50 bg-[#0d1016]/80 hover:bg-white/[0.04]'
                    } disabled:opacity-60`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className={`text-xs font-bold ${crate.accentClass}`}>{locCrate.name}</span>
                      <span className="rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-semibold text-stone-300">
                        {locCrate.shortTag}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-stone-400">
                      {locCrate.description}
                    </p>
                    <div className="mt-2 flex w-full items-center justify-between border-t border-stone-500/15 pt-2">
                      <span className="text-[10px] text-stone-500 truncate pr-1">
                        {formatOdds(crate.weights, t.skinsModal.rarityShort)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums shrink-0 ${
                          affordable ? 'text-amber-300' : 'text-stone-500'
                        }`}
                      >
                        <Coins className="h-3 w-3" />
                        {crate.cost}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Crate Action Bar */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-500/15 pt-3.5">
              <div>
                <h3 className={`text-sm font-bold ${activeCrate.accentClass}`}>
                  {t.crates[activeCrate.id].name}
                </h3>
                <p className="text-xs text-stone-400">
                  {t.skinsModal.odds}: {formatOdds(activeCrate.weights, t.skinsModal.rarityShort)}
                </p>
              </div>
              <button
                type="button"
                disabled={!canAfford}
                onClick={handleOpenCrate}
                className="inline-flex items-center gap-2 rounded-xl bg-[#991b1b] px-4 py-2.5 text-xs sm:text-sm font-bold text-stone-100 hover:bg-[#b91c1c] disabled:bg-stone-800 disabled:text-stone-500 transition-colors whitespace-nowrap"
              >
                <Coins className="h-4 w-4" />
                <span>
                  {spinning ? t.skinsModal.spinning : t.skinsModal.openCrate(activeCrate.cost)}
                </span>
              </button>
            </div>

            {coins < activeCrate.cost && !spinning ? (
              <p className="mt-2 text-xs text-amber-400/90">
                {t.skinsModal.missingCoins(activeCrate.cost - coins)}
              </p>
            ) : null}

            {/* Roulette Viewport */}
            {strip ? (
              <div className="relative mt-4 h-28 overflow-hidden rounded-xl border border-stone-500/25 bg-[#080a0e]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-0.5 -translate-x-1/2 bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]"
                />
                <div
                  className="flex h-full items-center"
                  style={{
                    gap: `${ITEM_GAP}px`,
                    paddingLeft: '50%',
                    transform: `translateX(${-offsetPx}px)`,
                    transition: spinning
                      ? 'transform 2.25s cubic-bezier(0.12, 0.85, 0.18, 1)'
                      : 'none',
                  }}
                >
                  {strip.map((entry, idx) => {
                    const r = RARITY_META[entry.item.rarity];
                    const itemName =
                      entry.kind === 'character'
                        ? (t.characterSkins[entry.item.id]?.name ?? entry.item.name)
                        : (t.weaponSkins[entry.item.id]?.name ?? entry.item.name);
                    return (
                      <div
                        key={`${entry.kind}-${entry.item.id}-${idx}`}
                        style={{ width: `${ITEM_W}px` }}
                        className={`flex h-24 shrink-0 flex-col items-center justify-center rounded-lg border ${r.borderClass} ${r.bgClass} px-2`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: r.dotColor }}
                          />
                          <span className={r.textClass}>
                            {entry.kind === 'weapon' ? `${t.skinsModal.weaponPrefix} · ` : ''}
                            {t.rarities[entry.item.rarity]}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          {entry.kind === 'character' ? (
                            <>
                              <span
                                className="h-5 w-5 rounded border border-white/15"
                                style={{ backgroundColor: entry.item.jacketColor }}
                              />
                              <span
                                className="h-5 w-3 rounded border border-white/15"
                                style={{ backgroundColor: entry.item.accentColor }}
                              />
                            </>
                          ) : (
                            <span
                              className="h-3.5 w-10 -rotate-12 rounded-r-full border border-white/25"
                              style={{ backgroundColor: entry.item.bladeColor }}
                            />
                          )}
                        </div>
                        <div className="mt-1.5 truncate max-w-full text-[11px] font-semibold text-stone-200">
                          {itemName}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Reveal banner */}
            {result ? (() => {
              const resSkin =
                result.drop.kind === 'character'
                  ? t.characterSkins[result.drop.item.id]
                  : t.weaponSkins[result.drop.item.id];
              return (
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                    RARITY_META[result.drop.item.rarity].borderClass
                  } ${RARITY_META[result.drop.item.rarity].bgClass}`}
                >
                  <div className="flex items-center gap-3">
                    {result.drop.kind === 'character' ? (
                      <CharacterSwatch skin={result.drop.item} />
                    ) : (
                      <WeaponSwatch skin={result.drop.item} />
                    )}
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          RARITY_META[result.drop.item.rarity].textClass
                        }`}
                      >
                        {result.drop.kind === 'weapon'
                          ? `${t.skinsModal.weaponSkinPrefix} · `
                          : `${t.skinsModal.characterSkinPrefix} · `}
                        {t.rarities[result.drop.item.rarity]}
                        {result.isDuplicate
                          ? ` · ${t.skinsModal.duplicateRefund(result.refund)}`
                          : ` · ${t.skinsModal.newBadge}`}
                      </div>
                      <div className="text-base font-bold text-stone-100">
                        {resSkin?.name ?? result.drop.item.name}
                      </div>
                      <div className="text-xs text-stone-400">
                        {resSkin?.description ?? result.drop.item.description}
                      </div>
                    </div>
                  </div>

                  {!result.isDuplicate &&
                  ((result.drop.kind === 'character' && equippedSkinId !== result.drop.item.id) ||
                    (result.drop.kind === 'weapon' &&
                      equippedWeaponSkinId !== result.drop.item.id)) ? (
                    <button
                      type="button"
                      onClick={() =>
                        result.drop.kind === 'character'
                          ? onEquipSkin(result.drop.item.id)
                          : onEquipWeaponSkin(result.drop.item.id)
                      }
                      className="rounded-lg bg-stone-200 px-3.5 py-2 text-xs font-bold text-[#0c0f14] hover:bg-white transition-colors"
                    >
                      {t.skinsModal.equipNow}
                    </button>
                  ) : null}
                </div>
              );
            })() : null}
          </section>

          {/* Wardrobe Tabs: Character / Weapon */}
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-stone-500/20 bg-black/50 p-1">
                <button
                  type="button"
                  onClick={() => setWardrobeTab('character')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    wardrobeTab === 'character'
                      ? 'bg-stone-200 text-[#0c0f14]'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <Shield className="h-3.5 w-3.5" />
                  <span>
                    {t.skinsModal.charactersTab(unlockedSkinIds.length, SKINS.length)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setWardrobeTab('weapon')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    wardrobeTab === 'weapon'
                      ? 'bg-stone-200 text-[#0c0f14]'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  <Sword className="h-3.5 w-3.5" />
                  <span>
                    {t.skinsModal.weaponsTab(unlockedWeaponSkinIds.length, WEAPON_SKINS.length)}
                  </span>
                </button>
              </div>
              {wardrobeTab === 'weapon' ? (
                <span className="text-[11px] text-stone-400">
                  {t.skinsModal.appliesToWeapons}
                </span>
              ) : null}
            </div>

            {wardrobeTab === 'character' ? (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {SKINS.map((skin) => {
                  const unlocked = unlockedSkinIds.includes(skin.id);
                  const equipped = equippedSkinId === skin.id;
                  const r = RARITY_META[skin.rarity];
                  const locSkin = t.characterSkins[skin.id];
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => unlocked && onEquipSkin(skin.id)}
                      className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                        equipped
                          ? 'border-amber-400/80 bg-amber-950/30'
                          : unlocked
                            ? `${r.borderClass} bg-white/[0.03] hover:bg-white/[0.08]`
                            : 'border-stone-700/40 bg-black/35 cursor-not-allowed'
                      }`}
                    >
                      <CharacterSwatch skin={skin} locked={!unlocked} />
                      <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: r.dotColor }}
                        />
                        <span className={r.textClass}>{t.rarities[skin.rarity]}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-stone-200 truncate w-full">
                        {locSkin?.name ?? skin.name}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {t.headwear[skin.headwear]}
                      </div>
                      <div className="mt-1.5 flex h-5 items-center justify-center text-[11px] font-bold">
                        {equipped ? (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Check className="h-3 w-3" /> {t.skinsModal.equipped}
                          </span>
                        ) : unlocked ? (
                          <span className="text-stone-400">{t.skinsModal.equip}</span>
                        ) : (
                          <span className="text-stone-600">{t.skinsModal.locked}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                {WEAPON_SKINS.map((skin) => {
                  const unlocked = unlockedWeaponSkinIds.includes(skin.id);
                  const equipped = equippedWeaponSkinId === skin.id;
                  const r = RARITY_META[skin.rarity];
                  const locSkin = t.weaponSkins[skin.id];
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => unlocked && onEquipWeaponSkin(skin.id)}
                      className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                        equipped
                          ? 'border-amber-400/80 bg-amber-950/30'
                          : unlocked
                            ? `${r.borderClass} bg-white/[0.03] hover:bg-white/[0.08]`
                            : 'border-stone-700/40 bg-black/35 cursor-not-allowed'
                      }`}
                    >
                      <WeaponSwatch skin={skin} locked={!unlocked} />
                      <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: r.dotColor }}
                        />
                        <span className={r.textClass}>{t.rarities[skin.rarity]}</span>
                      </div>
                      <div className="mt-0.5 text-xs font-semibold text-stone-200 truncate w-full">
                        {locSkin?.name ?? skin.name}
                      </div>
                      <div className="mt-1.5 flex h-5 items-center justify-center text-[11px] font-bold">
                        {equipped ? (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Check className="h-3 w-3" /> {t.skinsModal.equipped}
                          </span>
                        ) : unlocked ? (
                          <span className="text-stone-400">{t.skinsModal.equip}</span>
                        ) : (
                          <span className="text-stone-600">{t.skinsModal.locked}</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
