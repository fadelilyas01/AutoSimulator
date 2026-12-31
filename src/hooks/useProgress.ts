import { useState, useEffect, useCallback } from 'react';
import { UserProgress, DEFAULT_PROGRESS, Jurisdiction } from '../types';
import { parseUserProgress } from '../utils/validation';

const STORAGE_KEY = 'autoecole_progress_v1';

export const useProgress = () => {
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('autoecole_progress');
      if (stored) {
        setProgress(parseUserProgress(stored));
      }
    } catch {
      setProgress(DEFAULT_PROGRESS);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [progress, isLoaded]);

  const recordAnswer = useCallback((questionId: string, category: string, isCorrect: boolean) => {
    setProgress((prev) => {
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
  }, []);

  const recordExamAttempt = useCallback(
    (passed: boolean, jurisdiction: Jurisdiction = 'qc', score = 0, total = 1) => {
      setProgress((prev) => ({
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
      }));
    },
    []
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

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('autoecole_progress');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return {
    progress,
    isLoaded,
    recordAnswer,
    recordExamAttempt,
    getCategorySuccessRate,
    getOverallSuccessRate,
    resetProgress,
  };
};
