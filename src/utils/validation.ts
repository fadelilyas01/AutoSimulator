import { DEFAULT_PROGRESS, ExamRecord, Jurisdiction, RouteCompletion, UserProgress } from '../types';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_JURISDICTIONS = new Set<Jurisdiction>(['qc', 'on', 'fr']);
const MAX_WEAK_QUESTIONS = 250;
const MAX_EXAM_HISTORY = 20;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toSafeNonNegativeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return fallback;
  }
  return Math.min(Math.floor(value), 1_000_000);
}

export function parseUserProgress(raw: string): UserProgress {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed)) {
      return { ...DEFAULT_PROGRESS };
    }

    const categoryStats: Record<string, { answered: number; correct: number }> = {};
    if (isPlainRecord(parsed.categoryStats)) {
      for (const [key, entry] of Object.entries(parsed.categoryStats)) {
        if (FORBIDDEN_KEYS.has(key) || key.length === 0 || key.length > 64) continue;
        if (!isPlainRecord(entry)) continue;
        const answered = toSafeNonNegativeInt(entry.answered);
        const correct = Math.min(toSafeNonNegativeInt(entry.correct), answered);
        categoryStats[key] = { answered, correct };
      }
    }

    const weakQuestions: string[] = [];
    if (Array.isArray(parsed.weakQuestions)) {
      for (const item of parsed.weakQuestions) {
        if (weakQuestions.length >= MAX_WEAK_QUESTIONS) break;
        if (typeof item === 'string' && item.length > 0 && item.length <= 80) {
          weakQuestions.push(item);
        }
      }
    }

    const examHistory: ExamRecord[] = [];
    if (Array.isArray(parsed.examHistory)) {
      for (const entry of parsed.examHistory) {
        if (examHistory.length >= MAX_EXAM_HISTORY) break;
        if (!isPlainRecord(entry)) continue;
        const j = entry.jurisdiction;
        if (typeof j !== 'string' || !VALID_JURISDICTIONS.has(j as Jurisdiction)) continue;
        const total = Math.max(1, toSafeNonNegativeInt(entry.total, 1));
        const score = Math.min(toSafeNonNegativeInt(entry.score, 0), total);
        examHistory.push({
          date: typeof entry.date === 'string' ? entry.date.slice(0, 64) : '',
          jurisdiction: j as Jurisdiction,
          passed: Boolean(entry.passed),
          score,
          total,
        });
      }
    }

    const completedRoutes: Record<string, RouteCompletion> = {};
    if (isPlainRecord(parsed.completedRoutes)) {
      for (const [key, entry] of Object.entries(parsed.completedRoutes)) {
        if (FORBIDDEN_KEYS.has(key) || key.length === 0 || key.length > 64) continue;
        if (!isPlainRecord(entry)) continue;
        const bestPct = Math.min(100, toSafeNonNegativeInt(entry.bestPct, 0));
        const completedAt =
          typeof entry.completedAt === 'string' ? entry.completedAt.slice(0, 64) : '';
        completedRoutes[key] = { bestPct, completedAt };
      }
    }

    const totalQuestionsAnswered = toSafeNonNegativeInt(parsed.totalQuestionsAnswered);
    const correctAnswers = Math.min(toSafeNonNegativeInt(parsed.correctAnswers), totalQuestionsAnswered);
    const examAttempts = toSafeNonNegativeInt(parsed.examAttempts);
    const examPassed = typeof parsed.examPassed === 'boolean' ? parsed.examPassed : false;
    const practicalExamPassed =
      typeof parsed.practicalExamPassed === 'boolean' ? parsed.practicalExamPassed : false;
    const lastSessionDate =
      typeof parsed.lastSessionDate === 'string' && parsed.lastSessionDate.length <= 64
        ? parsed.lastSessionDate
        : '';

    return {
      totalQuestionsAnswered,
      correctAnswers,
      categoryStats,
      weakQuestions,
      examAttempts,
      examPassed,
      practicalExamPassed,
      completedRoutes,
      examHistory,
      lastSessionDate,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function parseInstructorResponse(data: unknown): string | null {
  if (!isPlainRecord(data)) return null;
  if (typeof data.text !== 'string') return null;
  const trimmed = data.text.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 600) : null;
}

export function generateSafeId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}
