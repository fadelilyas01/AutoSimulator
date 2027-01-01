import { Jurisdiction, OfficialQuestion } from '../types';
import { getCategoryForType } from './quizCategories';

/**
 * Lazy-loads only the question bank required for the active jurisdiction.
 * Keeps the initial app bundle small and fast on mobile networks.
 */
export async function loadPoolForJurisdiction(
  jurisdiction: Jurisdiction
): Promise<OfficialQuestion[]> {
  if (jurisdiction === 'qc') {
    const mod = await import('./quebecQuestions');
    return mod.QUEBEC_QUESTIONS;
  }

  if (jurisdiction === 'on') {
    const mod = await import('./ontarioQuestions');
    return mod.ONTARIO_QUESTIONS;
  }

  const [quizMod, scenMod, extraMod] = await Promise.all([
    import('./quizQuestions'),
    import('./scenarioQuestions'),
    import('./franceExtraBank'),
  ]);

  return [
    ...quizMod.QUIZ_DATA.map((q) => ({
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
    ...scenMod.SCENARIO_QUESTIONS.map((q) => ({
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
    ...extraMod.FRANCE_EXTRA_BANK,
  ];
}

export async function loadPracticalExamBank(): Promise<OfficialQuestion[]> {
  const mod = await import('./practicalDrivingExam');
  return mod.PRACTICAL_DRIVING_EXAM_QUESTIONS;
}
