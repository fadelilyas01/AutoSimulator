import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function loadTsModule(relativePath) {
  const source = fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  });
  const encoded = Buffer.from(transpiled.outputText, 'utf8').toString('base64');
  return import(`data:text/javascript;base64,${encoded}`);
}

describe('Pure Domain Engine & Exam Scoring Rules (Offline)', () => {
  it('prioritizes unseen questions before recycling seen ones in pickFreshQuestions', async () => {
    const { pickFreshQuestions } = await loadTsModule('src/domain/quizEngine.ts');
    const pool = Array.from({ length: 6 }, (_, i) => ({
      id: `q_${i + 1}`,
      jurisdiction: 'qc',
      section: 'csr',
      category: 'priorites',
      question: `Question ${i + 1}`,
      options: ['A', 'B'],
      correctIndex: 0,
      explanation: 'Explication',
      difficulty: 'facile',
    }));

    const seen = new Set(['q_1', 'q_2', 'q_3']);
    const picked = pickFreshQuestions(pool, 3, seen, () => 0.5);

    assert.equal(picked.length, 3);
    for (const q of picked) {
      assert.ok(!seen.has(q.id), `Expected unseen question, got ${q.id}`);
    }
  });

  it('enforces independent section thresholds for SAAQ (Québec) official exams', async () => {
    const { computeExamPassed } = await loadTsModule('src/domain/quizEngine.ts');
    const qcSections = [
      { id: 'csr', label: 'Code', passThresholdPct: 75, targetCount: 16 },
      { id: 'signalisation', label: 'Signalisation', passThresholdPct: 75, targetCount: 16 },
      { id: 'comportements', label: 'Comportements', passThresholdPct: 75, targetCount: 32 },
    ];

    // Passes when every section >= 75%
    assert.equal(
      computeExamPassed(
        'qc',
        qcSections,
        {
          csr: { answered: 16, correct: 12 },
          signalisation: { answered: 16, correct: 14 },
          comportements: { answered: 32, correct: 24 },
        },
        14
      ),
      true
    );

    // Fails if one section is < 75% even if overall average is > 80%
    assert.equal(
      computeExamPassed(
        'qc',
        qcSections,
        {
          csr: { answered: 16, correct: 11 }, // 68.75% -> fail
          signalisation: { answered: 16, correct: 16 },
          comportements: { answered: 32, correct: 32 },
        },
        5
      ),
      false
    );
  });

  it('enforces France 35/40 rule (< 5 mistakes)', async () => {
    const { computeExamPassed } = await loadTsModule('src/domain/quizEngine.ts');
    assert.equal(computeExamPassed('fr', [], {}, 4), true);
    assert.equal(computeExamPassed('fr', [], {}, 5), false);
  });

  it('enforces practical road-test evaluator rules (>= 75% AND 0 eliminatory faults)', async () => {
    const { computePracticalExamPassed } = await loadTsModule('src/domain/quizEngine.ts');
    assert.equal(computePracticalExamPassed(12, 15, 0), true); // 80%, 0 fault -> pass
    assert.equal(computePracticalExamPassed(14, 15, 1), false); // 93%, 1 eliminatory -> fail
    assert.equal(computePracticalExamPassed(11, 15, 0), false); // 73.3%, 0 fault -> fail
    assert.equal(computePracticalExamPassed(0, 0, 0), false); // empty -> fail-secure
  });
});
