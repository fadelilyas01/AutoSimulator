import React from 'react';
import { Personality } from '../types';
import { ShieldAlert, Feather, Wrench } from 'lucide-react';

interface PersonalitySelectorProps {
  current: Personality;
  onSelect: (p: Personality) => void;
}

const OPTIONS: Array<{
  id: Personality;
  label: string;
  icon: React.ReactNode;
  desc: string;
}> = [
  {
    id: 'strict',
    label: 'Strict',
    icon: <ShieldAlert size={18} aria-hidden="true" />,
    desc: 'Exigeant et direct.',
  },
  {
    id: 'zen',
    label: 'Zen',
    icon: <Feather size={18} aria-hidden="true" />,
    desc: 'Calme et rassurant.',
  },
  {
    id: 'technical',
    label: 'Technique',
    icon: <Wrench size={18} aria-hidden="true" />,
    desc: 'Physique & éco-conduite.',
  },
];

const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({ current, onSelect }) => {
  return (
    <div
      role="radiogroup"
      aria-label="Style pédagogique du moniteur"
      className="grid grid-cols-3 gap-3 w-full max-w-lg"
    >
      {OPTIONS.map((opt) => {
        const isSelected = current === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(opt.id)}
            className={`flex flex-col items-start p-3.5 rounded-xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isSelected
                ? 'bg-surface-elevated border-accent text-text-primary'
                : 'bg-surface border-border-subtle text-text-secondary hover:bg-surface-elevated hover:border-border-strong'
            }`}
          >
            <div
              className={`mb-2 p-2 rounded-lg border ${
                isSelected
                  ? 'bg-accent/15 border-accent/40 text-accent'
                  : 'bg-canvas-bg border-border-subtle text-text-muted'
              }`}
            >
              {opt.icon}
            </div>
            <span className="font-semibold text-sm text-text-primary">{opt.label}</span>
            <span className="text-xs text-text-muted mt-0.5 leading-snug">{opt.desc}</span>
          </button>
        );
      })}
    </div>
  );
};

export default PersonalitySelector;
