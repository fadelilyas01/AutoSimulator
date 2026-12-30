import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Jurisdiction, OfficialQuestion, QuizMode, Personality } from '../types';
import { JURISDICTIONS } from '../data/jurisdictions';
import { QUEBEC_QUESTIONS } from '../data/quebecQuestions';
import { ONTARIO_QUESTIONS } from '../data/ontarioQuestions';
import { QUIZ_DATA } from '../data/quizQuestions';
import { SCENARIO_QUESTIONS } from '../data/scenarioQuestions';
import { getCategoryForType, QUIZ_CATEGORIES } from '../data/quizCategories';
import { useProgress } from '../hooks/useProgress';
import { getScenarioExplanation } from '../services/geminiService';
import SignGraphic from './quiz/SignGraphic';
import { ExamTimer, QuestionTimer } from './quiz/QuizTimers';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Award,
  AlertTriangle,
  Clock,
  BookOpen,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';

interface QuizViewProps {
  jurisdiction: Jurisdiction;
  onBackToMenu: () => void;
  onBackToQuizMenu?: () => void;
  forcedQuestionType?: string | null;
  mode?: QuizMode;
  category?: string | null;
  personality?: Personality;
}

const FRANCE_OFFICIAL_POOL: OfficialQuestion[] = [
  ...QUIZ_DATA.map((q) => ({
    id: `fr_sign_${q.id}`,
    jurisdiction: 'fr' as const,
    section: 'general',
    category: getCategoryForType(q.type),
    signType: q.type,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    difficulty: 'facile' as const,
  })),
  ...SCENARIO_QUESTIONS.map((q) => ({
    id: q.id,
    jurisdiction: 'fr' as const,
    section: 'general',
    category: q.category,
    scenario: q.scenario,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    timeLimit: q.timeLimit,
    difficulty: q.difficulty,
  })),
];

