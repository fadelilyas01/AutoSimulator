import React, { useState, useEffect, Suspense, lazy } from 'react';
import QuizView from './components/QuizView';
import QuizMenu from './components/QuizMenu';
import PersonalitySelector from './components/PersonalitySelector';
import PrivacyView from './components/PrivacyView';
import { GameState, Jurisdiction, Personality, QuizMode } from './types';
import { JURISDICTION_LIST, JURISDICTIONS } from './data/jurisdictions';
import { useProgress } from './hooks/useProgress';
import {
  Play,
  BookOpen,
  Car,
  ShieldCheck,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';

const GuidedSimulator3D = lazy(() => import('./components/simulator/GuidedSimulator3D'));

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>('qc');
  const [quizMode, setQuizMode] = useState<QuizMode>('libre');
  const [quizCategory, setQuizCategory] = useState<string | null>(null);
  const [showQuizMenu, setShowQuizMenu] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [personality, setPersonality] = useState<Personality>('strict');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('autoecole_theme_v1') === 'dark';
    } catch {
      return false;
    }
  });
  const [, setRefreshTick] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('autoecole_theme_v1', darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  const { progress, getOverallSuccessRate, getJourneyProgress } = useProgress();

  const startQuiz = (mode: QuizMode, category?: string) => {
    setQuizMode(mode);
    setQuizCategory(category ?? null);
    setShowQuizMenu(false);
    setGameState(GameState.QUIZ);
  };

  const backToMenu = () => {
    setGameState(GameState.MENU);
    setShowQuizMenu(false);
  };

  const backToQuizMenu = () => {
    setShowQuizMenu(true);
    setGameState(GameState.MENU);
  };

  const jConfig = JURISDICTIONS[jurisdiction];
  const overallRate = getOverallSuccessRate();
  const journey = getJourneyProgress(jurisdiction);
  const recentExams = progress.examHistory.filter((e) => e.jurisdiction === jurisdiction).slice(0, 3);
  const recentPasses = recentExams.filter((e) => e.passed).length;

  const launchJourneyStep = (stepId: 'basics' | 'mastery' | 'sim3d' | 'practical' | 'official') => {
    if (stepId === 'basics') startQuiz('libre');
    else if (stepId === 'mastery') setShowQuizMenu(true);
    else if (stepId === 'sim3d') setGameState(GameState.PLAYING);
    else if (stepId === 'practical') startQuiz('pratique');
    else startQuiz('examen');
  };

  return (
    <div className="w-full min-h-[100dvh] bg-canvas-bg flex flex-col overflow-x-clip relative font-sans">
      <main className="flex-1 flex flex-col min-w-0">
        {/* Privacy & Loi 25 View */}
        {showPrivacy && gameState === GameState.MENU && (
          <PrivacyView
            onBack={() => setShowPrivacy(false)}
            onDataErased={() => setRefreshTick((t) => t + 1)}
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

        {/* Main Product Shell (Top Bar + Asymmetric 2-Column Workspace) */}
        {gameState === GameState.MENU && !showQuizMenu && !showPrivacy && (
          <div className="w-full min-h-[100dvh] bg-canvas-bg flex flex-col safe-bottom">
            <header className="sticky top-0 z-20 bg-surface/95 backdrop-blur-sm border-b border-border-subtle safe-top">
              <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 sm:py-0 sm:min-h-[64px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-accent text-white flex items-center justify-center shrink-0">
                      <Car size={19} strokeWidth={2.2} aria-hidden="true" />
                    </div>
                    <div className="leading-tight min-w-0">
                      <span className="font-bold text-sm sm:text-base text-text-primary block truncate">
                        Auto-École Virtuelle
                      </span>
                      <span className="text-[11px] font-mono text-text-muted hidden md:block truncate">
                        {jConfig.authority}
                      </span>
                    </div>
                  </div>

                  {/* Mobile Action Icons (Row 1 right) */}
                  <div className="flex sm:hidden items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDarkMode((d) => !d)}
                      aria-label={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {darkMode ? (
                        <Sun size={17} aria-hidden="true" />
                      ) : (
                        <Moon size={17} aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPrivacy(true)}
                      aria-label="Confidentialité et gestion des données"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <ShieldCheck size={17} className="text-success shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Segmented Jurisdiction Switcher (Full-width Row 2 on iPhone, centered on sm+) */}
                <div
                  role="radiogroup"
                  aria-label="Sélectionner la juridiction"
                  className="grid grid-cols-3 sm:flex items-center bg-surface-elevated p-1 rounded-lg border border-border-subtle w-full sm:w-auto shrink-0"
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
                        className={`min-h-[38px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                          active
                            ? 'bg-surface text-text-primary shadow-xs'
                            : 'text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        {j.shortName}
                      </button>
                    );
                  })}
                </div>

                {/* Desktop Action Icons */}
                <div className="hidden sm:flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    aria-label={darkMode ? 'Passer en mode clair' : 'Passer en mode sombre'}
                    title={darkMode ? 'Mode clair' : 'Mode sombre'}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {darkMode ? (
                      <Sun size={17} aria-hidden="true" />
                    ) : (
                      <Moon size={17} aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPrivacy(true)}
                    aria-label="Confidentialité et gestion des données"
                    className="inline-flex items-center justify-center gap-1.5 min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ShieldCheck size={16} className="text-success shrink-0" aria-hidden="true" />
                    <span className="hidden lg:inline">Confidentialité</span>
                  </button>
                </div>
              </div>
            </header>

            <div className="animate-enter flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 lg:py-12 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-border-subtle text-xs font-medium text-text-secondary">
                  <span className="w-2 h-2 rounded-full bg-success shrink-0" aria-hidden="true" />
                  <span>Conforme aux normes {jConfig.name}</span>
                </div>

                <div className="space-y-3">
                  <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-text-primary tracking-tight leading-[1.14]">
                    Préparez votre examen officiel dans les conditions réelles.
                  </h1>
                  <p className="text-sm sm:text-base text-text-secondary leading-relaxed max-w-xl">
                    {jConfig.subtitle}. Entraînez-vous sur notre borne d&apos;examen officielle et
                    prenez les bonnes décisions au volant grâce à notre{' '}
                    <strong className="text-text-primary">simulateur 3D autonome guidé</strong>.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setGameState(GameState.PLAYING)}
                    className="w-full sm:w-auto min-h-[50px] px-6 py-3 bg-accent hover:bg-accent-hover active:scale-[0.98] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2.5 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <Play size={17} fill="currentColor" aria-hidden="true" />
                    <span>Simulateur 3D Guidé</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startQuiz('examen')}
                    className="w-full sm:w-auto min-h-[50px] px-5 py-3 bg-surface hover:bg-surface-elevated active:scale-[0.98] text-text-primary font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm border border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <GraduationCap size={18} aria-hidden="true" />
                    <span>Examen officiel (Borne)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQuizMenu(true)}
                    className="w-full sm:w-auto min-h-[50px] px-5 py-3 bg-surface hover:bg-surface-elevated active:scale-[0.98] text-text-primary font-semibold rounded-xl transition-all flex items-center justify-center gap-2 text-sm border border-border-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <BookOpen size={17} aria-hidden="true" />
                    <span>Quiz &amp; thèmes</span>
                  </button>
                </div>

                <div className="pt-4 border-t border-border-subtle space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Style pédagogique du moniteur
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Conduite 3D &amp; révision
                    </span>
                  </div>
                  <PersonalitySelector current={personality} onSelect={setPersonality} />
                </div>
              </div>

              {/* Right Column: Readiness Dashboard */}
              <div className="lg:col-span-5 space-y-4">
                <section className="bg-surface border border-border-subtle rounded-2xl p-6 shadow-xs space-y-5">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-border-subtle">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
                        {jConfig.examTitle}
                      </p>
                      <h2 className="text-lg font-bold text-text-primary mt-0.5">
                        Tableau de préparation
                      </h2>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-mono tabular-nums font-extrabold text-text-primary leading-none">
                        {overallRate}%
                      </div>
                      <div className="text-[11px] text-text-muted mt-1">Taux global</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-canvas-bg rounded-xl p-3 border border-border-subtle">
                      <div className="text-lg font-mono tabular-nums font-bold text-text-primary">
                        {progress.totalQuestionsAnswered}
                      </div>
                      <div className="text-[11px] text-text-muted">Questions</div>
                    </div>
                    <div className="bg-canvas-bg rounded-xl p-3 border border-border-subtle">
                      <div className="text-lg font-mono tabular-nums font-bold text-success">
                        {recentPasses}/{Math.max(recentExams.length, 3)}
                      </div>
                      <div className="text-[11px] text-text-muted">Examens OK</div>
                    </div>
                    <div className="bg-canvas-bg rounded-xl p-3 border border-border-subtle">
                      <div className="text-lg font-mono tabular-nums font-bold text-warning">
                        {progress.weakQuestions.length}
                      </div>
                      <div className="text-[11px] text-text-muted">À réviser</div>
                    </div>
                  </div>

                  {/* Step-by-Step Progression Roadmap (0% -> 100%) */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                        Parcours jusqu&apos;à l&apos;examen
                      </span>
                      <span className="text-xs font-mono tabular-nums font-bold text-accent">
                        {journey.overallPct}% ({journey.completedCount}/{journey.totalSteps})
                      </span>
                    </div>

                    <div
                      className="h-2 w-full rounded-full bg-canvas-bg border border-border-subtle overflow-hidden"
                      role="progressbar"
                      aria-valuenow={journey.overallPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progression globale du parcours de formation"
                    >
                      <div
                        className={`h-full transition-transform duration-300 ease-out origin-left ${
                          journey.isFullyComplete ? 'bg-success' : 'bg-accent'
                        }`}
                        style={{
                          transform: `scaleX(${Math.max(0.02, Math.min(1, journey.overallPct / 100))})`,
                        }}
                      />
                    </div>

                    {journey.isFullyComplete && (
                      <div className="px-3 py-2 rounded-xl bg-success/10 border border-success/30 text-success text-xs font-semibold flex items-center gap-2">
                        <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
                        <span>Parcours complété à 100 % — Vous êtes prêt pour le jour J !</span>
                      </div>
                    )}

                    <div className="space-y-2">
                      {journey.steps.map((step) => (
                        <button
                          key={step.id}
                          type="button"
                          onClick={() => launchJourneyStep(step.id)}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                            step.completed
                              ? 'bg-success/8 border-success/30 hover:bg-success/12'
                              : 'bg-canvas-bg hover:bg-surface-elevated border-border-subtle'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                                step.completed
                                  ? 'bg-success text-white'
                                  : 'bg-surface border border-border-strong text-text-secondary'
                              }`}
                            >
                              {step.completed ? '✓' : step.stepNumber}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold text-text-primary truncate">
                                {step.title}
                              </div>
                              <div className="text-[11px] text-text-muted truncate">
                                {step.detail}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`text-[11px] font-mono tabular-nums font-semibold px-2 py-0.5 rounded ${
                                step.completed
                                  ? 'bg-success/15 text-success'
                                  : 'bg-surface text-text-secondary border border-border-subtle'
                              }`}
                            >
                              {step.progressPct}%
                            </span>
                            <ArrowRight size={14} className="text-text-muted" aria-hidden="true" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border-subtle">
                    <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Blocs évalués le jour J
                    </div>
                    {jConfig.sections.map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => startQuiz('thematique', sec.id)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl bg-canvas-bg hover:bg-surface-elevated border border-border-subtle text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2
                            size={16}
                            className="text-accent shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-xs sm:text-sm font-semibold text-text-primary truncate">
                            {sec.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] font-mono tabular-nums font-semibold text-text-secondary bg-surface px-2 py-0.5 rounded border border-border-subtle">
                            ≥ {sec.passThresholdPct}%
                          </span>
                          <ArrowRight size={14} className="text-text-muted" aria-hidden="true" />
                        </div>
                      </button>
                    ))}
                  </div>

                  {progress.weakQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => startQuiz('revisions')}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-warning/10 hover:bg-warning/15 border border-warning/30 text-warning text-xs font-semibold flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>
                        Retravailler mes {progress.weakQuestions.length} question
                        {progress.weakQuestions.length > 1 ? 's' : ''} ratée
                        {progress.weakQuestions.length > 1 ? 's' : ''}
                      </span>
                    </button>
                  )}
                </section>
              </div>
            </div>
          </div>
        )}

        {/* Quiz Overlay */}
        {gameState === GameState.QUIZ && (
          <QuizView
            jurisdiction={jurisdiction}
            onBackToMenu={backToMenu}
            onBackToQuizMenu={backToQuizMenu}
            mode={quizMode}
            category={quizCategory}
            personality={personality}
          />
        )}

        {/* 3D Guided Autonomous Driving Simulator (Lazy-Loaded) */}
        {gameState === GameState.PLAYING && (
          <Suspense
            fallback={
              <div className="fixed inset-0 h-[100dvh] bg-cockpit-bg flex items-center justify-center text-cockpit-text text-sm font-mono">
                Initialisation du moteur 3D...
              </div>
            }
          >
            <GuidedSimulator3D
              jurisdiction={jurisdiction}
              personality={personality}
              onExit={backToMenu}
            />
          </Suspense>
        )}
      </main>
    </div>
  );
};

export default App;
