import React from 'react';
import { ChevronLeft, ChevronRight, ArrowUp, Octagon, Volume2 } from 'lucide-react';

export type TouchAction = 'left' | 'right' | 'accelerate' | 'brake';

interface TouchControlsProps {
  onControlChange: (action: TouchAction, pressed: boolean) => void;
  onIndicatorToggle: (side: 'left' | 'right') => void;
  onHorn: () => void;
}

const TouchControls: React.FC<TouchControlsProps> = ({
  onControlChange,
  onIndicatorToggle,
  onHorn,
}) => {
  const bindHold = (action: TouchAction) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onControlChange(action, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onControlChange(action, false);
    },
    onPointerCancel: () => onControlChange(action, false),
    onLostPointerCapture: () => onControlChange(action, false),
  });

  return (
    <div
      aria-label="Contrôles tactiles de conduite"
      className="lg:hidden absolute inset-x-0 bottom-3 px-4 z-30 flex items-end justify-between pointer-events-none select-none"
    >
      {/* Left Thumb Zone: Steering & Indicators */}
      <div className="flex flex-col gap-2 pointer-events-auto">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onIndicatorToggle('left')}
            aria-label="Clignotant gauche"
            className="min-w-[48px] min-h-[44px] px-3 rounded-lg bg-surface/90 border border-border-subtle text-warning text-xs font-mono font-bold active:bg-surface-elevated"
          >
            ◀ Clig.
          </button>
          <button
            type="button"
            onClick={() => onIndicatorToggle('right')}
            aria-label="Clignotant droit"
            className="min-w-[48px] min-h-[44px] px-3 rounded-lg bg-surface/90 border border-border-subtle text-warning text-xs font-mono font-bold active:bg-surface-elevated"
          >
            Clig. ▶
          </button>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            aria-label="Tourner à gauche"
            {...bindHold('left')}
            className="w-16 h-16 rounded-xl bg-surface/90 border border-border-strong text-text-primary flex items-center justify-center active:bg-accent active:text-canvas-bg touch-none"
          >
            <ChevronLeft size={28} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Tourner à droite"
            {...bindHold('right')}
            className="w-16 h-16 rounded-xl bg-surface/90 border border-border-strong text-text-primary flex items-center justify-center active:bg-accent active:text-canvas-bg touch-none"
          >
            <ChevronRight size={28} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Right Thumb Zone: Horn, Brake, Accelerate */}
      <div className="flex flex-col items-end gap-2 pointer-events-auto">
        <button
          type="button"
          onClick={onHorn}
          aria-label="Klaxonner"
          className="min-w-[48px] min-h-[44px] px-3 rounded-lg bg-surface/90 border border-border-subtle text-text-secondary text-xs font-semibold flex items-center gap-1.5 active:bg-surface-elevated"
        >
          <Volume2 size={14} aria-hidden="true" />
          Klaxon
        </button>

        <div className="flex gap-2.5">
          <button
            type="button"
            aria-label="Freiner"
            {...bindHold('brake')}
            className="w-16 h-16 rounded-xl bg-danger/20 border border-danger text-danger flex flex-col items-center justify-center active:bg-danger active:text-white touch-none"
          >
            <Octagon size={22} aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase mt-0.5">Frein</span>
          </button>
          <button
            type="button"
            aria-label="Accélérer"
            {...bindHold('accelerate')}
            className="w-16 h-16 rounded-xl bg-accent/20 border border-accent text-accent flex flex-col items-center justify-center active:bg-accent active:text-canvas-bg touch-none"
          >
            <ArrowUp size={24} aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase mt-0.5">Gaz</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TouchControls;
