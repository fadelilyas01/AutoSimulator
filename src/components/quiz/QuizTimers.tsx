import React, { useState, useEffect } from 'react';
import { Clock, Timer } from 'lucide-react';

interface ExamTimerProps {
  totalSeconds: number;
  onTimeUp: () => void;
}

export const ExamTimer: React.FC<ExamTimerProps> = ({ totalSeconds, onTimeUp }) => {
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeUp();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, onTimeUp]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const isLow = secondsLeft < 300;

  return (
    <div
      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-mono tabular-nums ${
        isLow
          ? 'bg-danger/15 border-danger/40 text-danger'
          : 'bg-surface-elevated border-border-subtle text-text-secondary'
      }`}
      aria-label={`Temps restant : ${minutes} minutes et ${seconds} secondes`}
    >
      <Clock size={15} aria-hidden="true" />
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
};

interface QuestionTimerProps {
  seconds: number;
  questionKey: string | number;
  onTimeUp: () => void;
  isPaused: boolean;
}

export const QuestionTimer: React.FC<QuestionTimerProps> = ({
  seconds,
  questionKey,
  onTimeUp,
  isPaused,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(seconds);

  useEffect(() => {
    setSecondsLeft(seconds);
  }, [seconds, questionKey]);

  useEffect(() => {
    if (isPaused) return;
    if (secondsLeft <= 0) {
      onTimeUp();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, onTimeUp, isPaused]);

  const percentage = Math.max(0, (secondsLeft / seconds) * 100);
  const isLow = secondsLeft <= 4;

  return (
    <div className="w-full" role="timer" aria-live="off">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-text-muted uppercase tracking-wider font-medium">
          Temps de décision
        </span>
        <span
          className={`text-sm font-mono tabular-nums flex items-center gap-1 font-semibold ${
            isLow ? 'text-danger' : 'text-text-secondary'
          }`}
        >
          <Timer size={14} aria-hidden="true" />
          {secondsLeft}s
        </span>
      </div>
      <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
        <div
          className={`h-full transition-transform duration-1000 ease-linear origin-left ${
            isLow ? 'bg-danger' : 'bg-accent'
          }`}
          style={{ transform: `scaleX(${percentage / 100})` }}
        />
      </div>
    </div>
  );
};
