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
    icon: <ShieldAlert size={15} aria-hidden="true" />,
    desc: 'Direct & rigoureux',
  },
  {
    id: 'zen',
    label: 'Zen',
    icon: <Feather size={15} aria-hidden="true" />,
    desc: 'Calme & rassurant',
  },
  {
    id: 'technical',
    label: 'Technique',
    icon: <Wrench size={15} aria-hidden="true" />,
    desc: 'Physique & éco',
  },
];

const PersonalitySelector: React.FC<PersonalitySelectorProps> = ({ current, onSelect }) => {
  return (
    <div
      role="radiogroup"
      aria-label="Style pédagogique du moniteur"
      className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full"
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
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-left transition-colors min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isSelected
                ? 'bg-accent/8 border-accent text-text-primary shadow-xs'
                : 'bg-surface border-border-subtle text-text-secondary hover:bg-surface-elevated hover:border-border-strong'
            }`}
          >
            <div
              className={`p-1.5 rounded-md shrink-0 ${
                isSelected ? 'bg-accent text-white' : 'bg-surface-elevated text-text-muted'
              }`}
            >
              {opt.icon}
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-xs text-text-primary truncate">{opt.label}</div>
              <div className="text-[11px] text-text-muted truncate">{opt.desc}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default PersonalitySelector;
