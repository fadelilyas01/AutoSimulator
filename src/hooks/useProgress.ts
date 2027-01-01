import { useState, useEffect, useCallback } from 'react';
import { UserProgress, DEFAULT_PROGRESS, Jurisdiction } from '../types';
import { parseUserProgress } from '../utils/validation';

const STORAGE_KEY = 'autoecole_progress_v1';
const PROGRESS_SYNC_EVENT = 'autoecole-progress-updated';

export interface JourneyStep {
  id: 'basics' | 'mastery' | 'sim3d' | 'practical' | 'official';
  stepNumber: number;
  title: string;
  detail: string;
  completed: boolean;
  progressPct: number;
}

export interface JourneySummary {
  steps: JourneyStep[];
  completedCount: number;
  totalSteps: number;
  overallPct: number;
  isFullyComplete: boolean;
}

function readStoredProgress(): UserProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('autoecole_progress');
    if (stored) {
      return parseUserProgress(stored);
    }
  } catch {
    // Ignore storage errors
  }
  return { ...DEFAULT_PROGRESS };
}

function persistProgress(next: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(PROGRESS_SYNC_EVENT));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const useProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(() => readStoredProgress());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setProgress(readStoredProgress());
    setIsLoaded(true);

    const handleSync = () => {
      setProgress(readStoredProgress());
    };

    window.addEventListener(PROGRESS_SYNC_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener(PROGRESS_SYNC_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const updateProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      persistProgress(next);
      return next;
    });
  }, []);

  const recordAnswer = useCallback(
    (questionId: string, category: string, isCorrect: boolean) => {
      updateProgress((prev) => {
        const prevCat = prev.categoryStats[category] ?? { answered: 0, correct: 0 };
        const categoryStats = {
          ...prev.categoryStats,
          [category]: {
            answered: prevCat.answered + 1,
            correct: prevCat.correct + (isCorrect ? 1 : 0),
          },
        };

        const weakQuestions = isCorrect
          ? prev.weakQuestions.filter((id) => id !== questionId)
          : prev.weakQuestions.includes(questionId)
            ? prev.weakQuestions
            : [...prev.weakQuestions, questionId];

        return {
          ...prev,
          totalQuestionsAnswered: prev.totalQuestionsAnswered + 1,
          correctAnswers: prev.correctAnswers + (isCorrect ? 1 : 0),
          categoryStats,
          weakQuestions,
          lastSessionDate: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const recordExamAttempt = useCallback(
    (passed: boolean, jurisdiction: Jurisdiction = 'qc', score = 0, total = 1) => {
      updateProgress((prev) => ({
        ...prev,
        examAttempts: prev.examAttempts + 1,
        examPassed: prev.examPassed || passed,
        examHistory: [
          {
            date: new Date().toISOString(),
            jurisdiction,
            passed,
            score,
            total,
          },
          ...prev.examHistory,
        ].slice(0, 15),
        lastSessionDate: new Date().toISOString(),
      }));
    },
    [updateProgress]
  );

  const recordPracticalExam = useCallback(
    (passed: boolean) => {
      updateProgress((prev) => ({
        ...prev,
        practicalExamPassed: prev.practicalExamPassed || passed,
        lastSessionDate: new Date().toISOString(),
      }));
    },
    [updateProgress]
  );

  const recordRouteCompletion = useCallback(
    (routeId: string, pct: number) => {
      const clampedPct = Math.max(0, Math.min(100, Math.round(pct)));
      updateProgress((prev) => {
        const existing = prev.completedRoutes[routeId];
        const bestPct = existing ? Math.max(existing.bestPct, clampedPct) : clampedPct;
        return {
          ...prev,
          completedRoutes: {
            ...prev.completedRoutes,
            [routeId]: {
              bestPct,
              completedAt: new Date().toISOString(),
            },
          },
          lastSessionDate: new Date().toISOString(),
        };
      });
    },
    [updateProgress]
  );

  const getCategorySuccessRate = useCallback(
    (category: string): number => {
      const stats = progress.categoryStats[category];
      if (!stats || stats.answered === 0) return 0;
      return Math.round((stats.correct / stats.answered) * 100);
    },
    [progress.categoryStats]
  );

  const getOverallSuccessRate = useCallback((): number => {
    if (progress.totalQuestionsAnswered === 0) return 0;
    return Math.round((progress.correctAnswers / progress.totalQuestionsAnswered) * 100);
  }, [progress.totalQuestionsAnswered, progress.correctAnswers]);

  const getJourneyProgress = useCallback(
    (jurisdiction: Jurisdiction): JourneySummary => {
      const answered = progress.totalQuestionsAnswered;
      const rate = getOverallSuccessRate();

      const basicsPct = Math.min(100, Math.round((answered / 15) * 100));
      const basicsDone = answered >= 15;

      const masteryDone = answered >= 20 && rate >= 75;
      const masteryPct = masteryDone
        ? 100
        : Math.min(95, Math.round((Math.min(answered, 20) / 20) * 50 + (Math.min(rate, 75) / 75) * 50));

      const routeIds = ['city_school', 'intersections_roundabouts', 'highway_winter'];
      const passedRoutes = routeIds.filter(
        (id) => (progress.completedRoutes[id]?.bestPct ?? 0) >= 75
      ).length;
      const sim3dDone = passedRoutes >= 3;
      const sim3dPct = Math.round((passedRoutes / 3) * 100);

      const practicalDone = progress.practicalExamPassed;
      const practicalPct = practicalDone ? 100 : 0;

      const officialDone = progress.examHistory.some(
        (e) => e.jurisdiction === jurisdiction && e.passed
      );
      const officialPct = officialDone ? 100 : 0;

      const steps: JourneyStep[] = [
        {
          id: 'basics',
          stepNumber: 1,
          title: 'Bases du code & panneaux',
          detail: basicsDone
            ? `${answered} questions complétées`
            : `${answered}/15 questions répondues`,
          completed: basicsDone,
          progressPct: basicsPct,
        },
        {
          id: 'mastery',
          stepNumber: 2,
          title: 'Maîtrise théorique (≥ 75 %)',
          detail: masteryDone
            ? `Score global de ${rate} % validé`
            : `${rate} % actuel · vise 75 % sur 20+ questions`,
          completed: masteryDone,
          progressPct: masteryPct,
        },
        {
          id: 'sim3d',
          stepNumber: 3,
          title: 'Simulateur 3D guidé',
          detail: sim3dDone
            ? '3/3 trajets 3D maîtrisés'
            : `${passedRoutes}/3 trajets 3D réussis (≥ 75 %)`,
          completed: sim3dDone,
          progressPct: sim3dPct,
        },
        {
          id: 'practical',
          stepNumber: 4,
          title: 'Examen pratique (Route)',
          detail: practicalDone
            ? 'Grille évaluateur validée (0 faute éliminatoire)'
            : 'Réussir ≥ 75 % sans faute éliminatoire',
          completed: practicalDone,
          progressPct: practicalPct,
        },
        {
          id: 'official',
          stepNumber: 5,
          title: 'Examen officiel (Borne)',
          detail: officialDone
            ? 'Examen blanc officiel validé'
            : 'Réussir une simulation officielle complète',
          completed: officialDone,
          progressPct: officialPct,
        },
      ];

      const completedCount = steps.filter((s) => s.completed).length;
      const overallPct = Math.round(
        steps.reduce((acc, s) => acc + s.progressPct, 0) / steps.length
      );

      return {
        steps,
        completedCount,
        totalSteps: steps.length,
        overallPct,
        isFullyComplete: completedCount === steps.length,
      };
    },
    [progress, getOverallSuccessRate]
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('autoecole_progress');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(PROGRESS_SYNC_EVENT));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    progress,
    isLoaded,
    recordAnswer,
    recordExamAttempt,
    recordPracticalExam,
    recordRouteCompletion,
    getCategorySuccessRate,
    getOverallSuccessRate,
    getJourneyProgress,
    resetProgress,
  };
};
