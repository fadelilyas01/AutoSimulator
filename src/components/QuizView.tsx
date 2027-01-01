import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Jurisdiction, OfficialQuestion, QuizMode, Personality } from '../types';
import { JURISDICTIONS } from '../data/jurisdictions';
import { loadPoolForJurisdiction, loadPracticalExamBank } from '../data/questionLoader';
import { QUIZ_CATEGORIES } from '../data/quizCategories';
import { useProgress } from '../hooks/useProgress';
import { getScenarioExplanation } from '../services/geminiService';
import SignGraphic from './quiz/SignGraphic';
import RoadSceneGraphic from './quiz/RoadSceneGraphic';
import { ExamTimer, QuestionTimer } from './quiz/QuizTimers';
import ExamReviewPanel, { AnsweredEntry } from './quiz/ExamReviewPanel';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  AlertTriangle,
  Clock,
  BookOpen,
  ArrowLeft,
  MessageSquare,
  SkipForward,
  Volume2,
  ShieldAlert,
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const SEEN_STORAGE_KEY = 'autoecole_seen_questions_v1';

function loadSeenIds(): Set<string> {
  try {
    const raw = sessionStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

function saveSeenIds(ids: Set<string>): void {
  try {
    sessionStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(Array.from(ids).slice(-200)));
  } catch {
    // Ignore storage errors
  }
}

function pickFreshQuestions(
  pool: OfficialQuestion[],
  count: number,
  seenIds: Set<string>
): OfficialQuestion[] {
  const uniqueMap = new Map<string, OfficialQuestion>();
  for (const q of pool) {
    if (!uniqueMap.has(q.id)) uniqueMap.set(q.id, q);
  }
  const uniquePool = Array.from(uniqueMap.values());
  const unseen = shuffle(uniquePool.filter((q) => !seenIds.has(q.id)));

  if (unseen.length >= count) {
    return unseen.slice(0, count);
  }

  // Only recycle already-seen questions once all unseen questions are used
  const seen = shuffle(uniquePool.filter((q) => seenIds.has(q.id)));
  return [...unseen, ...seen].slice(0, count);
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
  const { progress, recordAnswer, recordExamAttempt, recordPracticalExam } = useProgress();
  const jConfig = JURISDICTIONS[jurisdiction];

  const [questionsToUse, setQuestionsToUse] = useState<OfficialQuestion[]>([]);
  const [deferredIds, setDeferredIds] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pendingOption, setPendingOption] = useState<number | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [eliminatoryFaults, setEliminatoryFaults] = useState(0);
  const [sectionStats, setSectionStats] = useState<
    Record<string, { answered: number; correct: number }>
  >({});
  const [answeredEntries, setAnsweredEntries] = useState<AnsweredEntry[]>([]);
  const [quizFinished, setQuizFinished] = useState(false);
  const [examTimedOut, setExamTimedOut] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [retryModeActive, setRetryModeActive] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const sessionTokenRef = useRef(0);
  const weakQuestionsRef = useRef<string[]>(progress.weakQuestions);
  const seenIdsRef = useRef<Set<string>>(loadSeenIds());

  useEffect(() => {
    weakQuestionsRef.current = progress.weakQuestions;
  }, [progress.weakQuestions]);

  const isSingleQuestionMode = Boolean(forcedQuestionType);
  const isExamKioskMode = mode === 'examen' && !retryModeActive;
  const isScenarioMode = mode === 'scenario' && !retryModeActive;
  const isPracticalMode = mode === 'pratique' && !retryModeActive;

  const buildQuestionSet = useCallback(async (): Promise<{
    questions: OfficialQuestion[];
    poolSize: number;
  }> => {
    const seen = seenIdsRef.current;

    if (mode === 'pratique') {
      const practicalPool = await loadPracticalExamBank();
      return {
        questions: pickFreshQuestions(practicalPool, Math.min(15, practicalPool.length), seen),
        poolSize: practicalPool.length,
      };
    }

    const pool = await loadPoolForJurisdiction(jurisdiction);

    if (forcedQuestionType) {
      const signMatch =
        jurisdiction === 'qc' && forcedQuestionType === 'stop'
          ? 'qc_arret'
          : jurisdiction === 'on' && forcedQuestionType === 'stop'
            ? 'on_stop'
            : forcedQuestionType;
      const matched = pool.filter(
        (q) => q.signType === signMatch || q.signType === forcedQuestionType
      );
      return {
        questions: matched.length > 0 ? [matched[0]] : [pool[0]],
        poolSize: pool.length,
      };
    }

    if (mode === 'revisions') {
      const weakSet = new Set(weakQuestionsRef.current);
      const weakInJurisdiction = pool.filter((q) => weakSet.has(q.id));
      let allWeak = weakInJurisdiction;
      if (allWeak.length === 0) {
        const [qcPool, onPool, frPool, practicalPool] = await Promise.all([
          loadPoolForJurisdiction('qc'),
          loadPoolForJurisdiction('on'),
          loadPoolForJurisdiction('fr'),
          loadPracticalExamBank(),
        ]);
        allWeak = [...qcPool, ...onPool, ...frPool, ...practicalPool].filter((q) =>
          weakSet.has(q.id)
        );
      }
      return {
        questions:
          allWeak.length > 0 ? shuffle(allWeak).slice(0, 14) : pickFreshQuestions(pool, 10, seen),
        poolSize: pool.length,
      };
    }

    if (mode === 'examen') {
      if (jurisdiction === 'qc' || jurisdiction === 'on') {
        const assembled: OfficialQuestion[] = [];
        for (const sec of jConfig.sections) {
          const secPool = pool.filter((q) => q.section === sec.id);
          assembled.push(...pickFreshQuestions(secPool, sec.targetCount, seen));
        }
        return { questions: assembled, poolSize: pool.length };
      }
      return { questions: pickFreshQuestions(pool, 40, seen), poolSize: pool.length };
    }

    if (mode === 'scenario') {
      const scenarios = pool.filter((q) => Boolean(q.scenario || q.sceneType));
      return {
        questions: pickFreshQuestions(scenarios.length > 0 ? scenarios : pool, 15, seen),
        poolSize: pool.length,
      };
    }

    if (mode === 'thematique' && category) {
      const bySection = pool.filter((q) => q.section === category);
      if (bySection.length > 0) {
        return { questions: pickFreshQuestions(bySection, 20, seen), poolSize: pool.length };
      }
      const byCat = pool.filter((q) => q.category === category);
      return {
        questions: pickFreshQuestions(byCat.length > 0 ? byCat : pool, 15, seen),
        poolSize: pool.length,
      };
    }

    return { questions: pickFreshQuestions(pool, 15, seen), poolSize: pool.length };
  }, [jurisdiction, forcedQuestionType, mode, category, jConfig.sections]);

  const initializeSession = useCallback(
    async (customQuestions?: OfficialQuestion[], isRetry = false) => {
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      const token = ++sessionTokenRef.current;

      let nextQuestions: OfficialQuestion[];
      let poolSize = 0;

      if (customQuestions) {
        nextQuestions = customQuestions;
        poolSize = customQuestions.length;
      } else {
        setQuestionsToUse([]);
        const loaded = await buildQuestionSet();
        if (sessionTokenRef.current !== token) return;
        nextQuestions = loaded.questions;
        poolSize = loaded.poolSize;
      }

      if (!isRetry && poolSize > 0) {
        if (seenIdsRef.current.size >= poolSize) {
          seenIdsRef.current.clear();
        }
        nextQuestions.forEach((q) => seenIdsRef.current.add(q.id));
        saveSeenIds(seenIdsRef.current);
      }

      setRetryModeActive(isRetry);
      setQuestionsToUse(nextQuestions);
      setDeferredIds([]);
      setCurrentIndex(0);
      setPendingOption(null);
      setSelectedOption(null);
      setIsAnswered(false);
      setScore(0);
      setMistakes(0);
      setEliminatoryFaults(0);
      setSectionStats({});
      setAnsweredEntries([]);
      setQuizFinished(false);
      setExamTimedOut(false);
      setAiExplanation(null);
      setLoadingExplain(false);
    },
    [buildQuestionSet]
  );

  useEffect(() => {
    void initializeSession();
    return () => {
      sessionTokenRef.current += 1;
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [initializeSession]);

  const computeExamPassed = useCallback(
    (statsMap: Record<string, { answered: number; correct: number }>, totalMistakes: number) => {
      if (jurisdiction === 'fr') return totalMistakes < 5;
      return jConfig.sections.every((sec) => {
        const st = statsMap[sec.id];
        if (!st || st.answered === 0) return false;
        return (st.correct / st.answered) * 100 >= sec.passThresholdPct;
      });
    },
    [jurisdiction, jConfig.sections]
  );

  const commitAnswer = useCallback(
    (choiceIndex: number) => {
      const currentQuestion = questionsToUse[currentIndex];
      if (!currentQuestion) return;

      const isCorrect = choiceIndex === currentQuestion.correctIndex;
      const nextScore = isCorrect ? score + 1 : score;
      const nextMistakes = isCorrect ? mistakes : mistakes + 1;

      const prevSec = sectionStats[currentQuestion.section] ?? { answered: 0, correct: 0 };
      const nextSectionStats = {
        ...sectionStats,
        [currentQuestion.section]: {
          answered: prevSec.answered + 1,
          correct: prevSec.correct + (isCorrect ? 1 : 0),
        },
      };

      setScore(nextScore);
      setMistakes(nextMistakes);
      if (!isCorrect && currentQuestion.isEliminatory) {
        setEliminatoryFaults((prev) => prev + 1);
      }
      setSectionStats(nextSectionStats);
      setAnsweredEntries((prev) => [
        ...prev,
        { question: currentQuestion, selectedIndex: choiceIndex, isCorrect },
      ]);
      recordAnswer(currentQuestion.id, currentQuestion.category, isCorrect);

      if (isExamKioskMode) {
        // Real SAAQ / MTO kiosk: no immediate feedback, move directly to next question
        setPendingOption(null);
        setSelectedOption(null);
        if (currentIndex < questionsToUse.length - 1) {
          setCurrentIndex((i) => i + 1);
        } else {
          setQuizFinished(true);
          const passed = computeExamPassed(nextSectionStats, nextMistakes);
          recordExamAttempt(passed, jurisdiction, nextScore, questionsToUse.length);
        }
        return;
      }

      // Practice / Scenario / Revisions mode: show immediate explanation
      setSelectedOption(choiceIndex);
      setIsAnswered(true);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(isCorrect ? 10 : [20, 30, 20]);
      }
    },
    [
      questionsToUse,
      currentIndex,
      score,
      mistakes,
      sectionStats,
      recordAnswer,
      isExamKioskMode,
      computeExamPassed,
      recordExamAttempt,
      jurisdiction,
    ]
  );

  const handleOptionClick = useCallback(
    (index: number) => {
      if (isExamKioskMode) {
        setPendingOption(index);
        return;
      }
      if (isAnswered) return;
      commitAnswer(index);
    },
    [isExamKioskMode, isAnswered, commitAnswer]
  );

  const handleDeferQuestion = useCallback(() => {
    if (!isExamKioskMode) return;
    const currentQuestion = questionsToUse[currentIndex];
    if (!currentQuestion) return;
    if (currentIndex >= questionsToUse.length - 1) return;

    // Move current question to end of queue so user reviews it before submitting
    setQuestionsToUse((prev) => {
      const next = [...prev];
      const [deferred] = next.splice(currentIndex, 1);
      next.push(deferred);
      return next;
    });
    setDeferredIds((prev) =>
      prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
    );
    setPendingOption(null);
  }, [isExamKioskMode, questionsToUse, currentIndex]);

  const handleReadAloud = useCallback(() => {
    const q = questionsToUse[currentIndex];
    if (!q || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const spoken = `${q.scenario ? q.scenario + '. ' : ''}${q.question}`;
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = 'fr-CA';
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  }, [questionsToUse, currentIndex]);

  const handleTimeUp = useCallback(() => {
    if (!isAnswered && !isExamKioskMode) {
      commitAnswer(-1);
    }
  }, [isAnswered, isExamKioskMode, commitAnswer]);

  const handleExamTimeUp = useCallback(() => {
    setExamTimedOut(true);
    setQuizFinished(true);
    recordExamAttempt(false, jurisdiction, score, Math.max(1, questionsToUse.length));
  }, [recordExamAttempt, jurisdiction, score, questionsToUse.length]);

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

  const handleNextPractice = useCallback(() => {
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
      if (isPracticalMode && questionsToUse.length > 0) {
        const practicalPassed =
          eliminatoryFaults === 0 && (score / questionsToUse.length) * 100 >= 75;
        recordPracticalExam(practicalPassed);
      }
      setQuizFinished(true);
    }
  }, [
    currentIndex,
    questionsToUse.length,
    isSingleQuestionMode,
    onBackToMenu,
    isPracticalMode,
    eliminatoryFaults,
    score,
    recordPracticalExam,
  ]);

  if (questionsToUse.length === 0) {
    return (
      <div className="min-h-[100dvh] w-full bg-canvas-bg flex items-center justify-center p-4 safe-padding">
        <div className="w-full max-w-md p-6 rounded-xl bg-surface border border-border-subtle space-y-4">
          <div className="h-5 w-40 bg-surface-elevated rounded" />
          <div className="h-24 w-full bg-surface-elevated rounded" />
          <div className="h-10 w-full bg-surface-elevated rounded" />
        </div>
      </div>
    );
  }

  if (quizFinished && !isSingleQuestionMode) {
    const passed =
      !examTimedOut &&
      (isExamKioskMode
        ? computeExamPassed(sectionStats, mistakes)
        : isPracticalMode
          ? eliminatoryFaults === 0 && (score / questionsToUse.length) * 100 >= 75
          : (score / questionsToUse.length) * 100 >= 75);

    return (
      <ExamReviewPanel
        jConfig={jConfig}
        isExamMode={isExamKioskMode}
        isPracticalMode={isPracticalMode}
        eliminatoryFaults={eliminatoryFaults}
        examTimedOut={examTimedOut}
        passed={passed}
        score={score}
        total={questionsToUse.length}
        sectionStats={sectionStats}
        entries={answeredEntries}
        onRetryMistakes={(missed) => void initializeSession(missed, true)}
        onRestart={() => void initializeSession()}
        onBack={() => (onBackToQuizMenu ? onBackToQuizMenu() : onBackToMenu())}
      />
    );
  }

  const currentQuestion = questionsToUse[currentIndex];
  const currentSectionSpec = jConfig.sections.find((s) => s.id === currentQuestion.section);
  const canDefer = isExamKioskMode && currentIndex < questionsToUse.length - 1;

  const getModeTitle = () => {
    if (retryModeActive) return 'Révision ciblée des erreurs';
    if (isSingleQuestionMode) return 'Rappel de sécurité';
    if (mode === 'examen') return jConfig.examTitle;
    if (mode === 'pratique') return 'Examen pratique sur route (Évaluateur)';
    if (mode === 'scenario') return 'Mises en situation réelles';
    if (mode === 'revisions') return 'Révision de mes erreurs';
    if (mode === 'thematique') {
      const sec = jConfig.sections.find((s) => s.id === category);
      if (sec) return sec.label;
      const cat = QUIZ_CATEGORIES.find((c) => c.id === category);
      return cat?.name ?? 'Entraînement thématique';
    }
    return `Pratique libre · ${jConfig.shortName}`;
  };

  return (
    <div className="min-h-[100dvh] w-full bg-canvas-bg overflow-x-clip safe-padding">
      <div className="min-h-[100dvh] flex items-start sm:items-center justify-center p-2.5 sm:p-5 md:p-8 pb-10">
        <div
          className={`bg-surface rounded-2xl border shadow-sm overflow-hidden ${
            isSingleQuestionMode ? 'border-danger/50' : 'border-border-subtle'
          } max-w-3xl w-full`}
        >
          {/* Continuous Linear Progress Bar */}
          {!isSingleQuestionMode && (
            <div className="h-1.5 w-full bg-surface-elevated">
              <div
                className="h-full bg-accent transition-transform duration-300 ease-out origin-left"
                style={{
                  transform: `scaleX(${Math.max(
                    0.02,
                    Math.min(1, (currentIndex + (isAnswered ? 1 : 0.3)) / questionsToUse.length)
                  )})`,
                }}
              />
            </div>
          )}

          <div className="p-4 sm:p-6 md:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-5 border-b border-border-subtle pb-3.5 sm:pb-4">
            <div className="flex items-center gap-2 min-w-0 w-full sm:w-auto">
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
                {currentSectionSpec && isExamKioskMode && (
                  <p className="text-[11px] text-text-muted mt-0.5">
                    Bloc : {currentSectionSpec.label} (seuil {currentSectionSpec.passThresholdPct}%)
                    · Aucune correction avant soumission finale
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReadAloud}
                aria-label="Lire la question à voix haute"
                title="Lecture vocale de l'énoncé"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-surface-elevated hover:bg-surface-hover border border-border-subtle text-text-secondary hover:text-text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Volume2 size={16} aria-hidden="true" />
              </button>
              {isExamKioskMode && (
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

          {/* Official Exam Section Stepper Bar */}
          {isExamKioskMode && jConfig.sections.length > 1 && (
            <div
              className="mb-4 sm:mb-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
              aria-label="Progression des sections de l'examen"
            >
              {jConfig.sections.map((sec, idx) => {
                const answeredInSec = sectionStats[sec.id]?.answered ?? 0;
                const isCurrent = sec.id === currentQuestion.section;
                const isCompleted = answeredInSec >= sec.targetCount;
                return (
                  <div
                    key={sec.id}
                    className={`rounded-lg border px-3 py-2 transition-colors ${
                      isCurrent
                        ? 'bg-accent/10 border-accent text-text-primary'
                        : isCompleted
                          ? 'bg-success/10 border-success/30 text-success'
                          : 'bg-surface-elevated border-border-subtle text-text-muted'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                      <span className="truncate">
                        {idx + 1}. {sec.label}
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {answeredInSec}/{sec.targetCount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Scenario Countdown */}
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

          {/* Real-Life Context Tag */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              {currentQuestion.realLifeTag && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-surface-elevated border border-border-subtle text-[11px] font-mono text-accent">
                  {currentQuestion.realLifeTag}
                </span>
              )}
              {currentQuestion.isEliminatory && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-danger/10 border border-danger/30 text-[11px] font-semibold text-danger">
                  <ShieldAlert size={13} aria-hidden="true" />
                  Faute éliminatoire possible
                </span>
              )}
            </div>
            {deferredIds.includes(currentQuestion.id) && (
              <span className="text-[11px] font-mono text-warning">Question reportée</span>
            )}
          </div>

          {/* Visual Road Scene (Intersection / Mirror / Winter / Corridor) */}
          {currentQuestion.sceneType && (
            <div className="mb-5">
              <RoadSceneGraphic scene={currentQuestion.sceneType} />
            </div>
          )}

          {/* Scenario Narrative */}
          {currentQuestion.scenario && (
            <div className="bg-surface-elevated border-l-2 border-accent p-4 mb-5 rounded-r-lg">
              <p className="text-text-secondary text-sm leading-relaxed">
                {currentQuestion.scenario}
              </p>
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-4 sm:gap-6">
            {currentQuestion.signType && (
              <div className="flex-shrink-0 flex justify-center items-start">
                <div className="p-3 sm:p-5 bg-slate-100 rounded-xl border border-border-subtle">
                  <SignGraphic
                    type={currentQuestion.signType}
                    subPlate={currentQuestion.subPlate}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-xl font-bold text-text-primary mb-4 sm:mb-5 leading-snug">
                {currentQuestion.question}
              </h3>

              <div className="space-y-2.5" role="radiogroup" aria-label="Choix de réponse">
                {currentQuestion.options.map((option, idx) => {
                  let btnClass =
                    'w-full min-h-[52px] px-3.5 sm:px-4 py-3 text-left rounded-xl border text-sm font-medium transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ';

                  if (isExamKioskMode) {
                    btnClass +=
                      pendingOption === idx
                        ? 'bg-accent/15 border-accent text-text-primary'
                        : 'bg-surface-elevated border-border-subtle hover:bg-surface-hover hover:border-border-strong text-text-primary';
                  } else if (!isAnswered) {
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
                      disabled={!isExamKioskMode && isAnswered}
                      className={btnClass}
                    >
                      <div className="flex justify-between items-center gap-3">
                        <div className="flex items-start gap-3">
                          <span
                            className={`w-6 h-6 rounded font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                              isExamKioskMode && pendingOption === idx
                                ? 'bg-accent text-white'
                                : 'bg-surface border border-border-strong text-text-secondary'
                            }`}
                          >
                            {OPTION_LETTERS[idx] ?? idx + 1}
                          </span>
                          <span>{option}</span>
                        </div>
                        {!isExamKioskMode && isAnswered && idx === currentQuestion.correctIndex && (
                          <CheckCircle2
                            size={18}
                            className="text-accent shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {!isExamKioskMode &&
                          isAnswered &&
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

              {!isExamKioskMode && selectedOption === -1 && (
                <div className="mt-4 bg-danger/15 border border-danger/40 p-3 rounded-lg">
                  <p className="text-danger text-sm flex items-center gap-2">
                    <Clock size={15} aria-hidden="true" />
                    Temps écoulé. En situation réelle, anticipez la décision plus tôt.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Exam Kiosk Footer (Two-step Confirm + Defer) */}
          {isExamKioskMode && (
            <div className="mt-6 pt-5 border-t border-border-subtle flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleDeferQuestion}
                disabled={!canDefer}
                className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-xl text-text-secondary hover:text-text-primary text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <SkipForward size={16} aria-hidden="true" />
                Passer et revoir plus tard
              </button>

              <button
                type="button"
                disabled={pendingOption === null}
                onClick={() => {
                  if (pendingOption !== null) commitAnswer(pendingOption);
                }}
                className="w-full sm:w-auto min-h-[50px] px-6 py-2.5 bg-accent hover:bg-accent-hover active:scale-[0.98] text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {currentIndex < questionsToUse.length - 1
                  ? 'Confirmer la réponse'
                  : 'Soumettre mon examen'}
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Practice Mode Immediate Explanation Footer */}
          {!isExamKioskMode && isAnswered && (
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

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                {!aiExplanation ? (
                  <button
                    type="button"
                    onClick={handleRequestAiDetail}
                    disabled={loadingExplain}
                    className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-xl text-text-secondary hover:text-text-primary text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <MessageSquare size={16} aria-hidden="true" />
                    {loadingExplain ? 'Analyse en cours...' : 'Précision du moniteur IA'}
                  </button>
                ) : (
                  <span className="hidden sm:block" />
                )}

                <button
                  type="button"
                  onClick={handleNextPractice}
                  className="w-full sm:w-auto min-h-[50px] px-5 py-2.5 bg-accent hover:bg-accent-hover active:scale-[0.98] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
    </div>
  );
};

export default QuizView;
