import React from 'react';
import { CarStats, Gear } from '../types';
import { ArrowLeft, ArrowRight, Fuel, MapPin, ShieldCheck } from 'lucide-react';

interface DashboardProps {
  stats: CarStats;
  onGearSelect: (gear: Gear) => void;
}

const GEARS: Gear[] = ['P', 'R', 'N', 'D'];
const ARC_RADIUS = 72;
const ARC_CIRCUMFERENCE = Math.PI * ARC_RADIUS;

const Dashboard: React.FC<DashboardProps> = ({ stats, onGearSelect }) => {
  const maxGaugeSpeed = 140;
  const speedRatio = Math.min(Math.max(stats.speed / maxGaugeSpeed, 0), 1);
  const strokeOffset = ARC_CIRCUMFERENCE * (1 - speedRatio);
  const isOverSpeed = stats.speed > stats.speedLimit;

  const getFuelColor = (fuel: number) => {
    if (fuel > 50) return 'bg-success';
    if (fuel > 20) return 'bg-warning';
    return 'bg-danger';
  };

  return (
    <footer
      aria-label="Tableau de bord du véhicule"
      className="bg-cockpit-surface border-t border-cockpit-border px-4 sm:px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4 relative z-20 select-none text-cockpit-text"
    >
      {/* Left: Indicators & Interactive Gear Selector */}
      <div className="flex items-center gap-3 w-full md:w-1/3 justify-center md:justify-start">
        <div
          aria-label={
            stats.indicators === 'left' ? 'Clignotant gauche actif' : 'Clignotant gauche éteint'
          }
          className={`p-2.5 rounded-lg border transition-colors ${
            stats.indicators === 'left'
              ? 'bg-warning/20 border-warning text-warning'
              : 'bg-cockpit-elevated border-cockpit-border text-cockpit-muted'
          }`}
        >
          <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
        </div>

        <div
          role="group"
          aria-label="Sélecteur de vitesse"
          className="flex items-center gap-1 bg-cockpit-bg p-1 rounded-lg border border-cockpit-border"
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
                  ? 'bg-accent text-white'
                  : 'text-cockpit-muted hover:text-cockpit-text hover:bg-cockpit-elevated'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div
          aria-label={
            stats.indicators === 'right' ? 'Clignotant droit actif' : 'Clignotant droit éteint'
          }
          className={`p-2.5 rounded-lg border transition-colors ${
            stats.indicators === 'right'
              ? 'bg-warning/20 border-warning text-warning'
              : 'bg-cockpit-elevated border-cockpit-border text-cockpit-muted'
          }`}
        >
          <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
        </div>
      </div>

      {/* Center: Precision SVG Speedometer & Official Speed Limit Sign */}
      <div className="relative flex items-center gap-4 flex-shrink-0">
        <div className="relative w-48 h-24">
          <svg viewBox="0 0 180 96" className="w-full h-full overflow-visible" aria-hidden="true">
            {/* Background track arc */}
            <path
              d="M 18 86 A 72 72 0 0 1 162 86"
              fill="none"
              stroke="#222936"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Dynamic progress arc */}
            <path
              d="M 18 86 A 72 72 0 0 1 162 86"
              fill="none"
              stroke={isOverSpeed ? '#DC2626' : '#3B82F6'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={ARC_CIRCUMFERENCE}
              strokeDashoffset={strokeOffset}
              style={{ transition: 'stroke-dashoffset 90ms linear, stroke 150ms ease' }}
            />
          </svg>

          <div className="absolute inset-x-0 bottom-0 text-center">
            <span
              className={`text-3xl font-mono tabular-nums font-extrabold tracking-tight ${
                isOverSpeed ? 'text-danger' : 'text-cockpit-text'
              }`}
            >
              {String(Math.floor(stats.speed)).padStart(3, '0')}
            </span>
            <div className="text-[10px] text-cockpit-muted font-mono uppercase tracking-widest -mt-0.5">
              km/h
            </div>
          </div>
        </div>

        {/* Speed Limit Plate */}
        <div
          aria-label={`Limitation actuelle : ${stats.speedLimit} km/h`}
          className={`flex flex-col items-center justify-center w-12 h-14 rounded-lg border-2 ${
            isOverSpeed
              ? 'border-danger bg-danger/20 text-danger'
              : 'border-slate-900 bg-white text-slate-900'
          }`}
        >
          <span className="text-[7px] font-extrabold uppercase tracking-tight leading-none">
            MAX
          </span>
          <span className="text-base font-mono tabular-nums font-extrabold leading-tight">
            {stats.speedLimit}
          </span>
        </div>
      </div>

      {/* Right: Distance & Fuel */}
      <div className="flex items-center gap-4 w-full md:w-1/3 justify-center md:justify-end">
        <div className="bg-cockpit-bg px-3.5 py-2 rounded-lg border border-cockpit-border flex items-center gap-2.5">
          <MapPin size={15} className="text-blue-400" aria-hidden="true" />
          <div>
            <div className="text-[10px] text-cockpit-muted uppercase font-semibold tracking-wider">
              Distance
            </div>
            <div className="text-sm font-mono tabular-nums font-bold text-cockpit-text leading-tight">
              {(stats.distance / 1000).toFixed(2)}{' '}
              <span className="text-xs text-cockpit-muted font-sans font-normal">km</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-32">
          <div className="flex justify-between items-center text-xs">
            <span className="flex items-center gap-1 text-cockpit-muted">
              <ShieldCheck size={13} aria-hidden="true" /> État
            </span>
            <span className="text-emerald-400 font-mono text-[11px] font-semibold">OK</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="flex items-center gap-1 text-cockpit-muted">
                <Fuel size={13} aria-hidden="true" /> Carburant
              </span>
              <span
                className={`font-mono tabular-nums ${
                  stats.fuel < 20 ? 'text-danger font-semibold' : 'text-cockpit-text'
                }`}
              >
                {Math.floor(stats.fuel)}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-cockpit-bg rounded-full overflow-hidden border border-cockpit-border">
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
