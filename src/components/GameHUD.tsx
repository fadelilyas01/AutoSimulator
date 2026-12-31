import React from 'react';
import { Mission } from '../hooks/useGameLogic';
import { Jurisdiction, WeatherCondition } from '../types';
import { JURISDICTIONS } from '../data/jurisdictions';
import {
  Shield,
  Target,
  Trophy,
  AlertTriangle,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Sun,
  CloudRain,
  CloudFog,
  Snowflake,
  LogOut,
} from 'lucide-react';

interface GameHUDProps {
  jurisdiction: Jurisdiction;
  points: number;
  currentMission: Mission | null;
  weather: WeatherCondition;
  isPaused: boolean;
  isMuted: boolean;
  isGameOver: boolean;
  missionSuccess: boolean;
  sessionSummary: string | null;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onRestart: () => void;
}

const WEATHER_META: Record<WeatherCondition, { label: string; icon: React.ReactNode }> = {
  sunny: { label: 'Clair', icon: <Sun size={14} aria-hidden="true" /> },
  rainy: { label: 'Pluie', icon: <CloudRain size={14} aria-hidden="true" /> },
  foggy: { label: 'Brouillard', icon: <CloudFog size={14} aria-hidden="true" /> },
  snowy: { label: 'Neige / Verglas', icon: <Snowflake size={14} aria-hidden="true" /> },
};

