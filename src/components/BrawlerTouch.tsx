import React, { useRef, useState } from 'react';
import { Grab, Hand, Shield, Swords, Zap } from 'lucide-react';
import { useI18n } from '../I18nContext';

interface BrawlerTouchProps {
  canPickup: boolean;
  onMove: (x: number, y: number) => void;
  onLightAttack: () => void;
  onHeavyAttack: () => void;
  onDodge: () => void;
  onGuardStart: () => void;
  onGuardEnd: () => void;
  onPickup: () => void;
}

export function BrawlerTouch({
  canPickup,
  onMove,
  onLightAttack,
  onHeavyAttack,
  onDodge,
  onGuardStart,
  onGuardEnd,
  onPickup,
}: BrawlerTouchProps) {
  const { t } = useI18n();
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const ptr = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    ptr.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateStick(e.clientX, e.clientY);
  };

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (ptr.current !== e.pointerId) return;
    updateStick(e.clientX, e.clientY);
  };

  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    if (ptr.current !== e.pointerId) return;
    ptr.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between p-4 md:hidden">
      <div
        ref={padRef}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label={t.touch.moveAria}
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-stone-500/30 bg-[#0b0e13]/85"
      >
        <div
          className="h-12 w-12 rounded-full bg-stone-400/75 shadow-md"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        <div className="flex items-center gap-2.5">
          {canPickup ? (
            <button
              type="button"
              onPointerDown={onPickup}
              aria-label={t.touch.pickupAria}
              className="flex h-12 w-12 touch-none items-center justify-center rounded-full border border-stone-400/50 bg-stone-300/85 text-[#0c0f14] shadow-md active:scale-95"
            >
              <Grab className="h-5 w-5" />
            </button>
          ) : null}
          <button
            type="button"
            onPointerDown={onGuardStart}
            onPointerUp={onGuardEnd}
            onPointerCancel={onGuardEnd}
            onPointerLeave={onGuardEnd}
            aria-label={t.touch.guardAria}
            className="flex h-12 w-12 touch-none items-center justify-center rounded-full border border-stone-400/35 bg-stone-900/90 text-stone-200 active:scale-95"
          >
            <Shield className="h-5 w-5" />
          </button>
          <button
            type="button"
            onPointerDown={onDodge}
            aria-label={t.touch.dodgeAria}
            className="flex h-12 w-12 touch-none items-center justify-center rounded-full border border-stone-500/35 bg-stone-800/90 text-stone-200 active:scale-95"
          >
            <Zap className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onPointerDown={onHeavyAttack}
            aria-label={t.touch.heavyAria}
            className="flex h-14 w-14 touch-none items-center justify-center rounded-full border border-red-400/35 bg-[#7f1d1d]/90 text-stone-100 shadow-lg active:scale-95"
          >
            <Swords className="h-6 w-6" />
          </button>
          <button
            type="button"
            onPointerDown={onLightAttack}
            aria-label={t.touch.lightAria}
            className="flex h-16 w-16 touch-none items-center justify-center rounded-full border border-stone-400/45 bg-stone-300/85 text-[#0c0f14] shadow-lg active:scale-95"
          >
            <Hand className="h-7 w-7" />
          </button>
        </div>
      </div>
    </div>
  );
}
