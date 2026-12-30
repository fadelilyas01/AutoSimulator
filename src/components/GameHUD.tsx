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
      if (points === 0) return 'text-accent';
      if (points < jConfig.maxPoints - 1) return 'text-warning';
      return 'text-danger';
    }
    if (points >= 9) return 'text-accent';
    if (points >= 5) return 'text-warning';
    return 'text-danger';
  };

  const weatherInfo = WEATHER_META[weather];

  return (
    <>
      {/* Top Left: License Points & Quick Controls */}
      <div className="absolute top-4 left-4 z-30 flex flex-col gap-2">
        <div className="bg-surface/95 backdrop-blur-sm rounded-xl px-4 py-3 border border-border-subtle flex items-center gap-3">
          <Shield className={`w-6 h-6 ${getPointsColor()}`} aria-hidden="true" />
          <div>
            <div className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">
              {jConfig.pointsLabel}
            </div>
            <div className={`text-2xl font-mono tabular-nums font-bold leading-none ${getPointsColor()}`}>
              {points}
              <span className="text-sm text-text-muted font-normal"> / {jConfig.maxPoints}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Reprendre la conduite' : 'Mettre en pause'}
            className="p-2 bg-surface/95 hover:bg-surface-elevated border border-border-subtle rounded-lg text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
            className="p-2 bg-surface/95 hover:bg-surface-elevated border border-border-subtle rounded-lg text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {isMuted ? (
              <VolumeX size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
          </button>

          <div
            className="px-2.5 py-2 bg-surface/95 border border-border-subtle rounded-lg text-xs text-text-secondary flex items-center gap-1.5"
            aria-label={`Météo actuelle : ${weatherInfo.label}`}
          >
            {weatherInfo.icon}
            <span>{weatherInfo.label}</span>
          </div>

          <button
            type="button"
            onClick={onRestart}
            aria-label="Quitter vers le menu principal"
            className="p-2 bg-surface/95 hover:bg-surface-elevated border border-border-subtle rounded-lg text-text-secondary hover:text-danger transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Top Center: Active Mission */}
      {currentMission && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-surface/95 backdrop-blur-sm rounded-xl px-4 py-3 border border-border-subtle min-w-[280px] max-w-sm">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-accent" aria-hidden="true" />
              <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">
                {currentMission.title}
              </span>
            </div>
            <span className="text-xs font-mono tabular-nums text-text-muted">
              {Math.round(currentMission.progress)}%
            </span>
          </div>
          <p className="text-text-secondary text-xs mb-2.5">{currentMission.description}</p>
          <div className="w-full bg-canvas-bg rounded-full h-1.5 overflow-hidden border border-border-subtle">
            <div
              className="h-full bg-accent transition-transform duration-150 ease-out origin-left"
              style={{ transform: `scaleX(${Math.max(0, Math.min(1, currentMission.progress / 100))})` }}
            />
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {isPaused && !isGameOver && !missionSuccess && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Session en pause"
          className="absolute inset-0 bg-canvas-bg/80 backdrop-blur-sm flex items-center justify-center z-40 p-6"
        >
          <div className="bg-surface border border-border-subtle rounded-xl p-6 max-w-sm w-full text-center space-y-4">
            <h2 className="text-xl font-bold text-text-primary">Conduite en pause</h2>
            <p className="text-sm text-text-secondary">
              Flèches pour conduire · 1/2/3/4 ou P/R/N/D pour les vitesses · Q/E clignotants · H klaxon
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onTogglePause}
                className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent-hover text-canvas-bg font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Reprendre
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="flex-1 px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle text-text-primary font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
          aria-label="Permis suspendu"
          className="absolute inset-0 bg-canvas-bg/85 backdrop-blur-sm flex items-center justify-center z-50 p-6"
        >
          <div className="bg-surface border border-danger/40 rounded-xl p-8 max-w-md w-full text-center space-y-4">
            <AlertTriangle className="w-12 h-12 text-danger mx-auto" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-text-primary">Permis révoqué</h2>
            <p className="text-sm text-text-secondary">
              {isDemerit
                ? `Vous avez atteint la limite de ${jConfig.maxPoints} points d'inaptitude (${jConfig.shortName}).`
                : 'Votre solde de points est arrivé à zéro.'}
            </p>
            {sessionSummary && (
              <p className="text-sm text-text-secondary bg-surface-elevated border border-border-subtle p-3.5 rounded-lg text-left leading-relaxed">
                {sessionSummary}
              </p>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="w-full px-5 py-3 bg-danger hover:bg-red-700 text-white font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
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
          className="absolute inset-0 bg-canvas-bg/85 backdrop-blur-sm flex items-center justify-center z-50 p-6"
        >
          <div className="bg-surface border border-accent/40 rounded-xl p-8 max-w-md w-full text-center space-y-4">
            <Trophy className="w-12 h-12 text-accent mx-auto" aria-hidden="true" />
            <h2 className="text-2xl font-bold text-text-primary">Parcours validé</h2>
            <p className="text-sm text-text-secondary">
              Toutes les missions de conduite ont été accomplies ({points}/{jConfig.maxPoints}{' '}
              {isDemerit ? "points d'inaptitude" : 'points'}).
            </p>
            {sessionSummary && (
              <p className="text-sm text-text-secondary bg-surface-elevated border border-border-subtle p-3.5 rounded-lg text-left leading-relaxed">
                {sessionSummary}
              </p>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="w-full px-5 py-3 bg-accent hover:bg-accent-hover text-canvas-bg font-semibold rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
