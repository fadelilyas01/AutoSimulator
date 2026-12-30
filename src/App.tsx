import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import Dashboard from './components/Dashboard';
import InstructorChat from './components/InstructorChat';
import QuizView from './components/QuizView';
import QuizMenu from './components/QuizMenu';
import PersonalitySelector from './components/PersonalitySelector';
import GameHUD from './components/GameHUD';
import PrivacyView from './components/PrivacyView';
import {
  GameState,
  CarStats,
  GameEvent,
  Gear,
  InstructorMessage,
  Jurisdiction,
  Personality,
  QuizMode,
} from './types';
import { INITIAL_STATS } from './constants';
import { JURISDICTION_LIST, JURISDICTIONS } from './data/jurisdictions';
import { getInstructorFeedback, evaluateSession } from './services/geminiService';
import { useTTS } from './hooks/useTTS';
import { useGameLogic } from './hooks/useGameLogic';
import { generateSafeId } from './utils/validation';
import { Play, BookOpen, Car, ShieldCheck } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>('qc');
  const [sessionKey, setSessionKey] = useState(0);
  const [stats, setStats] = useState<CarStats>(INITIAL_STATS);
  const [selectedGear, setSelectedGear] = useState<Gear>('P');
  const [messages, setMessages] = useState<InstructorMessage[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [forcedQuizType, setForcedQuizType] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [sessionSummary, setSessionSummary] = useState<string | null>(null);

  const [quizMode, setQuizMode] = useState<QuizMode>('libre');
  const [quizCategory, setQuizCategory] = useState<string | null>(null);
  const [showQuizMenu, setShowQuizMenu] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [personality, setPersonality] = useState<Personality>('strict');

  const sessionStartRef = useRef<number>(Date.now());
  const startMissionTimeoutRef = useRef<number | null>(null);
  const feedbackAbortRef = useRef<AbortController | null>(null);

  const { speak, cancel: cancelTTS } = useTTS(isMuted);

  const {
    points,
    currentMission,
    infractions,
    isGameOver,
    missionSuccess,
    handleInfraction,
    updateMission,
    startNextMission,
    resetGame,
  } = useGameLogic(jurisdiction);

  // Cleanup timers and pending requests on unmount
  useEffect(() => {
    return () => {
      if (startMissionTimeoutRef.current !== null) {
        window.clearTimeout(startMissionTimeoutRef.current);
      }
      feedbackAbortRef.current?.abort();
    };
  }, []);

  // Generate session summary when session ends
  useEffect(() => {
    if (!isGameOver && !missionSuccess) return;

    const controller = new AbortController();
    const durationSec = Math.max(1, (Date.now() - sessionStartRef.current) / 1000);

    void evaluateSession(
      infractions,
      durationSec,
      stats.distance,
      personality,
      controller.signal
    ).then((summary) => {
      if (!controller.signal.aborted) {
        setSessionSummary(summary);
      }
    });

    return () => controller.abort();
  }, [isGameOver, missionSuccess, infractions, stats.distance, personality]);

  const handleGameEvent = useCallback(
    async (event: GameEvent, context: string) => {
      let type: InstructorMessage['type'] = 'info';
      if (event === GameEvent.CRASH || event === GameEvent.PEDESTRIAN_HIT) type = 'error';
      if (event === GameEvent.SPEEDING || event === GameEvent.STOP_SIGN_IGNORED) type = 'warning';
      if (event === GameEvent.GOOD_STOP) type = 'success';

      handleInfraction(event);

      if (event === GameEvent.SIGN_COLLISION) {
        setForcedQuizType(context);
        setGameState(GameState.QUIZ);
        setMessages((prev) => [
          ...prev.slice(-4),
          {
            id: generateSafeId('msg'),
            text: 'Collision avec un panneau. Répondez à la question pour valider la règle.',
            type: 'error',
          },
        ]);
        return;
      }

      feedbackAbortRef.current?.abort();
      const controller = new AbortController();
      feedbackAbortRef.current = controller;

      setLoadingAI(true);
      const feedback = await getInstructorFeedback(event, context, personality, controller.signal);
      if (controller.signal.aborted) return;
      setLoadingAI(false);

      if (feedback) {
        speak(feedback, personality);
        setMessages((prev) => [
          ...prev.slice(-4),
          {
            id: generateSafeId('msg'),
            text: feedback,
            type,
          },
        ]);
      }
    },
    [personality, speak, handleInfraction]
  );

  const startGame = () => {
    if (startMissionTimeoutRef.current !== null) {
      window.clearTimeout(startMissionTimeoutRef.current);
    }
    resetGame();
    setSessionSummary(null);
    setSessionKey((k) => k + 1);
    sessionStartRef.current = Date.now();
    setSelectedGear('P');
    setStats(INITIAL_STATS);
    setForcedQuizType(null);
    setGameState(GameState.PLAYING);
    setMessages([
      {
        id: generateSafeId('start'),
        text: "Moteur démarré. Passez en 'D' (touche 4 ou clic sur D), puis accélérez avec la flèche haut. Clignotants : Q/E.",
        type: 'info',
      },
    ]);
    speak("C'est parti. Passez en Drive et démarrez en douceur.", personality);

    startMissionTimeoutRef.current = window.setTimeout(() => {
      startMissionTimeoutRef.current = null;
      startNextMission();
    }, 1200);
  };

  const togglePause = useCallback(() => {
    setGameState((prev) => {
      if (prev === GameState.PLAYING) return GameState.PAUSED;
      if (prev === GameState.PAUSED) return GameState.PLAYING;
      return prev;
    });
  }, []);

  const openQuizMenu = () => {
    setShowQuizMenu(true);
  };

  const startQuiz = (mode: QuizMode, category?: string) => {
    setQuizMode(mode);
    setQuizCategory(category ?? null);
    setForcedQuizType(null);
    setShowQuizMenu(false);
    setGameState(GameState.QUIZ);
  };

  const backToMenu = () => {
    if (startMissionTimeoutRef.current !== null) {
      window.clearTimeout(startMissionTimeoutRef.current);
      startMissionTimeoutRef.current = null;
    }
    feedbackAbortRef.current?.abort();
    cancelTTS();
    setGameState(GameState.MENU);
    setForcedQuizType(null);
    setShowQuizMenu(false);
    setSessionSummary(null);
    resetGame();
  };

  const backToQuizMenu = () => {
    setShowQuizMenu(true);
    setGameState(GameState.MENU);
    setForcedQuizType(null);
  };

  const handleStatsUpdate = useCallback(
    (newStats: CarStats, deltaTimeMs: number) => {
      setStats(newStats);
      updateMission(deltaTimeMs, newStats.speed);
    },
    [updateMission]
  );

  const isInDrivingSession = gameState === GameState.PLAYING || gameState === GameState.PAUSED;

  return (
    <div className="w-full h-screen bg-canvas-bg flex flex-col overflow-hidden relative font-sans">
      <main className="flex-1 relative min-h-0">
        {/* Privacy & Loi 25 View */}
        {showPrivacy && gameState === GameState.MENU && (
          <PrivacyView
            onBack={() => setShowPrivacy(false)}
            onDataErased={() => setSessionKey((k) => k + 1)}
          />
        )}

        {/* Quiz Menu */}
        {showQuizMenu && !showPrivacy && gameState === GameState.MENU && (
          <QuizMenu
            jurisdiction={jurisdiction}
            onJurisdictionChange={setJurisdiction}
            onSelectMode={startQuiz}
            onBack={() => setShowQuizMenu(false)}
          />
        )}

        {/* Main Menu */}
        {gameState === GameState.MENU && !showQuizMenu && !showPrivacy && (
          <div className="absolute inset-0 z-50 bg-canvas-bg flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto safe-padding">
            <div className="w-full max-w-2xl flex flex-col items-center text-center space-y-6 sm:space-y-7">
              {/* Brand Mark */}
              <div className="space-y-3">
                <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-xl bg-surface border border-border-subtle flex items-center justify-center text-accent">
                  <Car size={26} strokeWidth={2} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent mb-1.5">
                    {JURISDICTIONS[jurisdiction].authority}
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary tracking-tight">
                    Auto-École Virtuelle
                  </h1>
                </div>
                <p className="text-sm sm:text-base text-text-secondary max-w-lg mx-auto leading-relaxed">
                  Préparez votre examen théorique ({JURISDICTIONS[jurisdiction].shortName}) et
                  entraînez-vous à la conduite avec un moniteur vocal adaptatif.
                </p>
              </div>

              {/* Province / Jurisdiction Switcher */}
              <div className="w-full max-w-lg space-y-2">
                <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                  Normes d&apos;examen
                </span>
                <div
                  role="radiogroup"
                  aria-label="Choisir la juridiction"
                  className="grid grid-cols-3 gap-2"
                >
                  {JURISDICTION_LIST.map((j) => {
                    const active = j.id === jurisdiction;
                    return (
                      <button
                        key={j.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setJurisdiction(j.id)}
                        className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          active
                            ? 'bg-surface-elevated border-accent text-text-primary font-bold'
                            : 'bg-surface border-border-subtle text-text-secondary hover:bg-surface-elevated font-medium'
                        }`}
                      >
                        <div className="text-xs sm:text-sm">{j.shortName}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Personality Selector */}
              <div className="w-full flex flex-col items-center space-y-2.5">
                <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                  Profil du moniteur
                </span>
                <PersonalitySelector current={personality} onSelect={setPersonality} />
              </div>

              {/* Primary & Secondary Actions */}
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-lg">
                <button
                  type="button"
                  onClick={startGame}
                  className="flex-1 px-6 py-3.5 bg-accent hover:bg-accent-hover text-canvas-bg font-bold rounded-xl transition-colors flex items-center justify-center gap-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-bg"
                >
                  <Play size={18} fill="currentColor" aria-hidden="true" />
                  <span>Démarrer la conduite</span>
                </button>
                <button
                  type="button"
                  onClick={openQuizMenu}
                  className="flex-1 px-6 py-3.5 bg-surface hover:bg-surface-elevated text-text-primary font-semibold rounded-xl transition-colors flex items-center justify-center gap-2.5 text-sm border border-border-subtle hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <BookOpen size={18} aria-hidden="true" />
                  <span>Réviser le code</span>
                </button>
              </div>

              {/* Compact Controls Reference */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-text-muted bg-surface px-4 py-2.5 rounded-lg border border-border-subtle">
                <span className="font-medium text-text-secondary">Contrôles</span>
                <span>
                  <kbd className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-subtle text-text-primary">
                    ↑ ↓ ← →
                  </kbd>{' '}
                  Conduite
                </span>
                <span>
                  <kbd className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-subtle text-text-primary">
                    1-4
                  </kbd>{' '}
                  Boîte P/R/N/D
                </span>
                <span>
                  <kbd className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-subtle text-text-primary">
                    Q / E
                  </kbd>{' '}
                  Clignotants
                </span>
                <span>
                  <kbd className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-subtle text-text-primary">
                    H
                  </kbd>{' '}
                  Klaxon
                </span>
                <span>
                  <kbd className="font-mono bg-surface-elevated px-1.5 py-0.5 rounded border border-border-subtle text-text-primary">
                    Échap
                  </kbd>{' '}
                  Pause
                </span>
              </div>

              {/* Privacy & Loi 25 Footer Link */}
              <button
                type="button"
                onClick={() => setShowPrivacy(true)}
                className="inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 text-xs text-text-muted hover:text-text-primary transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <ShieldCheck size={14} className="text-accent" aria-hidden="true" />
                <span>Confidentialité, Loi 25 &amp; gestion de vos données</span>
              </button>
            </div>
          </div>
        )}

        {/* Quiz Overlay */}
        {gameState === GameState.QUIZ && (
          <QuizView
            jurisdiction={jurisdiction}
            onBackToMenu={backToMenu}
            onBackToQuizMenu={backToQuizMenu}
            forcedQuestionType={forcedQuizType}
            mode={forcedQuizType ? 'libre' : quizMode}
            category={quizCategory}
            personality={personality}
          />
        )}

        {/* Driving Session HUD & Instructor Feed */}
        {isInDrivingSession && (
          <>
            <InstructorChat messages={messages} isLoading={loadingAI} />
            <GameHUD
              jurisdiction={jurisdiction}
              points={points}
              currentMission={currentMission}
              weather={stats.weather}
              isPaused={gameState === GameState.PAUSED}
              isMuted={isMuted}
              isGameOver={isGameOver}
              missionSuccess={missionSuccess}
              sessionSummary={sessionSummary}
              onTogglePause={togglePause}
              onToggleMute={() => setIsMuted((m) => !m)}
              onRestart={backToMenu}
            />
          </>
        )}

        {/* Driving Simulation Canvas */}
        <GameCanvas
          gameState={isInDrivingSession ? gameState : GameState.MENU}
          jurisdiction={jurisdiction}
          sessionKey={sessionKey}
          selectedGear={selectedGear}
          isMuted={isMuted}
          onGearChange={setSelectedGear}
          onStatsUpdate={handleStatsUpdate}
          onEvent={handleGameEvent}
          onTogglePause={togglePause}
        />
      </main>

      {/* Bottom Vehicle Dashboard */}
      {isInDrivingSession && (
        <Dashboard stats={stats} onGearSelect={setSelectedGear} />
      )}
    </div>
  );
};

export default App;
