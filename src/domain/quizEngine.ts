import { ExamSectionSpec, Jurisdiction, OfficialQuestion } from '../types';

export interface SectionResultStat {
  answered: number;
  correct: number;
}

/**
 * Fisher-Yates shuffle returning a new array without mutating the input.
 * Accepts an optional RNG function for deterministic offline unit tests.
 */
export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Selects up to `count` unique questions prioritizing questions not present in `seenIds`.
 * Only recycles previously seen questions once all unseen questions have been exhausted.
 */
export function pickFreshQuestions(
  pool: readonly OfficialQuestion[],
  count: number,
  seenIds: ReadonlySet<string>,
  rng: () => number = Math.random
): OfficialQuestion[] {
  const uniqueMap = new Map<string, OfficialQuestion>();
  for (const q of pool) {
    if (!uniqueMap.has(q.id)) uniqueMap.set(q.id, q);
  }
  const uniquePool = Array.from(uniqueMap.values());
  const unseen = shuffle(
    uniquePool.filter((q) => !seenIds.has(q.id)),
    rng
  );

  if (unseen.length >= count) {
    return unseen.slice(0, count);
  }

  const seen = shuffle(
    uniquePool.filter((q) => seenIds.has(q.id)),
    rng
  );
  return [...unseen, ...seen].slice(0, count);
}

/**
 * Computes official exam pass/fail verdict according to jurisdiction rules:
 * - France: fewer than 5 mistakes out of 40.
 * - Québec (SAAQ) / Ontario (MTO G1): every section must independently meet its threshold.
 */
export function computeExamPassed(
  jurisdiction: Jurisdiction,
  sections: readonly ExamSectionSpec[],
  statsMap: Record<string, SectionResultStat>,
  totalMistakes: number
): boolean {
  if (jurisdiction === 'fr') {
    return totalMistakes < 5;
  }
  return sections.every((sec) => {
    const st = statsMap[sec.id];
    if (!st || st.answered === 0) return false;
    return (st.correct / st.answered) * 100 >= sec.passThresholdPct;
  });
}

/**
 * Computes practical road-test verdict (SAAQ Classe 5 / MTO G2-G evaluator rules):
 * requires >= 75% overall AND strictly 0 eliminatory faults.
 */
export function computePracticalExamPassed(
  score: number,
  total: number,
  eliminatoryFaults: number
): boolean {
  if (total <= 0) return false;
  return eliminatoryFaults === 0 && (score / total) * 100 >= 75;
}
