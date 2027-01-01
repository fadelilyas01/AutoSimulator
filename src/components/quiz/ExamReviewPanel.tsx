import React from 'react';
import { JurisdictionConfig, OfficialQuestion } from '../../types';
import { Award, RotateCcw, XCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

export interface AnsweredEntry {
  question: OfficialQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

interface ExamReviewPanelProps {
  jConfig: JurisdictionConfig;
  isExamMode: boolean;
  isPracticalMode?: boolean;
  eliminatoryFaults?: number;
  examTimedOut: boolean;
  passed: boolean;
  score: number;
  total: number;
  sectionStats: Record<string, { answered: number; correct: number }>;
  entries: AnsweredEntry[];
  onRetryMistakes: (missedQuestions: OfficialQuestion[]) => void;
  onRestart: () => void;
  onBack: () => void;
}

const ExamReviewPanel: React.FC<ExamReviewPanelProps> = ({
  jConfig,
  isExamMode,
  isPracticalMode = false,
  eliminatoryFaults = 0,
  examTimedOut,
  passed,
  score,
  total,
  sectionStats,
  entries,
  onRetryMistakes,
  onRestart,
  onBack,
}) => {
  const overallPct = total > 0 ? Math.round((score / total) * 100) : 0;
  const missedEntries = entries.filter((e) => !e.isCorrect);

  return (
    <div className="absolute inset-0 bg-canvas-bg z-50 overflow-y-auto smooth-scroll safe-padding">
      <div className="min-h-full max-w-3xl mx-auto p-3.5 sm:p-6 md:p-10 pb-12 space-y-6">
        <div className="bg-surface border border-border-subtle p-6 sm:p-8 rounded-xl">
          <div className="text-center mb-6">
            <Award
              size={44}
              className={`mx-auto mb-3 ${passed ? 'text-accent' : 'text-danger'}`}
              aria-hidden="true"
            />
            <h2 className="text-2xl font-bold text-text-primary mb-1">
              {examTimedOut
                ? 'Temps réglementaire écoulé'
                : isPracticalMode
                  ? passed
                    ? 'Examen pratique sur route — Réussi'
                    : 'Examen pratique sur route — Échec'
                  : isExamMode
                    ? passed
                      ? `${jConfig.examTitle} — Réussi`
                      : `${jConfig.examTitle} — Non validé`
                    : 'Session terminée'}
            </h2>
            <p className="text-xs font-mono uppercase tracking-wider text-text-muted">
              {isPracticalMode ? 'Grille évaluateur SAAQ Classe 5 / MTO G2-G' : jConfig.authority}
            </p>
          </div>

          <div className="text-center mb-6">
            <div className="text-5xl font-mono tabular-nums font-bold text-text-primary">
              {score}
              <span className="text-2xl text-text-muted">/{total}</span>
            </div>
            <p className="text-sm font-mono tabular-nums text-text-secondary mt-1">
              Score global : {overallPct}%
            </p>
          </div>

          {isPracticalMode && (
            <div className="space-y-2.5 mb-6 bg-canvas-bg p-4 rounded-xl border border-border-subtle">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Grille d&apos;évaluation pratique (Route)
              </div>
              <div className="flex items-center justify-between gap-3 text-xs py-1.5 border-b border-border-subtle">
                <span className="text-text-secondary font-medium">
                  Seuil minimal de maîtrise (≥ 75 %)
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    overallPct >= 75 ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                  }`}
                >
                  {overallPct}% ({overallPct >= 75 ? 'CONFORME' : 'INSUFFISANT'})
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 text-xs py-1.5">
                <span className="text-text-secondary font-medium">
                  Fautes éliminatoires (0 tolérée)
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    eliminatoryFaults === 0
                      ? 'bg-success/15 text-success'
                      : 'bg-danger/15 text-danger'
                  }`}
                >
                  {eliminatoryFaults === 0
                    ? '0 FAUTE'
                    : `${eliminatoryFaults} ÉLIMINATOIRE${eliminatoryFaults > 1 ? 'S' : ''}`}
                </span>
              </div>
            </div>
          )}

          {isExamMode && jConfig.id !== 'fr' && (
            <div className="space-y-2.5 mb-6 bg-canvas-bg p-4 rounded-xl border border-border-subtle">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Verdict officiel par section
              </div>
              {jConfig.sections.map((sec) => {
                const st = sectionStats[sec.id] ?? { answered: 0, correct: 0 };
                const pct = st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
                const secPassed = st.answered > 0 && pct >= sec.passThresholdPct;
                return (
                  <div
                    key={sec.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 text-xs py-2 border-b border-border-subtle last:border-b-0"
                  >
                    <span className="text-text-secondary font-medium">{sec.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono tabular-nums text-text-primary font-semibold">
                        {st.correct}/{st.answered} ({pct}%)
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          secPassed ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
                        }`}
                      >
                        {secPassed ? 'RÉUSSI' : `< ${sec.passThresholdPct}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-sm text-text-secondary text-center mb-6 leading-relaxed">
            {passed
              ? 'Toutes les exigences officielles ont été respectées sur cette simulation.'
              : 'Consultez la revue détaillée de vos erreurs ci-dessous puis retravaillez-les immédiatement.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            {missedEntries.length > 0 && (
              <button
                type="button"
                onClick={() => onRetryMistakes(missedEntries.map((m) => m.question))}
                className="flex-1 min-h-[48px] px-4 py-3 bg-warning/20 hover:bg-warning/30 border border-warning/50 text-warning font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning"
              >
                <AlertTriangle size={16} aria-hidden="true" />
                Rejouer mes {missedEntries.length} erreur{missedEntries.length > 1 ? 's' : ''}
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 min-h-[48px] px-4 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={16} aria-hidden="true" />
              Nouvel essai
            </button>
            <button
              type="button"
              onClick={onBack}
              className="flex-1 min-h-[48px] px-4 py-3 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-lg text-text-primary font-semibold transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Centre d&apos;apprentissage
            </button>
          </div>
        </div>

        {/* Detailed Missed Questions Review */}
        {missedEntries.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-base font-bold text-text-primary">
              Revue détaillée de vos erreurs ({missedEntries.length})
            </h3>
            {missedEntries.map((entry, idx) => (
              <article
                key={`${entry.question.id}_${idx}`}
                className="bg-surface border border-border-subtle rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono uppercase tracking-wider text-danger font-semibold">
                      Erreur #{idx + 1}
                    </span>
                    {entry.question.isEliminatory && (
                      <span className="px-2 py-0.5 rounded bg-danger/15 text-danger text-[10px] font-bold uppercase tracking-wider">
                        Éliminatoire
                      </span>
                    )}
                  </div>
                  {entry.question.reference && (
                    <span className="text-[11px] font-mono text-text-muted">
                      {entry.question.reference}
                    </span>
                  )}
                </div>

                {entry.question.scenario && (
                  <p className="text-xs text-text-muted leading-relaxed">
                    {entry.question.scenario}
                  </p>
                )}

                <h4 className="text-sm font-bold text-text-primary">{entry.question.question}</h4>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-start gap-2 text-danger bg-danger/10 p-2.5 rounded-lg">
                    <XCircle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong>Votre réponse :</strong>{' '}
                      {entry.selectedIndex >= 0
                        ? entry.question.options[entry.selectedIndex]
                        : 'Temps écoulé (aucune réponse)'}
                    </span>
                  </div>
                  <div className="flex items-start gap-2 text-success bg-success/10 p-2.5 rounded-lg">
                    <CheckCircle2 size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      <strong>Bonne réponse :</strong>{' '}
                      {entry.question.options[entry.question.correctIndex]}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-text-secondary leading-relaxed border-l-2 border-accent pl-3">
                  {entry.question.explanation}
                </p>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};

export default ExamReviewPanel;
