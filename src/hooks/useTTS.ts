import { useState, useCallback, useEffect, useRef } from 'react';
import { Personality } from '../types';

export const useTTS = (isMuted = false) => {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synthRef = useRef<SpeechSynthesis | null>(
    typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
  );

  useEffect(() => {
    const synth = synthRef.current;
    if (!synth) return;

    const updateVoices = () => {
      setVoices(synth.getVoices());
    };

    updateVoices();
    synth.addEventListener?.('voiceschanged', updateVoices);

    return () => {
      synth.removeEventListener?.('voiceschanged', updateVoices);
      synth.cancel();
    };
  }, []);

  useEffect(() => {
    if (isMuted && synthRef.current) {
      synthRef.current.cancel();
      setSpeaking(false);
    }
  }, [isMuted]);

  const cancel = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setSpeaking(false);
    }
  }, []);

  const speak = useCallback(
    (text: string, personality: Personality = 'strict') => {
      const synth = synthRef.current;
      if (!synth || isMuted || !text.trim()) return;

      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';

      const selectedVoice =
        voices.find((v) => v.lang.startsWith('fr') && v.name.includes('Google')) ??
        voices.find((v) => v.lang.startsWith('fr'));

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      switch (personality) {
        case 'strict':
          utterance.rate = 1.08;
          utterance.pitch = 1.0;
          break;
        case 'zen':
          utterance.rate = 0.92;
          utterance.pitch = 0.94;
          break;
        case 'technical':
          utterance.rate = 1.0;
          utterance.pitch = 1.05;
          break;
      }

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      synth.speak(utterance);
    },
    [voices, isMuted]
  );

  return { speak, cancel, speaking, voices };
};
