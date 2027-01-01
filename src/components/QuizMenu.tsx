import React from 'react';
import { Jurisdiction, QuizMode } from '../types';
import { JURISDICTIONS, JURISDICTION_LIST } from '../data/jurisdictions';
import { QUIZ_CATEGORIES } from '../data/quizCategories';
import { useProgress } from '../hooks/useProgress';
import {
  Shuffle,
  BookOpen,
  GraduationCap,
  Timer,
  Octagon,
  GitBranch,
  Gauge,
  CloudRain,
  Users,
  ArrowLeft,
  Trophy,
  CheckCircle2,
  RotateCcw,
  MapPin,
  ClipboardCheck,
} from 'lucide-react';

interface QuizMenuProps {
  jurisdiction: Jurisdiction;
  onJurisdictionChange: (j: Jurisdiction) => void;
  onSelectMode: (mode: QuizMode, category?: string) => void;
  onBack: () => void;
}

const getCategoryIcon = (iconName: string, size = 20) => {
  switch (iconName) {
    case 'Octagon':
      return <Octagon size={size} aria-hidden="true" />;
    case 'GitBranch':
      return <GitBranch size={size} aria-hidden="true" />;
    case 'Gauge':
      return <Gauge size={size} aria-hidden="true" />;
    case 'CloudRain':
      return <CloudRain size={size} aria-hidden="true" />;
    case 'Users':
      return <Users size={size} aria-hidden="true" />;
    default:
      return <BookOpen size={size} aria-hidden="true" />;
  }
};

