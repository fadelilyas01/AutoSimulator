import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('Static Invariants & Compliance Checks (Offline)', () => {
  it('ensures no hardcoded API keys or unsafe-eval exist in source', () => {
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('Content-Security-Policy'), 'CSP meta tag missing');
    assert.ok(!indexHtml.includes('unsafe-eval'), 'unsafe-eval forbidden in CSP');

    const viteCfg = fs.readFileSync(path.join(ROOT, 'vite.config.ts'), 'utf8');
    assert.ok(!viteCfg.includes('GEMINI_API_KEY'), 'GEMINI_API_KEY must never be injected into Vite client bundle');
  });

  it('verifies public privacy policy and PWA manifest exist', () => {
    assert.ok(fs.existsSync(path.join(ROOT, 'public', 'privacy.html')), 'public/privacy.html missing');
    const manifestRaw = fs.readFileSync(path.join(ROOT, 'public', 'manifest.webmanifest'), 'utf8');
    const manifest = JSON.parse(manifestRaw);
    assert.equal(manifest.display, 'standalone');
  });

  it('verifies Québec (SAAQ) and Ontario (MTO G1) question banks are populated with unique IDs', () => {
    const qcSrc =
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'quebecQuestions.ts'), 'utf8') +
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'quebecRealLifeExtra.ts'), 'utf8') +
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'quebecExamPack2.ts'), 'utf8');
    const onSrc =
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'ontarioQuestions.ts'), 'utf8') +
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'ontarioRealLifeExtra.ts'), 'utf8') +
      fs.readFileSync(path.join(ROOT, 'src', 'data', 'ontarioExamPack2.ts'), 'utf8');

    const qcIds = [...qcSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
    const onIds = [...onSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);

    assert.ok(qcIds.length >= 48, `Expected >= 48 QC questions, found ${qcIds.length}`);
    assert.ok(onIds.length >= 40, `Expected >= 40 ON questions, found ${onIds.length}`);
    assert.equal(new Set(qcIds).size, qcIds.length, 'Duplicate QC question IDs found');
    assert.equal(new Set(onIds).size, onIds.length, 'Duplicate ON question IDs found');
  });

  it('prevents QuizView from resetting active quiz when progress.weakQuestions updates', () => {
    const quizViewSrc = fs.readFileSync(path.join(ROOT, 'src', 'components', 'QuizView.tsx'), 'utf8');
    assert.ok(
      !quizViewSrc.includes('jConfig.sections, progress.weakQuestions'),
      'buildQuestionSet must not depend on progress.weakQuestions (causes infinite quiz reset loop)'
    );
    assert.ok(
      quizViewSrc.includes('pickFreshQuestions'),
      'QuizView must prioritize unseen questions across sessions'
    );
  });
});
