import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';

interface QuizPracticeFeedbackProps {
  explanation: string;
  reference?: string;
  aiExplanation: string | null;
  loadingExplain: boolean;
  isSingleQuestionMode: boolean;
  isLastQuestion: boolean;
  onRequestDetail: () => void;
  onNext: () => void;
}

const QuizPracticeFeedback: React.FC<QuizPracticeFeedbackProps> = ({
  explanation,
  reference,
  aiExplanation,
  loadingExplain,
  isSingleQuestionMode,
  isLastQuestion,
  onRequestDetail,
  onNext,
}) => {
  return (
    <div className="mt-6 pt-5 border-t border-border-subtle space-y-4">
      <div className="bg-surface-elevated border-l-2 border-accent p-4 rounded-r-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <h4 className="text-accent font-semibold text-xs uppercase tracking-wider">
            Explication réglementaire
          </h4>
          {reference && (
            <span className="text-[11px] font-mono text-text-muted">{reference}</span>
          )}
        </div>
        <p className="text-text-secondary text-sm leading-relaxed">{explanation}</p>
      </div>

      {aiExplanation && (
        <div className="bg-surface-elevated border border-border-subtle p-4 rounded-lg">
          <h4 className="text-text-primary font-semibold text-xs uppercase tracking-wider mb-1">
            Complément pédagogique du moniteur
          </h4>
          <p className="text-text-secondary text-sm leading-relaxed">{aiExplanation}</p>
        </div>
      )}

      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
        {!aiExplanation ? (
          <button
            type="button"
            onClick={onRequestDetail}
            disabled={loadingExplain}
            className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 bg-surface-elevated hover:bg-surface-hover border border-border-subtle rounded-xl text-text-secondary hover:text-text-primary text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <MessageSquare size={16} aria-hidden="true" />
            {loadingExplain ? 'Chargement...' : 'Demander une précision au moniteur'}
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}

        <button
          type="button"
          onClick={onNext}
          className="w-full sm:w-auto min-h-[50px] px-5 py-2.5 bg-accent hover:bg-accent-hover active:scale-[0.98] text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {isSingleQuestionMode
            ? 'Retour au menu'
            : !isLastQuestion
              ? 'Question suivante'
              : 'Voir le bilan'}
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default QuizPracticeFeedback;