const GameHUD: React.FC<GameHUDProps> = ({
  jurisdiction,
  points,
  currentMission,
  weather,
  isPaused,
  isMuted,
  isGameOver,
  missionSuccess,
  sessionSummary,
  onTogglePause,
  onToggleMute,
  onRestart,
}) => {
  const jConfig = JURISDICTIONS[jurisdiction];
  const isDemerit = jConfig.pointsMode === 'demerit';

  const getPointsColor = () => {
    if (isDemerit) {
      if (points === 0) return 'text-emerald-400';
      if (points < jConfig.maxPoints - 1) return 'text-amber-400';
      return 'text-red-400';
    }
    if (points >= 9) return 'text-emerald-400';
    if (points >= 5) return 'text-amber-400';
    return 'text-red-400';
  };

  const weatherInfo = WEATHER_META[weather];

  return (
    <>
      {/* Unified Top Cockpit Telemetry Bar (Zero overlapping floating boxes) */}
      <div className="absolute inset-x-0 top-0 z-30 bg-cockpit-surface/95 backdrop-blur-sm border-b border-cockpit-border px-3 sm:px-5 py-2.5 flex items-center justify-between gap-3 text-cockpit-text">
        {/* Left: License / Demerit Points */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Shield className={`w-5 h-5 ${getPointsColor()}`} aria-hidden="true" />
          <div className="leading-tight">
            <div className="text-[10px] text-cockpit-muted uppercase tracking-wider font-semibold">
              {jConfig.pointsLabel}
            </div>
            <div className={`text-base font-mono tabular-nums font-bold ${getPointsColor()}`}>
              {points}
              <span className="text-xs text-cockpit-muted font-normal"> / {jConfig.maxPoints}</span>
            </div>
          </div>
        </div>

        {/* Center: Active Mission Progress */}
        {currentMission ? (
          <div className="hidden md:flex items-center gap-3 flex-1 max-w-md bg-cockpit-bg px-3.5 py-1.5 rounded-lg border border-cockpit-border">
            <Target className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-cockpit-text truncate">
                  {currentMission.title}
                </span>
                <span className="font-mono tabular-nums text-cockpit-muted shrink-0">
                  {Math.round(currentMission.progress)}%
                </span>
              </div>
              <div className="w-full bg-cockpit-elevated rounded-full h-1.5 overflow-hidden mt-1">
                <div
                  className="h-full bg-blue-500 transition-transform duration-150 ease-out origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, currentMission.progress / 100))})`,
                  }}
                />
              </div>
            </div>
          </div>
        ) : (
          <span className="hidden md:inline text-xs font-mono text-cockpit-muted">
            {jConfig.authority}
          </span>
        )}

        {/* Right: Weather + Quick Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="hidden sm:flex px-2.5 py-1.5 bg-cockpit-bg border border-cockpit-border rounded-lg text-xs text-cockpit-muted items-center gap-1.5"
            aria-label={`Météo actuelle : ${weatherInfo.label}`}
          >
            {weatherInfo.icon}
            <span>{weatherInfo.label}</span>
          </div>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Reprendre la conduite' : 'Mettre en pause'}
            className="p-2 bg-cockpit-bg hover:bg-cockpit-elevated border border-cockpit-border rounded-lg text-cockpit-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
            className="p-2 bg-cockpit-bg hover:bg-cockpit-elevated border border-cockpit-border rounded-lg text-cockpit-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isMuted ? <VolumeX size={15} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Quitter vers le menu principal"
            className="p-2 bg-cockpit-bg hover:bg-danger/20 border border-cockpit-border rounded-lg text-cockpit-muted hover:text-red-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <LogOut size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Pause Overlay */}
      {isPaused && !isGameOver && !missionSuccess && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Session en pause"
          className="absolute inset-0 bg-cockpit-bg/85 backdrop-blur-sm flex items-center justify-center z-40 p-6"
        >
          <div className="bg-cockpit-surface border border-cockpit-border rounded-2xl p-6 max-w-sm w-full text-center space-y-4 text-cockpit-text">
            <h2 className="text-xl font-bold">Conduite en pause</h2>
            <p className="text-xs text-cockpit-muted leading-relaxed">
              Flèches pour conduire · 1/2/3/4 ou P/R/N/D pour les vitesses · Q/E clignotants · H
              klaxon
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onTogglePause}
                className="flex-1 min-h-[44px] px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Reprendre
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 min-h-[44px] px-4 py-2.5 bg-cockpit-elevated hover:bg-cockpit-bg border border-cockpit-border text-cockpit-text font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay */}
      {isGameOver && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Permis révoqué"
          className="absolute inset-0 bg-cockpit-bg/90 backdrop-blur-sm flex items-center justify-center z-50 p-6"
        >
          <div className="bg-cockpit-surface border border-danger/50 rounded-2xl p-8 max-w-md w-full text-center space-y-4 text-cockpit-text">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto" aria-hidden="true" />
            <h2 className="text-2xl font-bold">Permis révoqué</h2>
            <p className="text-sm text-cockpit-muted">
              {isDemerit
                ? `Vous avez atteint la limite de ${jConfig.maxPoints} points d'inaptitude (${jConfig.shortName}).`
                : 'Votre solde de points est arrivé à zéro.'}
            </p>
            {sessionSummary && (
              <p className="text-xs text-cockpit-text bg-cockpit-bg border border-cockpit-border p-3.5 rounded-lg text-left leading-relaxed">
                {sessionSummary}
              </p>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[48px] px-5 py-3 bg-danger hover:bg-red-700 text-white font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              Retour au menu
            </button>
          </div>
        </div>
      )}

      {/* Mission Success Overlay */}
      {missionSuccess && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Missions réussies"
          className="absolute inset-0 bg-cockpit-bg/90 backdrop-blur-sm flex items-center justify-center z-50 p-6"
        >
          <div className="bg-cockpit-surface border border-success/50 rounded-2xl p-8 max-w-md w-full text-center space-y-4 text-cockpit-text">
            <Trophy className="w-12 h-12 text-emerald-400 mx-auto" aria-hidden="true" />
            <h2 className="text-2xl font-bold">Parcours validé</h2>
            <p className="text-sm text-cockpit-muted">
              Toutes les missions ont été accomplies ({points}/{jConfig.maxPoints}{' '}
              {isDemerit ? "points d'inaptitude" : 'points'}).
            </p>
            {sessionSummary && (
              <p className="text-xs text-cockpit-text bg-cockpit-bg border border-cockpit-border p-3.5 rounded-lg text-left leading-relaxed">
                {sessionSummary}
              </p>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[48px] px-5 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Nouvelle session
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GameHUD;
