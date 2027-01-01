import React from 'react';
import { ExamSectionSpec } from '../../types';

interface ExamSectionStepperProps {
  sections: readonly ExamSectionSpec[];
  currentSectionId: string;
  sectionStats: Record<string, { answered: number; correct: number }>;
}

const ExamSectionStepper: React.FC<ExamSectionStepperProps> = ({
  sections,
  currentSectionId,
  sectionStats,
}) => {
  if (sections.length <= 1) return null;

  return (
    <div
      className="mb-4 sm:mb-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2"
      aria-label="Progression des sections de l'examen"
    >
      {sections.map((sec, idx) => {
        const answeredInSec = sectionStats[sec.id]?.answered ?? 0;
        const isCurrent = sec.id === currentSectionId;
        const isCompleted = answeredInSec >= sec.targetCount;
        return (
          <div
            key={sec.id}
            className={`rounded-lg border px-3 py-2 transition-colors ${
              isCurrent
                ? 'bg-accent/10 border-accent text-text-primary'
                : isCompleted
                  ? 'bg-success/10 border-success/30 text-success'
                  : 'bg-surface-elevated border-border-subtle text-text-muted'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
              <span className="truncate">
                {idx + 1}. {sec.label}
              </span>
              <span className="font-mono tabular-nums shrink-0">
                {answeredInSec}/{sec.targetCount}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ExamSectionStepper;
