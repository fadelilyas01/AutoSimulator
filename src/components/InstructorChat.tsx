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
      className="absolute top-16 right-4 w-72 sm:w-80 max-h-80 flex flex-col gap-2 z-20 pointer-events-none"
    >
      <div className="bg-cockpit-surface/95 backdrop-blur-sm px-3 py-2 rounded-xl border border-cockpit-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cockpit-elevated rounded-lg border border-cockpit-border text-blue-400">
            <User size={14} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-cockpit-text font-semibold text-xs uppercase tracking-wider">
              Moniteur IA
            </h3>
            <p className="text-[10px] text-cockpit-muted">Retour temps réel</p>
          </div>
        </div>
        {isLoading && <span className="text-[11px] font-mono text-blue-400">Analyse...</span>}
      </div>

      <div
        ref={scrollRef}
        className="flex flex-col gap-1.5 overflow-y-auto max-h-[220px] pointer-events-auto pr-1"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2.5 rounded-lg text-xs leading-relaxed border-l-2 bg-cockpit-surface/95 border border-cockpit-border text-cockpit-text ${
              msg.type === 'error'
                ? 'border-l-danger'
                : msg.type === 'success'
                  ? 'border-l-success'
                  : msg.type === 'warning'
                    ? 'border-l-warning'
                    : 'border-l-blue-500'
            }`}
          >
            {msg.text}
          </div>
        ))}

        {messages.length === 0 && (
          <div className="p-2.5 bg-cockpit-surface/90 rounded-lg text-xs text-cockpit-muted border border-cockpit-border">
            Passez en rapport D (touche 4 ou clic sur D) puis accélérez avec la flèche haut.
          </div>
        )}
      </div>
    </aside>
  );
};

export default InstructorChat;