function getPoolForJurisdiction(jurisdiction: Jurisdiction): OfficialQuestion[] {
  if (jurisdiction === 'qc') return QUEBEC_QUESTIONS;
  if (jurisdiction === 'on') return ONTARIO_QUESTIONS;
  return FRANCE_OFFICIAL_POOL;
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const QuizView: React.FC<QuizViewProps> = ({
  jurisdiction,
  onBackToMenu,
  onBackToQuizMenu,
  forcedQuestionType,
  mode = 'libre',
  category = null,
  personality = 'strict',
}) => {
  const { progress, recordAnswer, recordExamAttempt } = useProgress();
  const jConfig = JURISDICTIONS[jurisdiction];

  const [questionsToUse, setQuestionsToUse] = useState<OfficialQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [sectionStats, setSectionStats] = useState<
    Record<string, { answered: number; correct: number }>
  >({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [examTimedOut, setExamTimedOut] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const isSingleQuestionMode = Boolean(forcedQuestionType);
  const isExamMode = mode === 'examen';
  const isScenarioMode = mode === 'scenario';

  const buildQuestionSet = useCallback((): OfficialQuestion[] => {
    const pool = getPoolForJurisdiction(jurisdiction);

    if (forcedQuestionType) {
      const signMatch =
        jurisdiction === 'qc' && forcedQuestionType === 'stop'
          ? 'qc_arret'
          : jurisdiction === 'on' && forcedQuestionType === 'stop'
            ? 'on_stop'
            : forcedQuestionType;
      const matched = pool.filter((q) => q.signType === signMatch || q.signType === forcedQuestionType);
      return matched.length > 0 ? [matched[0]] : [pool[0]];
    }

    if (mode === 'revisions') {
      const weakSet = new Set(progress.weakQuestions);
      const weakInJurisdiction = pool.filter((q) => weakSet.has(q.id));
      const allWeak =
        weakInJurisdiction.length > 0
          ? weakInJurisdiction
          : [...QUEBEC_QUESTIONS, ...ONTARIO_QUESTIONS, ...FRANCE_OFFICIAL_POOL].filter((q) =>
              weakSet.has(q.id)
            );
      return allWeak.length > 0 ? shuffle(allWeak).slice(0, 12) : shuffle(pool).slice(0, 10);
    }

    if (mode === 'examen') {
      if (jurisdiction === 'qc' || jurisdiction === 'on') {
        // Assemble balanced exam across every official section
        const assembled: OfficialQuestion[] = [];
        for (const sec of jConfig.sections) {
          const secQuestions = shuffle(pool.filter((q) => q.section === sec.id));
          assembled.push(...secQuestions.slice(0, sec.targetCount));
        }
        return assembled;
      }
      return shuffle(pool).slice(0, 20);
    }

    if (mode === 'scenario') {
      const scenarios = pool.filter((q) => Boolean(q.scenario));
      return shuffle(scenarios.length > 0 ? scenarios : pool).slice(0, 10);
    }

    if (mode === 'thematique' && category) {
      const bySection = pool.filter((q) => q.section === category);
      if (bySection.length > 0) return shuffle(bySection).slice(0, 12);
      const byCat = pool.filter((q) => q.category === category);
      return shuffle(byCat.length > 0 ? byCat : pool).slice(0, 10);
    }

    return shuffle(pool).slice(0, 10);
  }, [jurisdiction, forcedQuestionType, mode, category, jConfig.sections, progress.weakQuestions]);

  useEffect(() => {
    setQuestionsToUse(buildQuestionSet());
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setMistakes(0);
    setSectionStats({});
    setQuizFinished(false);
    setExamTimedOut(false);
    setAiExplanation(null);
    return () => {
      abortRef.current?.abort();
    };
  }, [buildQuestionSet]);

  const computeExamPassed = useCallback(
    (statsMap: Record<string, { answered: number; correct: number }>, totalMistakes: number) => {
      if (jurisdiction === 'fr') {
        return totalMistakes < 5;
      }
      // Official SAAQ (75% each section) & MTO G1 (80% each section)
      return jConfig.sections.every((sec) => {
        const st = statsMap[sec.id];
        if (!st || st.answered === 0) return false;
        return (st.correct / st.answered) * 100 >= sec.passThresholdPct;
      });
    },
    [jurisdiction, jConfig.sections]
  );

  const handleOptionClick = useCallback(
    (index: number) => {
      if (isAnswered) return;
      const currentQuestion = questionsToUse[currentIndex];
      if (!currentQuestion) return;

      const isCorrect = index === currentQuestion.correctIndex;
      setSelectedOption(index);
      setIsAnswered(true);

      // Subtle haptic feedback on supported mobile devices
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(isCorrect ? 10 : [20, 30, 20]);
      }

      if (isCorrect) {
        setScore((s) => s + 1);
      } else {
        setMistakes((m) => m + 1);
      }

      setSectionStats((prev) => {
        const prevSec = prev[currentQuestion.section] ?? { answered: 0, correct: 0 };
        return {
          ...prev,
          [currentQuestion.section]: {
            answered: prevSec.answered + 1,
            correct: prevSec.correct + (isCorrect ? 1 : 0),
          },
        };
      });

      recordAnswer(currentQuestion.id, currentQuestion.category, isCorrect);
    },
    [isAnswered, questionsToUse, currentIndex, recordAnswer]
  );

  const handleTimeUp = useCallback(() => {
    if (!isAnswered) {
      const currentQuestion = questionsToUse[currentIndex];
      setSelectedOption(-1);
      setIsAnswered(true);
      setMistakes((m) => m + 1);
      if (currentQuestion) {
        setSectionStats((prev) => {
          const prevSec = prev[currentQuestion.section] ?? { answered: 0, correct: 0 };
          return {
            ...prev,
            [currentQuestion.section]: {
              answered: prevSec.answered + 1,
              correct: prevSec.correct,
            },
          };
        });
        recordAnswer(currentQuestion.id, currentQuestion.category, false);
      }
    }
  }, [isAnswered, questionsToUse, currentIndex, recordAnswer]);

  const handleExamTimeUp = useCallback(() => {
    setExamTimedOut(true);
    setQuizFinished(true);
    recordExamAttempt(false);
  }, [recordExamAttempt]);

  const handleRequestAiDetail = useCallback(async () => {
    const currentQuestion = questionsToUse[currentIndex];
    if (!currentQuestion || loadingExplain || aiExplanation) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoadingExplain(true);
    const contextText = `[${jConfig.name}] ${currentQuestion.scenario ? currentQuestion.scenario + ' ' : ''}${currentQuestion.question}`;
    const correctAnswer = currentQuestion.options[currentQuestion.correctIndex] ?? '';

    const detail = await getScenarioExplanation(
      contextText,
      correctAnswer,
      personality,
      controller.signal
    );
    setLoadingExplain(false);
    setAiExplanation(
      detail || "L'assistant IA est hors-ligne. Référez-vous à l'explication réglementaire ci-dessus."
    );
  }, [questionsToUse, currentIndex, loadingExplain, aiExplanation, personality, jConfig.name]);

  const handleNext = useCallback(() => {
    abortRef.current?.abort();
    setAiExplanation(null);
    setLoadingExplain(false);

    if (currentIndex < questionsToUse.length - 1) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else if (isSingleQuestionMode) {
      onBackToMenu();
    } else {
      setQuizFinished(true);
      if (isExamMode) {
        const passed = computeExamPassed(sectionStats, mistakes);
        recordExamAttempt(passed);
      }
    }
  }, [
    currentIndex,
    questionsToUse.length,
    isSingleQuestionMode,
    isExamMode,
    computeExamPassed,
    sectionStats,
    mistakes,
    onBackToMenu,
    recordExamAttempt,
  ]);

  const resetQuiz = () => {
    abortRef.current?.abort();
    setQuestionsToUse(buildQuestionSet());
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setMistakes(0);
    setSectionStats({});
    setQuizFinished(false);
    setExamTimedOut(false);
    setAiExplanation(null);
  };

  if (questionsToUse.length === 0) {
    return (
      <div className="absolute inset-0 bg-canvas-bg flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-md p-6 rounded-xl bg-surface border border-border-subtle space-y-4">
          <div className="h-5 w-40 bg-surface-elevated rounded" />
          <div className="h-24 w-full bg-surface-elevated rounded" />
          <div className="h-10 w-full bg-surface-elevated rounded" />
        </div>
      </div>
    );
  }

  const currentQuestion = questionsToUse[currentIndex];
  const currentSectionSpec = jConfig.sections.find((s) => s.id === currentQuestion.section);

  const getModeTitle = () => {
    if (isSingleQuestionMode) return 'Rappel de sécurité';
    if (mode === 'examen') return jConfig.examTitle;
    if (mode === 'scenario') return 'Mises en situation';
    if (mode === 'revisions') return 'Révision de mes erreurs';
    if (mode === 'thematique') {
      const sec = jConfig.sections.find((s) => s.id === category);
      if (sec) return sec.label;
      const cat = QUIZ_CATEGORIES.find((c) => c.id === category);
      return cat?.name ?? 'Entraînement thématique';
    }
    return `Pratique libre · ${jConfig.shortName}`;
  };

  // Results screen with official section-by-section breakdown
  if (quizFinished && !isSingleQuestionMode) {
    const overallPct = Math.round((score / questionsToUse.length) * 100);
    const passed = !examTimedOut && (isExamMode ? computeExamPassed(sectionStats, mistakes) : overallPct >= 75);

    return (
      <div className="absolute inset-0 bg-canvas-bg flex items-center justify-center p-4 sm:p-6 z-50 overflow-y-auto safe-padding">
        <div className="bg-surface border border-border-subtle p-6 sm:p-8 rounded-xl max-w-lg w-full">
          <div className="text-center mb-6">
            <Award
              size={44}
              className={`mx-auto mb-3 ${passed ? 'text-accent' : 'text-danger'}`}
              aria-hidden="true"
            />
            <h2 className="text-2xl font-bold text-text-primary mb-1">
              {examTimedOut
                ? 'Temps écoulé'
                : isExamMode
                  ? passed
                    ? `${jConfig.examTitle} réussi`
                    : `${jConfig.examTitle} non validé`
                  : 'Série terminée'}
            </h2>
            <p className="text-xs font-mono uppercase tracking-wider text-text-muted">
              {jConfig.authority}
            </p>
          </div>

          <div className="text-center mb-6">
            <div className="text-5xl font-mono tabular-nums font-bold text-text-primary">
              {score}
              <span className="text-2xl text-text-muted">/{questionsToUse.length}</span>
            </div>
            <p className="text-sm font-mono tabular-nums text-text-secondary mt-1">
              Score global : {overallPct}%
            </p>
          </div>

          {/* Official Section Breakdown (SAAQ / MTO) */}
          {isExamMode && jurisdiction !== 'fr' && (
            <div className="space-y-2.5 mb-6 bg-canvas-bg p-4 rounded-xl border border-border-subtle">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Détail officiel par section
              </div>
              {jConfig.sections.map((sec) => {
                const st = sectionStats[sec.id] ?? { answered: 0, correct: 0 };
                const pct = st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
                const secPassed = pct >= sec.passThresholdPct;
                return (
                  <div
                    key={sec.id}
                    className="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-border-subtle last:border-b-0"
                  >
                    <span className="text-text-secondary font-medium">{sec.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono tabular-nums text-text-primary font-semibold">
                        {st.correct}/{st.answered} ({pct}%)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          secPassed
                            ? 'bg-accent/15 text-accent'
                            : 'bg-danger/15 text-danger'
                        }`}
                      >
                        {secPassed ? 'OK' : `< ${sec.passThresholdPct}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-sm text-text-secondary text-center mb-6 leading-relaxed">
            {passed
              ? 'Vous répondez aux exigences officielles sur cette série. Continuez ainsi !'
              : 'Pour réussir l’examen officiel, chaque section doit atteindre son seuil minimal. Utilisez le mode « Mes erreurs » pour consolider vos points faibles.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={resetQuiz}
              className="flex-1 min-h-[48px] px-4 py-3 bg-accent hover:bg-accent-hover text-canvas-bg font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={18} aria-hidden="true" />
              Recommencer
            </button>
            <button
              type="button"
              onClick={() => (onBackToQuizMenu ? onBackToQuizMenu() : onBackToMenu())}
              className="flex-1 min-h-[48px] px-4 py-3 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-lg text-text-primary font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Centre d&apos;apprentissage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-canvas-bg z-50 overflow-y-auto safe-padding">
      <div className="min-h-full flex items-center justify-center p-4 md:p-8">
        <div
          className={`bg-surface p-5 sm:p-6 md:p-8 rounded-xl border ${
            isSingleQuestionMode ? 'border-danger/50' : 'border-border-subtle'
          } max-w-3xl w-full`}
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2.5">
              {!isSingleQuestionMode && onBackToQuizMenu && (
                <button
                  type="button"
                  onClick={onBackToQuizMenu}
                  aria-label="Retour au menu des quiz"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-surface-elevated rounded-lg text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
              )}
              <div>
                <h2
                  className={`text-base sm:text-lg font-bold flex items-center gap-2 ${
                    isSingleQuestionMode ? 'text-danger' : 'text-text-primary'
                  }`}
                >
                  {isSingleQuestionMode ? (
                    <AlertTriangle size={18} aria-hidden="true" />
                  ) : (
                    <BookOpen size={18} className="text-accent" aria-hidden="true" />
                  )}
                  {getModeTitle()}
                </h2>
                {currentSectionSpec && isExamMode && (
                  <p className="text-[11px] text-text-muted mt-0.5">
                    Section : {currentSectionSpec.label} (seuil {currentSectionSpec.passThresholdPct}%)
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isExamMode && (
                <ExamTimer
                  totalSeconds={jConfig.examDurationSeconds}
                  onTimeUp={handleExamTimeUp}
                />
              )}
              <span className="text-sm text-text-muted font-mono tabular-nums">
                {isSingleQuestionMode ? '1 / 1' : `${currentIndex + 1} / ${questionsToUse.length}`}
              </span>
            </div>
          </div>

          {isScenarioMode && currentQuestion.timeLimit && !isAnswered && (
            <div className="mb-5">
              <QuestionTimer
                seconds={currentQuestion.timeLimit}
                questionKey={currentQuestion.id}
                onTimeUp={handleTimeUp}
                isPaused={isAnswered}
              />
            </div>
          )}

          {currentQuestion.scenario && (
            <div className="bg-surface-elevated border-l-2 border-accent p-4 mb-5 rounded-r-lg">
              <p className="text-text-secondary text-sm leading-relaxed">
                {currentQuestion.scenario}
              </p>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-6">
            {currentQuestion.signType && (
              <div className="flex-shrink-0 flex justify-center items-start">
                <div className="p-5 bg-slate-100 rounded-xl border border-border-subtle">
                  <SignGraphic type={currentQuestion.signType} />
                </div>
              </div>
            )}

            <div className="flex-1">
              <h3 className="text-lg sm:text-xl font-bold text-text-primary mb-5 leading-snug">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5" role="radiogroup" aria-label="Choix de réponse">
                {currentQuestion.options.map((option, idx) => {
                  let btnClass =
                    'w-full min-h-[48px] px-4 py-3 text-left rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ';
                  if (!isAnswered) {
                    btnClass +=
                      'bg-surface-elevated border-border-subtle hover:bg-surface-hover hover:border-border-strong text-text-primary';
                  } else if (idx === currentQuestion.correctIndex) {
                    btnClass += 'bg-accent/15 border-accent text-text-primary';
                  } else if (idx === selectedOption) {
                    btnClass += 'bg-danger/15 border-danger text-text-primary';
                  } else {
                    btnClass += 'bg-surface border-border-subtle text-text-muted opacity-60';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOptionClick(idx)}
                      disabled={isAnswered}
                      className={btnClass}
                    >
                      <div className="flex justify-between items-center gap-3">
                        <span>{option}</span>
                        {isAnswered && idx === currentQuestion.correctIndex && (
                          <CheckCircle2
                            size={18}
                            className="text-accent shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {isAnswered &&
                          idx === selectedOption &&
                          idx !== currentQuestion.correctIndex && (
                            <XCircle
                              size={18}
                              className="text-danger shrink-0"
                              aria-hidden="true"
                            />
                          )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedOption === -1 && (
                <div className="mt-4 bg-danger/15 border border-danger/40 p-3 rounded-lg">
                  <p className="text-danger text-sm flex items-center gap-2">
                    <Clock size={15} aria-hidden="true" />
                    Temps écoulé. En situation réelle, anticipez la décision plus tôt.
                  </p>
                </div>
              )}
            </div>
          </div>

          {isAnswered && (
            <div className="mt-6 pt-5 border-t border-border-subtle space-y-4">
              <div className="bg-surface-elevated border-l-2 border-accent p-4 rounded-r-lg">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h4 className="text-accent font-semibold text-xs uppercase tracking-wider">
                    Explication réglementaire
                  </h4>
                  {currentQuestion.reference && (
                    <span className="text-[11px] font-mono text-text-muted">
                      {currentQuestion.reference}
                    </span>
                  )}
                </div>
                <p className="text-text-secondary text-sm leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>

              {aiExplanation && (
                <div className="bg-surface-elevated border border-border-subtle p-4 rounded-lg">
                  <h4 className="text-text-primary font-semibold text-xs uppercase tracking-wider mb-1">
                    Complément du moniteur IA
                  </h4>
                  <p className="text-text-secondary text-sm leading-relaxed">{aiExplanation}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {!aiExplanation ? (
                  <button
                    type="button"
                    onClick={handleRequestAiDetail}
                    disabled={loadingExplain}
                    className="min-h-[48px] px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-lg text-text-secondary hover:text-text-primary text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <MessageSquare size={16} aria-hidden="true" />
                    {loadingExplain ? 'Analyse en cours...' : 'Précision du moniteur IA'}
                  </button>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[48px] px-5 py-2.5 bg-accent hover:bg-accent-hover text-canvas-bg font-semibold rounded-lg transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {isSingleQuestionMode
                    ? 'Retour au menu'
                    : currentIndex < questionsToUse.length - 1
                      ? 'Question suivante'
                      : 'Voir le bilan'}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizView;
