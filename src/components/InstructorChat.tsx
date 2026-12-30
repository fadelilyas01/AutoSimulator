import React, { useEffect, useRef } from 'react';
import { InstructorMessage } from '../types';
import { User } from 'lucide-react';

interface InstructorChatProps {
  messages: InstructorMessage[];
  isLoading: boolean;
}

const InstructorChat: React.FC<InstructorChatProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <aside
      aria-label="Retours du moniteur IA"
      aria-live="polite"
      className="absolute top-4 right-4 w-80 max-h-96 flex flex-col gap-2 z-30 pointer-events-none"
    >
      <div className="bg-surface/95 backdrop-blur-sm px-3.5 py-2.5 rounded-xl border border-border-subtle flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-surface-elevated rounded-lg border border-border-subtle text-accent">
            <User size={16} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-text-primary font-semibold text-xs uppercase tracking-wider">
              Moniteur IA
            </h3>
            <p className="text-[11px] text-text-muted">Retour temps réel</p>
          </div>
        </div>
        {isLoading && (
          <span className="text-[11px] font-mono text-accent">Analyse...</span>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex flex-col gap-2 overflow-y-auto max-h-[280px] pointer-events-auto pr-1"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-3 rounded-lg text-xs leading-relaxed border-l-2 bg-surface/95 border border-border-subtle ${
              msg.type === 'error'
                ? 'border-l-danger text-text-primary'
                : msg.type === 'success'
                  ? 'border-l-accent text-text-primary'
                  : msg.type === 'warning'
                    ? 'border-l-warning text-text-primary'
                    : 'border-l-info text-text-secondary'
            }`}
          >
            {msg.text}
          </div>
        ))}

        {messages.length === 0 && (
          <div className="p-3 bg-surface/90 rounded-lg text-xs text-text-muted border border-border-subtle">
            Passez en rapport D (touche 4 ou clic sur D) puis accélérez avec la flèche haut.
          </div>
        )}
      </div>
    </aside>
  );
};

export default InstructorChat;
