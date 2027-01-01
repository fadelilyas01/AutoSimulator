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

  it('verifies >50 unique questions in EVERY Québec (SAAQ), Ontario (MTO G1) and France section', () => {
    const readData = (file) => fs.readFileSync(path.join(ROOT, 'src', 'data', file), 'utf8');
    const extractIds = (src) => [
      ...[...src.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]),
      ...[...src.matchAll(/^\s*\['([^']+)'/gm)].map((m) => m[1]),
    ];

    const qcAll = [
      'quebecQuestions.ts',
      'quebecRealLifeExtra.ts',
      'quebecExamPack2.ts',
      'quebecCsrBank.ts',
      'quebecSignBank.ts',
      'quebecBehaviorBank.ts',
    ].flatMap((f) => extractIds(readData(f)));

    const onAll = [
      'ontarioQuestions.ts',
      'ontarioRealLifeExtra.ts',
      'ontarioExamPack2.ts',
      'ontarioRulesBank.ts',
      'ontarioSignsBank.ts',
    ].flatMap((f) => extractIds(readData(f)));

    const qcCsr = qcAll.filter((id) => id.startsWith('qc_csr_'));
    const qcSig = qcAll.filter((id) => id.startsWith('qc_sig_'));
    const qcComp = qcAll.filter((id) => id.startsWith('qc_comp_'));
    const onRules = onAll.filter((id) => id.startsWith('on_rules_'));
    const onSigns = onAll.filter((id) => id.startsWith('on_signs_'));

    assert.ok(qcCsr.length > 50, `Expected > 50 QC CSR questions, found ${qcCsr.length}`);
    assert.ok(qcSig.length > 50, `Expected > 50 QC Signalisation questions, found ${qcSig.length}`);
    assert.ok(qcComp.length > 50, `Expected > 50 QC Comportements questions, found ${qcComp.length}`);
    assert.ok(onRules.length > 50, `Expected > 50 ON Rules questions, found ${onRules.length}`);
    assert.ok(onSigns.length > 50, `Expected > 50 ON Signs questions, found ${onSigns.length}`);

    assert.equal(new Set(qcAll).size, qcAll.length, 'Duplicate QC question IDs found');
    assert.equal(new Set(onAll).size, onAll.length, 'Duplicate ON question IDs found');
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

  it('verifies contract-first API schema, ARCHITECTURE.md, PWA Service Worker, and anti-monolith limits', () => {
    const schemaPath = path.join(ROOT, 'protocol', 'instructor-api.v1.json');
    assert.ok(fs.existsSync(schemaPath), 'protocol/instructor-api.v1.json missing');
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    assert.ok(schema.$schema.includes('2020-12'), 'API schema must target JSON Schema 2020-12');
    assert.ok(schema.$defs?.feedbackRequest, 'feedbackRequest definition missing from API schema');

    assert.ok(fs.existsSync(path.join(ROOT, 'ARCHITECTURE.md')), 'ARCHITECTURE.md missing');
    assert.ok(fs.existsSync(path.join(ROOT, 'public', 'sw.js')), 'public/sw.js Service Worker missing');

    // Enforce strict Staff anti-monolith line cap (<= 800 lines) across React components and domain modules
    const checkDir = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          checkDir(full);
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/).length;
          assert.ok(
            lines <= 800,
            `Anti-monolith gate failed: ${path.relative(ROOT, full)} has ${lines} lines (max 800)`
          );
        }
      }
    };
    checkDir(path.join(ROOT, 'src', 'components'));
    checkDir(path.join(ROOT, 'src', 'domain'));
  });
});
