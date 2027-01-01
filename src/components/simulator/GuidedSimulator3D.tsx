import React, { useState, useCallback, useMemo } from 'react';
import { Jurisdiction, Personality } from '../../types';
import { JURISDICTIONS } from '../../data/jurisdictions';
import { getGuidedRoutes, GuidedRoute, DrivingSkill } from '../../data/guidedRoutes';
import { useTTS } from '../../hooks/useTTS';
import { useProgress } from '../../hooks/useProgress';
import DrivingScene3D, { SimPhase } from './DrivingScene3D';
import SignGraphic from '../quiz/SignGraphic';
import {
  ArrowLeft,
  Play,
  Shield,
  Volume2,
  VolumeX,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Award,
  RotateCcw,
  Eye,
  Compass,
  FastForward,
} from 'lucide-react';

interface GuidedSimulator3DProps {
  jurisdiction: Jurisdiction;
  personality: Personality;
  onExit: () => void;
}

interface WaypointResult {
  waypointId: string;
  title: string;
  skill: DrivingSkill;
  isCorrect: boolean;
  reference: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

const FEATURE_PHOTO_SCENES: Partial<Record<string, string>> = {
  school_zone: '/scenes/school-zone.jpg',
  school_bus: '/scenes/school-bus.jpg',
  roundabout: '/scenes/roundabout.jpg',
  four_way_stop: '/scenes/four-way-stop.jpg',
  emergency_corridor: '/scenes/emergency-corridor.jpg',
  winter_ice: '/scenes/winter-ice.jpg',
};

const ROUTE_COVER_IMAGES: Record<string, string> = {
  city_school: '/scenes/school-zone.jpg',
  intersections_roundabouts: '/scenes/roundabout.jpg',
  highway_winter: '/scenes/winter-ice.jpg',
};

const GuidedSimulator3D: React.FC<GuidedSimulator3DProps> = ({
  jurisdiction,
  personality,
  onExit,
}) => {
  const jConfig = JURISDICTIONS[jurisdiction];
  const routes = useMemo(() => getGuidedRoutes(jurisdiction), [jurisdiction]);
  const { progress, recordRouteCompletion } = useProgress();

  const [selectedRoute, setSelectedRoute] = useState<GuidedRoute | null>(null);
  const [waypointIndex, setWaypointIndex] = useState(0);
  const [phase, setPhase] = useState<SimPhase>('cruising');
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [results, setResults] = useState<WaypointResult[]>([]);
  const [routeFinished, setRouteFinished] = useState(false);

  // Live 3D telemetry
  const [speedKmh, setSpeedKmh] = useState(50);
  const [distanceMeters, setDistanceMeters] = useState(95);
  const [steerAngle, setSteerAngle] = useState(0);

  const isDemerit = jConfig.pointsMode === 'demerit';
  const [points, setPoints] = useState(isDemerit ? 0 : jConfig.maxPoints);

  const { speak, cancel: cancelTTS } = useTTS(isMuted);

  const startRoute = useCallback(
    (route: GuidedRoute) => {
      cancelTTS();
      setSelectedRoute(route);
      setWaypointIndex(0);
      setPhase('cruising');
      setSelectedChoice(null);
      setResults([]);
      setRouteFinished(false);
      setPoints(isDemerit ? 0 : jConfig.maxPoints);
      setSpeedKmh(route.waypoints[0]?.approachSpeed ?? 50);
      setDistanceMeters(95);
      speak(`Départ du ${route.title}. La voiture roule en mode guidé, observez bien la route.`, personality);
    },
    [cancelTTS, isDemerit, jConfig.maxPoints, speak, personality]
  );

  const handleReachDecision = useCallback(() => {
    setPhase('decision');
    const wp = selectedRoute?.waypoints[waypointIndex];
    if (wp) {
      speak(`${wp.title}. ${wp.question}`, personality);
    }
  }, [selectedRoute, waypointIndex, speak, personality]);

  const handleTelemetry = useCallback((speed: number, dist: number, steer: number) => {
    setSpeedKmh(speed);
    setDistanceMeters(dist);
    setSteerAngle(steer);
  }, []);

  const handleSelectOption = (idx: number) => {
    if (selectedChoice !== null || !selectedRoute) return;
    const wp = selectedRoute.waypoints[waypointIndex];
    if (!wp) return;

    const isCorrect = idx === wp.correctIndex;
    setSelectedChoice(idx);

    setResults((prev) => [
      ...prev,
      {
        waypointId: wp.id,
        title: wp.title,
        skill: wp.skill,
        isCorrect,
        reference: wp.reference,
      },
    ]);

    if (!isCorrect) {
      setPoints((prev) =>
        isDemerit
          ? Math.min(jConfig.maxPoints, prev + wp.demeritPenalty)
          : Math.max(0, prev - wp.demeritPenalty)
      );
      speak(wp.badConsequence, personality);
    } else {
      speak(wp.goodFeedback, personality);
    }
  };

  const handleExecuteManeuver = () => {
    cancelTTS();
    setPhase('maneuver');
  };

  const handleManeuverComplete = useCallback(() => {
    if (!selectedRoute) return;
    if (waypointIndex < selectedRoute.waypoints.length - 1) {
      setWaypointIndex((i) => i + 1);
      setSelectedChoice(null);
      setPhase('cruising');
    } else {
      const correctCount = results.filter((r) => r.isCorrect).length;
      const pct = Math.round((correctCount / Math.max(1, results.length)) * 100);
      recordRouteCompletion(selectedRoute.id, pct);
      setRouteFinished(true);
    }
  }, [selectedRoute, waypointIndex, results, recordRouteCompletion]);

  // 1. Route Selector Screen
  if (!selectedRoute) {
    const masteredRoutesCount = routes.filter(
      (r) => (progress.completedRoutes[r.id]?.bestPct ?? 0) >= 75
    ).length;
    const routesProgressPct = Math.round((masteredRoutesCount / Math.max(1, routes.length)) * 100);

    return (
      <div className="min-h-[100dvh] w-full bg-canvas-bg overflow-x-clip safe-padding">
        <div className="max-w-5xl mx-auto p-4 sm:p-6 md:p-10 pb-12">
          <button
            type="button"
            onClick={() => {
              cancelTTS();
              onExit();
            }}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm text-text-secondary hover:text-text-primary transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-2"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Retour à l&apos;accueil</span>
          </button>

          <div className="pb-6 mb-8 border-b border-border-subtle space-y-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-accent font-semibold mb-1">
                Simulateur 3D Autonome · {jConfig.authority}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                Conduite interactive guidée en 3D
              </h1>
              <p className="text-sm text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
                La voiture avance automatiquement en vue poste de conduite 3D. À chaque situation
                réelle (zone scolaire, rond-point, 4-arrêts, autobus scolaire, corridor de sécurité,
                hiver), elle s&apos;arrête pour tester votre décision avant d&apos;exécuter la manœuvre.
              </p>
            </div>

            <div className="bg-surface border border-border-subtle rounded-xl p-3.5 max-w-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-text-primary">
                  Progression des trajets 3D ({masteredRoutesCount}/{routes.length} maîtrisés)
                </span>
                <span className="font-mono tabular-nums font-bold text-accent">
                  {routesProgressPct}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-canvas-bg border border-border-subtle overflow-hidden">
                <div
                  className={`h-full transition-transform duration-300 ease-out origin-left ${
                    routesProgressPct === 100 ? 'bg-success' : 'bg-accent'
                  }`}
                  style={{
                    transform: `scaleX(${Math.max(0.02, Math.min(1, routesProgressPct / 100))})`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {routes.map((route) => {
              const coverSrc = ROUTE_COVER_IMAGES[route.id];
              const completion = progress.completedRoutes[route.id];
              const routePassed = (completion?.bestPct ?? 0) >= 75;
              return (
              <div
                key={route.id}
                className={`bg-surface border rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between ${
                  routePassed ? 'border-success/50' : 'border-border-subtle'
                }`}
              >
                <div>
                  {coverSrc && (
                    <div className="h-36 w-full overflow-hidden bg-cockpit-bg border-b border-border-subtle relative">
                      <img
                        src={coverSrc}
                        alt={route.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-2.5 left-2.5 text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-cockpit-bg/85 text-white backdrop-blur-sm">
                        {route.difficulty}
                      </span>
                      {completion ? (
                        <span
                          className={`absolute top-2.5 right-2.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full backdrop-blur-sm ${
                            routePassed
                              ? 'bg-emerald-600/95 text-white'
                              : 'bg-amber-600/95 text-white'
                          }`}
                        >
                          {routePassed ? `✓ Validé · ${completion.bestPct}%` : `Meilleur · ${completion.bestPct}%`}
                        </span>
                      ) : (
                        <span className="absolute top-2.5 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-cockpit-bg/85 text-cockpit-muted backdrop-blur-sm">
                          {route.durationLabel}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-5 space-y-3">
                    <h2 className="text-base font-bold text-text-primary">{route.title}</h2>
                    <p className="text-xs text-text-secondary leading-relaxed">{route.subtitle}</p>

                    <ul className="space-y-1.5 pt-2 border-t border-border-subtle">
                      {route.waypoints.map((wp, idx) => (
                        <li
                          key={wp.id}
                          className="text-xs text-text-secondary flex items-center gap-2"
                        >
                          <span className="w-4 h-4 rounded-full bg-surface-elevated text-text-muted font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                            {idx + 1}
                          </span>
                          <span className="truncate">{wp.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => startRoute(route)}
                    className="w-full min-h-[46px] px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <Play size={16} fill="currentColor" aria-hidden="true" />
                    <span>Démarrer ce trajet 3D</span>
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. End-of-Route Practical Driving Evaluation Report
  if (routeFinished) {
    const correctCount = results.filter((r) => r.isCorrect).length;
    const pct = Math.round((correctCount / Math.max(1, results.length)) * 100);
    const passed = pct >= 75;

    const skillsMap = results.reduce<Record<string, { ok: number; total: number }>>((acc, r) => {
      const cur = acc[r.skill] ?? { ok: 0, total: 0 };
      acc[r.skill] = { ok: cur.ok + (r.isCorrect ? 1 : 0), total: cur.total + 1 };
      return acc;
    }, {});

    return (
      <div className="min-h-[100dvh] w-full bg-canvas-bg overflow-x-clip safe-padding">
        <div className="min-h-[100dvh] max-w-2xl mx-auto p-4 sm:p-6 md:p-10 pb-12 flex items-start sm:items-center">
          <div className="bg-surface border border-border-subtle rounded-2xl p-6 sm:p-8 shadow-sm w-full space-y-6">
            <div className="text-center">
              <Award
                size={44}
                className={`mx-auto mb-3 ${passed ? 'text-success' : 'text-warning'}`}
                aria-hidden="true"
              />
              <h2 className="text-2xl font-bold text-text-primary">
                Bilan de conduite · {selectedRoute.title}
              </h2>
              <p className="text-xs font-mono text-text-muted mt-1">{jConfig.authority}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-canvas-bg p-4 rounded-xl border border-border-subtle">
                <div className="text-3xl font-mono tabular-nums font-extrabold text-text-primary">
                  {correctCount}/{results.length}
                </div>
                <div className="text-xs text-text-muted mt-0.5">Décisions sécuritaires ({pct}%)</div>
              </div>
              <div className="bg-canvas-bg p-4 rounded-xl border border-border-subtle">
                <div className="text-3xl font-mono tabular-nums font-extrabold text-text-primary">
                  {points}/{jConfig.maxPoints}
                </div>
                <div className="text-xs text-text-muted mt-0.5">{jConfig.pointsLabel}</div>
              </div>
            </div>

            <div className="space-y-2 bg-canvas-bg p-4 rounded-xl border border-border-subtle">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Évaluation par compétence
              </div>
              {Object.entries(skillsMap).map(([skill, st]) => (
                <div
                  key={skill}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-border-subtle last:border-b-0"
                >
                  <span className="font-semibold text-text-primary">{skill}</span>
                  <span
                    className={`font-mono font-bold ${
                      st.ok === st.total ? 'text-success' : 'text-warning'
                    }`}
                  >
                    {st.ok}/{st.total} maîtrisé
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => startRoute(selectedRoute)}
                className="flex-1 min-h-[48px] px-4 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Refaire ce trajet
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelTTS();
                  setSelectedRoute(null);
                }}
                className="flex-1 min-h-[48px] px-4 py-3 bg-surface-elevated hover:bg-surface-hover border border-border-strong text-text-primary font-semibold rounded-xl transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Choisir un autre trajet
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Active 3D Autonomous Driving Session
  const waypoint = selectedRoute.waypoints[waypointIndex];
  const isAnswered = selectedChoice !== null;
  const isCorrect = isAnswered && selectedChoice === waypoint.correctIndex;

  return (
    <div className="fixed inset-0 h-[100dvh] w-full z-50 bg-cockpit-bg flex flex-col overflow-hidden text-cockpit-text">
      {/* Top Cockpit Telemetry Bar */}
      <header className="min-h-[56px] safe-top bg-cockpit-surface/95 border-b border-cockpit-border px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 sm:gap-3 shrink-0 z-20">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              cancelTTS();
              setSelectedRoute(null);
            }}
            aria-label="Quitter le trajet 3D"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-cockpit-bg hover:bg-cockpit-elevated border border-cockpit-border text-cockpit-text transition-colors shrink-0"
          >
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-cockpit-text truncate">{selectedRoute.title}</div>
            <div className="text-[11px] font-mono text-cockpit-muted truncate">
              Situation {waypointIndex + 1}/{selectedRoute.waypoints.length} · {waypoint.skill}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cockpit-bg border border-cockpit-border text-xs font-mono tabular-nums">
            <Shield size={14} className="text-blue-400" aria-hidden="true" />
            <span>
              {points}/{jConfig.maxPoints}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Activer la voix du moniteur' : 'Couper la voix'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-cockpit-bg hover:bg-cockpit-elevated border border-cockpit-border text-cockpit-text"
          >
            {isMuted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Continuous Route Progress Bar (0% -> 100%) */}
      <div className="h-1.5 w-full bg-cockpit-elevated shrink-0 z-20">
        <div
          className="h-full bg-blue-500 transition-transform duration-300 ease-out origin-left"
          style={{
            transform: `scaleX(${Math.max(
              0.04,
              Math.min(
                1,
                (results.length + (phase === 'maneuver' ? 0.85 : phase === 'decision' ? 0.45 : 0.15)) /
                  Math.max(1, selectedRoute.waypoints.length)
              )
            )})`,
          }}
        />
      </div>

      {/* Main 3D Viewport + Rear-View Mirror + Decision Overlay */}
      <div className="flex-1 relative min-h-0">
        <DrivingScene3D
          key={`${selectedRoute.id}_${waypoint.id}`}
          jurisdiction={jurisdiction}
          feature={waypoint.feature}
          weather={waypoint.weather}
          phase={phase}
          maneuver={waypoint.maneuver}
          approachSpeed={waypoint.approachSpeed}
          targetSpeed={waypoint.targetSpeedAfter}
          onReachDecisionPoint={handleReachDecision}
          onManeuverComplete={handleManeuverComplete}
          onTelemetry={handleTelemetry}
        />

        {/* Photorealistic Windshield Freeze-Frame Overlay during Decision Phase */}
        {phase === 'decision' && FEATURE_PHOTO_SCENES[waypoint.feature] && (
          <div className="absolute inset-0 z-[5] pointer-events-none bg-cockpit-bg">
            <img
              src={FEATURE_PHOTO_SCENES[waypoint.feature]}
              alt={waypoint.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/45" />
          </div>
        )}

        {/* Animated Windshield Wipers under Rain or Snow */}
        {(waypoint.weather === 'rainy' || waypoint.weather === 'snowy') && phase !== 'decision' && (
          <div className="absolute inset-x-0 bottom-0 h-44 pointer-events-none z-[6] overflow-hidden opacity-45">
            <svg viewBox="0 0 400 180" className="w-full h-full" aria-hidden="true">
              <g className="wiper-arm" style={{ transformOrigin: '130px 180px' }}>
                <line x1="130" y1="180" x2="130" y2="32" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
              </g>
              <g className="wiper-arm" style={{ transformOrigin: '290px 180px' }}>
                <line x1="290" y1="180" x2="290" y2="36" stroke="#0f172a" strokeWidth="6" strokeLinecap="round" />
              </g>
            </svg>
          </div>
        )}

        {/* Live Rear-View Mirror HUD (Top-Center) */}
        <div
          className={`absolute top-2.5 sm:top-3 left-1/2 -translate-x-1/2 z-10 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl border-2 backdrop-blur-md flex items-center gap-2 sm:gap-2.5 shadow-lg w-[calc(100%-1.5rem)] sm:w-auto max-w-md ${
            waypoint.mirrorAlert
              ? 'bg-danger/90 border-red-300 text-white'
              : 'bg-cockpit-surface/90 border-cockpit-border text-cockpit-text'
          }`}
        >
          <Eye size={15} className="shrink-0" aria-hidden="true" />
          <div className="text-[11px] sm:text-xs leading-tight min-w-0">
            <span className="font-mono uppercase text-[9px] sm:text-[10px] opacity-80 block">
              Rétroviseur central / latéral
            </span>
            <span className="font-semibold block truncate">{waypoint.mirrorStatus}</span>
          </div>
        </div>

        {/* Approach Banner during Autonomous Cruising */}
        {phase === 'cruising' && (
          <div className="absolute bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-10 bg-cockpit-surface/95 backdrop-blur-md border border-cockpit-border rounded-xl px-3.5 sm:px-4 py-2.5 flex items-center justify-between sm:justify-start gap-2.5 sm:gap-3 shadow-lg sm:max-w-lg">
            <div className="flex items-center gap-2 min-w-0">
              <Compass size={16} className="text-blue-400 shrink-0" aria-hidden="true" />
              <div className="text-xs min-w-0">
                <span className="text-cockpit-muted hidden sm:inline">Conduite autonome · </span>
                <strong className="text-cockpit-text truncate block sm:inline">
                  {waypoint.title}
                </strong>
                <span className="font-mono tabular-nums text-blue-400 sm:ml-2 block sm:inline">
                  dans {distanceMeters} m
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReachDecision}
              className="min-h-[38px] px-3 py-1.5 rounded-lg bg-cockpit-elevated hover:bg-accent text-xs font-semibold text-cockpit-text hover:text-white transition-colors flex items-center gap-1 shrink-0"
            >
              <FastForward size={13} aria-hidden="true" />
              Analyser
            </button>
          </div>
        )}

        {/* Maneuver Executing Pill */}
        {phase === 'maneuver' && (
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-10 bg-emerald-600/95 text-white rounded-xl px-4 py-2 text-xs font-semibold shadow-lg whitespace-nowrap max-w-[92%] truncate">
            Exécution de la manœuvre sécuritaire en cours...
          </div>
        )}

        {/* Interactive Decision Overlay (Mobile Bottom Sheet / Desktop Right Dock) */}
        {phase === 'decision' && (
          <div className="animate-sheet-up absolute inset-x-0 bottom-0 max-h-[66dvh] md:max-h-none md:inset-x-auto md:right-4 md:top-20 md:bottom-4 md:w-[440px] z-20 bg-surface text-text-primary rounded-t-2xl md:rounded-2xl border-t md:border border-border-subtle shadow-2xl overflow-y-auto smooth-scroll flex flex-col">
            {/* Mobile Bottom Sheet Grabber Handle */}
            <div className="md:hidden pt-2.5 pb-1 flex justify-center shrink-0">
              <span className="w-10 h-1 rounded-full bg-border-strong" aria-hidden="true" />
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 sm:space-y-4">
              {/* Header + Official Sign */}
              <div className="flex items-start gap-3 sm:gap-4 pb-3 border-b border-border-subtle">
                <div className="w-16 sm:w-20 p-2 bg-canvas-bg rounded-xl border border-border-subtle shrink-0 flex items-center justify-center [&>div>svg]:w-full [&>div>svg]:h-auto">
                  <SignGraphic type={waypoint.signType} subPlate={waypoint.subPlate} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-accent font-bold">
                    Arrêt-décision · {waypoint.skill}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-text-primary leading-snug mt-0.5">
                    {waypoint.title}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                    {waypoint.context}
                  </p>
                </div>
              </div>

              <p className="text-sm font-bold text-text-primary leading-snug">
                {waypoint.question}
              </p>

              {/* Decision Options */}
              <div className="space-y-2">
                {waypoint.options.map((opt, idx) => {
                  let cls =
                    'w-full min-h-[46px] px-3.5 py-2.5 text-left rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-start gap-2.5 ';
                  if (!isAnswered) {
                    cls +=
                      'bg-canvas-bg border-border-subtle hover:bg-surface-elevated hover:border-border-strong text-text-primary';
                  } else if (idx === waypoint.correctIndex) {
                    cls += 'bg-success/15 border-success text-text-primary';
                  } else if (idx === selectedChoice) {
                    cls += 'bg-danger/15 border-danger text-text-primary';
                  } else {
                    cls += 'bg-surface border-border-subtle text-text-muted opacity-55';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={cls}
                    >
                      <span className="w-5 h-5 rounded bg-surface border border-border-strong font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 text-text-secondary">
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="flex-1">{opt}</span>
                      {isAnswered && idx === waypoint.correctIndex && (
                        <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                      {isAnswered && idx === selectedChoice && idx !== waypoint.correctIndex && (
                        <XCircle size={16} className="text-danger shrink-0 mt-0.5" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Cause -> Effect Consequence & Continue */}
              {isAnswered && (
                <div className="space-y-3 pt-2 border-t border-border-subtle">
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed border ${
                      isCorrect
                        ? 'bg-success/10 border-success/30 text-text-primary'
                        : 'bg-danger/10 border-danger/30 text-text-primary'
                    }`}
                  >
                    <div className="font-bold mb-1">
                      {isCorrect ? 'Bonne décision :' : 'Conséquence réelle :'}
                    </div>
                    <p>{isCorrect ? waypoint.goodFeedback : waypoint.badConsequence}</p>
                    <p className="text-text-secondary mt-1.5">{waypoint.explanation}</p>
                    <div className="font-mono text-[10px] text-text-muted mt-1.5">
                      Réf. {waypoint.reference}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleExecuteManeuver}
                    className="w-full min-h-[46px] px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span>Exécuter la manœuvre &amp; continuer</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom First-Person Cockpit Dashboard (Steering Wheel + Speedometer + Limit) */}
      <footer className="min-h-[72px] sm:h-20 safe-bottom bg-cockpit-surface border-t border-cockpit-border px-3 sm:px-8 py-2 flex items-center justify-between gap-3 sm:gap-4 shrink-0 z-20">
        {/* Turning SVG Steering Wheel */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <svg
            className="w-10 h-10 sm:w-12 sm:h-12 shrink-0"
            viewBox="0 0 64 64"
            aria-hidden="true"
            style={{
              transform: `rotate(${steerAngle}deg)`,
              transition: 'transform 120ms linear',
            }}
          >
            <circle cx="32" cy="32" r="26" fill="none" stroke="#475569" strokeWidth="6" />
            <circle cx="32" cy="32" r="7" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
            <line x1="10" y1="32" x2="25" y2="32" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1="39" y1="32" x2="54" y2="32" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <line x1="32" y1="39" x2="32" y2="55" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div className="hidden sm:block text-xs">
            <div className="font-semibold text-cockpit-text">Pilotage guidé</div>
            <div className="text-[11px] text-cockpit-muted font-mono">
              {phase === 'cruising'
                ? 'Approche autonome'
                : phase === 'decision'
                  ? 'En attente de décision'
                  : 'Manœuvre en cours'}
            </div>
          </div>
        </div>

        {/* Center Digital Speedometer */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-mono tabular-nums font-extrabold text-cockpit-text leading-none">
              {String(speedKmh).padStart(2, '0')}
            </div>
            <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-cockpit-muted">
              km/h
            </div>
          </div>

          <div className="flex flex-col items-center justify-center w-10 h-11 sm:w-11 sm:h-12 rounded-lg border-2 border-slate-900 bg-white text-slate-900 shrink-0">
            <span className="text-[7px] font-extrabold uppercase leading-none">MAX</span>
            <span className="text-xs sm:text-sm font-mono tabular-nums font-extrabold leading-tight">
              {phase === 'maneuver' && waypoint.targetSpeedAfter > 0
                ? waypoint.targetSpeedAfter
                : waypoint.speedLimitBefore}
            </span>
          </div>
        </div>

        {/* Right: Route Progress Dots */}
        <div className="flex items-center gap-1.5" aria-label="Progression du trajet">
          {selectedRoute.waypoints.map((wp, idx) => {
            const done = idx < results.length;
            const ok = done ? results[idx]?.isCorrect : false;
            return (
              <span
                key={wp.id}
                className={`w-2.5 h-2.5 rounded-full ${
                  idx === waypointIndex
                    ? 'bg-blue-400 scale-125'
                    : done
                      ? ok
                        ? 'bg-emerald-400'
                        : 'bg-red-400'
                      : 'bg-cockpit-elevated border border-cockpit-border'
                }`}
              />
            );
          })}
        </div>
      </footer>
    </div>
  );
};

export default GuidedSimulator3D;
