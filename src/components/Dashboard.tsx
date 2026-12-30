import React from 'react';
import { CarStats, Gear } from '../types';
import { ArrowLeft, ArrowRight, Fuel, MapPin, ShieldCheck } from 'lucide-react';

interface DashboardProps {
  stats: CarStats;
  onGearSelect: (gear: Gear) => void;
}

const GEARS: Gear[] = ['P', 'R', 'N', 'D'];

const Dashboard: React.FC<DashboardProps> = ({ stats, onGearSelect }) => {
  const maxGaugeSpeed = 140;
  const speedRatio = Math.min(stats.speed / maxGaugeSpeed, 1);
  const needleRotation = -90 + speedRatio * 180;
  const isOverSpeed = stats.speed > stats.speedLimit;

  const getFuelColor = (fuel: number) => {
    if (fuel > 50) return 'bg-accent';
    if (fuel > 20) return 'bg-warning';
    return 'bg-danger';
  };

  return (
    <footer
      aria-label="Tableau de bord du véhicule"
      className="bg-surface border-t border-border-subtle px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4 relative z-20 select-none"
    >
      {/* Left: Indicators & Interactive Gear Selector */}
      <div className="flex items-center gap-4 w-full md:w-1/3 justify-center md:justify-start">
        <div
          aria-label={stats.indicators === 'left' ? 'Clignotant gauche actif' : 'Clignotant gauche éteint'}
          className={`p-2.5 rounded-lg border transition-colors ${
            stats.indicators === 'left'
              ? 'bg-warning/15 border-warning text-warning'
              : 'bg-surface-elevated border-border-subtle text-text-muted'
          }`}
        >
          <ArrowLeft size={20} strokeWidth={2.2} aria-hidden="true" />
        </div>

        <div
          role="group"
          aria-label="Sélecteur de vitesse"
          className="flex items-center gap-1 bg-canvas-bg p-1 rounded-lg border border-border-subtle"
        >
          {GEARS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGearSelect(g)}
              aria-pressed={stats.gear === g}
              aria-label={`Rapport ${g}`}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-sm font-mono font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                stats.gear === g
                  ? 'bg-accent text-canvas-bg'
                  : 'text-text-muted hover:text-text-primary hover:bg-surface-elevated'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div
          aria-label={stats.indicators === 'right' ? 'Clignotant droit actif' : 'Clignotant droit éteint'}
          className={`p-2.5 rounded-lg border transition-colors ${
            stats.indicators === 'right'
              ? 'bg-warning/15 border-warning text-warning'
              : 'bg-surface-elevated border-border-subtle text-text-muted'
          }`}
        >
          <ArrowRight size={20} strokeWidth={2.2} aria-hidden="true" />
        </div>
      </div>

      {/* Center: Speedometer & Speed Limit Sign */}
      <div className="relative w-56 h-28 flex-shrink-0">
        <div className="absolute inset-0 overflow-hidden">
          <div className="w-56 h-56 rounded-full border-[12px] border-surface-elevated border-b-0 absolute top-0 left-0" />

          {[0, 20, 40, 60, 80, 100, 120, 140].map((tick, i) => {
            const rot = -90 + (i / 7) * 180;
            const isMajor = i % 2 === 0;
            return (
              <div
                key={tick}
                className="absolute top-28 left-28 w-0.5 h-28 origin-top"
                style={{ transform: `rotate(${rot}deg)` }}
              >
                <div
                  className={`w-full ${
                    isMajor ? 'h-3 bg-text-secondary' : 'h-1.5 bg-text-muted'
                  } absolute top-[-112px]`}
                />
              </div>
            );
          })}

          <div className="absolute top-12 left-1/2 -translate-x-1/2 text-center">
            <span
              className={`text-4xl font-mono tabular-nums font-bold tracking-tight ${
                isOverSpeed ? 'text-danger' : 'text-text-primary'
              }`}
            >
              {String(Math.floor(stats.speed)).padStart(3, '0')}
            </span>
            <div className="text-[11px] text-text-muted font-medium uppercase tracking-widest">
              km/h
            </div>
          </div>
        </div>

        {/* Speed Limit Road Sign */}
        <div
          aria-label={`Limitation actuelle : ${stats.speedLimit} km/h`}
          className={`absolute -top-1 -right-3 flex items-center justify-center w-12 h-12 rounded-full border-4 ${
            isOverSpeed
              ? 'border-danger bg-danger/15 text-danger'
              : 'border-danger bg-slate-100 text-slate-900'
          }`}
        >
          <span className="text-sm font-mono tabular-nums font-extrabold">{stats.speedLimit}</span>
        </div>

        {/* Needle */}
        <div
          className="absolute top-28 left-28 w-0.5 h-24 bg-danger origin-top z-10 rounded-full transition-transform duration-100 ease-out"
          style={{ transform: `rotate(${needleRotation}deg) translateY(-100%)` }}
        />
        <div className="absolute top-28 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-surface-elevated rounded-full border border-border-strong z-20" />
      </div>

      {/* Right: Distance & Fuel */}
      <div className="flex items-center gap-4 w-full md:w-1/3 justify-center md:justify-end">
        <div className="bg-canvas-bg px-3.5 py-2 rounded-lg border border-border-subtle flex items-center gap-3">
          <MapPin size={16} className="text-accent" aria-hidden="true" />
          <div>
            <div className="text-[10px] text-text-muted uppercase font-semibold tracking-wider">
              Distance
            </div>
            <div className="text-base font-mono tabular-nums font-bold text-text-primary leading-tight">
              {(stats.distance / 1000).toFixed(2)}{' '}
              <span className="text-xs text-text-muted font-sans font-normal">km</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-32">
          <div className="flex justify-between items-center text-xs">
            <span className="flex items-center gap-1 text-text-muted">
              <ShieldCheck size={13} aria-hidden="true" /> État
            </span>
            <span className="text-accent font-mono text-[11px] font-semibold">OK</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-1 text-text-muted">
                <Fuel size={13} aria-hidden="true" /> Carburant
              </span>
              <span
                className={`font-mono tabular-nums ${
                  stats.fuel < 20 ? 'text-danger font-semibold' : 'text-text-secondary'
                }`}
              >
                {Math.floor(stats.fuel)}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-canvas-bg rounded-full overflow-hidden border border-border-subtle">
              <div
                className={`h-full transition-transform duration-300 ease-out origin-left ${getFuelColor(
                  stats.fuel
                )}`}
                style={{ transform: `scaleX(${Math.max(0, Math.min(1, stats.fuel / 100))})` }}
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Dashboard;