const QuizMenu: React.FC<QuizMenuProps> = ({
  jurisdiction,
  onJurisdictionChange,
  onSelectMode,
  onBack,
}) => {
  const { progress, getCategorySuccessRate, getOverallSuccessRate, getJourneyProgress } =
    useProgress();
  const overallRate = getOverallSuccessRate();
  const journey = getJourneyProgress(jurisdiction);
  const jConfig = JURISDICTIONS[jurisdiction];
  const weakCount = progress.weakQuestions.length;
  const recentJurisdictionExams = progress.examHistory
    .filter((e) => e.jurisdiction === jurisdiction)
    .slice(0, 3);
  const recentPasses = recentJurisdictionExams.filter((e) => e.passed).length;
  const isExamReady = recentPasses >= 2;

  return (
    <div className="min-h-[100dvh] w-full bg-canvas-bg overflow-x-clip safe-padding">
      <div className="max-w-5xl mx-auto p-4 sm:p-6 md:p-10 pb-12">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm text-text-secondary hover:text-text-primary transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Retour au menu</span>
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 mb-6 border-b border-border-subtle">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-accent mb-1">
              {jConfig.authority}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary tracking-tight">
              Centre d&apos;apprentissage
            </h1>
            <p className="text-sm text-text-secondary mt-1">{jConfig.subtitle}</p>
          </div>

          <div className="bg-surface rounded-xl px-5 py-3.5 border border-border-subtle shadow-xs flex items-center gap-4 w-full md:w-auto">
            <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/30 text-accent flex items-center justify-center shrink-0">
              <Trophy size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-2xl font-mono tabular-nums font-bold text-text-primary leading-none">
                {overallRate}%
              </p>
              <p className="text-xs text-text-muted mt-1">
                {progress.totalQuestionsAnswered} question
                {progress.totalQuestionsAnswered > 1 ? 's' : ''} ·{' '}
                <span className={isExamReady ? 'text-accent font-semibold' : 'text-text-secondary'}>
                  {isExamReady
                    ? `Prêt (${recentPasses}/3 examens réussis)`
                    : recentJurisdictionExams.length > 0
                      ? `${recentPasses}/${recentJurisdictionExams.length} examens réussis`
                      : 'Passez un examen blanc'}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Global Journey Progress Strip */}
        <div className="mb-8 bg-surface border border-border-subtle rounded-xl p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-text-primary">
              Progression vers votre examen ({journey.completedCount}/{journey.totalSteps} étapes
              validées)
            </span>
            <span className="font-mono tabular-nums font-bold text-accent">
              {journey.overallPct}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-canvas-bg border border-border-subtle overflow-hidden">
            <div
              className={`h-full transition-transform duration-300 ease-out origin-left ${
                journey.isFullyComplete ? 'bg-success' : 'bg-accent'
              }`}
              style={{
                transform: `scaleX(${Math.max(0.02, Math.min(1, journey.overallPct / 100))})`,
              }}
            />
          </div>
        </div>

        {/* Province / Jurisdiction Switcher */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
            <MapPin size={14} aria-hidden="true" />
            <span>Juridiction / Normes d&apos;examen</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Sélectionner la province ou le pays"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            {JURISDICTION_LIST.map((item) => {
              const active = item.id === jurisdiction;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onJurisdictionChange(item.id)}
                  className={`min-h-[52px] px-4 py-3 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? 'bg-surface-elevated border-accent text-text-primary'
                      : 'bg-surface border-border-subtle text-text-secondary hover:bg-surface-elevated'
                  }`}
                >
                  <div className="font-semibold text-sm text-text-primary">{item.name}</div>
                  <div className="text-[11px] text-text-muted mt-0.5">{item.authority}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Modes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mb-10">
          <button
            type="button"
            onClick={() => onSelectMode('examen')}
            className="bg-surface hover:bg-surface-elevated border border-accent/40 hover:border-accent rounded-xl p-5 text-left transition-colors min-h-[132px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mb-3.5">
              <GraduationCap size={20} aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-sm font-bold text-text-primary">{jConfig.examTitle}</h2>
              {progress.examPassed && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-accent/15 text-accent px-2 py-0.5 rounded-full">
                  <CheckCircle2 size={11} aria-hidden="true" /> Validé
                </span>
              )}
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">{jConfig.examSummary}</p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('pratique')}
            className="bg-surface hover:bg-surface-elevated border border-warning/40 hover:border-warning rounded-xl p-5 text-left transition-colors min-h-[132px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="w-10 h-10 rounded-lg bg-warning/15 border border-warning/30 text-warning flex items-center justify-center mb-3.5">
              <ClipboardCheck size={20} aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-sm font-bold text-text-primary">Examen pratique (Route)</h2>
              <span className="text-[10px] font-mono uppercase font-semibold bg-warning/15 text-warning px-2 py-0.5 rounded-full">
                Évaluateur
              </span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Grille SAAQ Classe 5 / MTO G2-G : ≥ 75 % et 0 faute éliminatoire (angles morts,
              arrêts, virages, stationnement).
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('libre')}
            className="bg-surface hover:bg-surface-elevated border border-border-subtle hover:border-border-strong rounded-xl p-5 text-left transition-colors min-h-[132px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border-subtle text-text-primary flex items-center justify-center mb-3.5">
              <Shuffle size={20} aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold text-text-primary mb-1">Pratique libre</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Série aléatoire sans chronomètre avec explications réglementaires.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('scenario')}
            className="bg-surface hover:bg-surface-elevated border border-border-subtle hover:border-border-strong rounded-xl p-5 text-left transition-colors min-h-[132px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border-subtle text-info flex items-center justify-center mb-3.5">
              <Timer size={20} aria-hidden="true" />
            </div>
            <h2 className="text-sm font-bold text-text-primary mb-1">Cas réels (Visuels)</h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              Scènes illustrées chronométrées : 4-arrêts, autobus scolaire, corridor, hiver, angles
              morts.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('revisions')}
            disabled={weakCount === 0}
            className="bg-surface hover:bg-surface-elevated border border-border-subtle hover:border-border-strong rounded-xl p-5 text-left transition-colors min-h-[132px] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="w-10 h-10 rounded-lg bg-surface-elevated border border-border-subtle text-warning flex items-center justify-center mb-3.5">
              <RotateCcw size={20} aria-hidden="true" />
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="text-sm font-bold text-text-primary">Mes erreurs</h2>
              <span className="text-xs font-mono tabular-nums text-text-muted">{weakCount}</span>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              {weakCount > 0
                ? 'Retravaillez vos questions ratées jusqu’à maîtrise complète.'
                : 'Aucune erreur enregistrée pour le moment.'}
            </p>
          </button>
        </div>

        {/* Official Exam Sections (QC / ON) */}
        {jurisdiction !== 'fr' && (
          <div className="mb-10">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-text-primary">
                Sections officielles ({jConfig.shortName})
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Travaillez séparément chaque bloc évalué à l&apos;examen officiel.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {jConfig.sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onSelectMode('thematique', sec.id)}
                  className="bg-surface hover:bg-surface-elevated border border-border-subtle hover:border-border-strong rounded-xl p-5 text-left transition-colors min-h-[88px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="text-sm font-bold text-text-primary">{sec.label}</h3>
                    <span className="text-[11px] font-mono tabular-nums text-accent bg-accent/10 px-2 py-0.5 rounded">
                      ≥ {sec.passThresholdPct}%
                    </span>
                  </div>
                  <p className="text-xs text-text-muted">
                    Entraînement ciblé sur cette section officielle.
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Thematic Categories */}
        <div className="mb-4">
          <h2 className="text-lg font-bold text-text-primary">Entraînement par thème</h2>
          <p className="text-xs text-text-muted mt-0.5">
            Progression suivie automatiquement par catégorie.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {QUIZ_CATEGORIES.map((category) => {
            const successRate = getCategorySuccessRate(category.id);
            const stats = progress.categoryStats[category.id];
            const questionsAnswered = stats?.answered ?? 0;

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectMode('thematique', category.id)}
                className="bg-surface hover:bg-surface-elevated border border-border-subtle hover:border-border-strong rounded-xl p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-lg bg-canvas-bg border border-border-subtle text-text-primary flex items-center justify-center shrink-0">
                    {getCategoryIcon(category.icon, 18)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-text-primary truncate">
                      {category.name}
                    </h3>
                    <p className="text-xs text-text-muted mt-0.5 line-clamp-2">
                      {category.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums mb-1.5">
                    <span className="text-text-muted">{questionsAnswered} rép.</span>
                    <span className="text-text-secondary font-semibold">{successRate}%</span>
                  </div>
                  <div className="h-1.5 bg-canvas-bg rounded-full overflow-hidden border border-border-subtle">
                    <div
                      className="h-full bg-accent transition-transform duration-300 origin-left"
                      style={{
                        transform: `scaleX(${Math.max(0, Math.min(1, successRate / 100))})`,
                      }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default QuizMenu;
