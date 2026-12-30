import React, { useRef, useCallback, useEffect } from 'react';
import { MAX_SPEED } from '../constants';
import { WeatherCondition } from '../types';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const createNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
};

export const useAudioEngine = (
  weatherConditionRef: React.MutableRefObject<WeatherCondition>,
  isMuted: boolean
) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const engineOscRef = useRef<OscillatorNode | null>(null);
  const engineGainRef = useRef<GainNode | null>(null);
  const windGainRef = useRef<GainNode | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);

  const initAudio = useCallback(() => {
    if (audioCtxRef.current) return;

    try {
      const AudioCtor =
        window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtor) return;

      const ctx = new AudioCtor();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.value = isMuted ? 0 : 1;
      masterGain.connect(ctx.destination);
      masterGainRef.current = masterGain;

      // Engine sound
      const engineOsc = ctx.createOscillator();
      const engineGain = ctx.createGain();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 80;
      engineGain.gain.value = 0.04;

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 380;

      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGain);
      engineOsc.start();

      engineOscRef.current = engineOsc;
      engineGainRef.current = engineGain;

      // Wind sound
      const windBuffer = createNoiseBuffer(ctx);
      const windSource = ctx.createBufferSource();
      const windGain = ctx.createGain();
      windSource.buffer = windBuffer;
      windSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 400;
      windGain.gain.value = 0;

      windSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(masterGain);
      windSource.start();
      windGainRef.current = windGain;

      // Rain sound
      const rainBuffer = createNoiseBuffer(ctx);
      const rainSource = ctx.createBufferSource();
      const rainGain = ctx.createGain();
      rainSource.buffer = rainBuffer;
      rainSource.loop = true;

      const rainFilter = ctx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.value = 800;
      rainGain.gain.value = 0;

      rainSource.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);
      rainSource.start();
      rainGainRef.current = rainGain;
    } catch {
      // Audio unavailable (autoplay policy or headless environment)
    }
  }, [isMuted]);

  useEffect(() => {
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(isMuted ? 0 : 1, ctx.currentTime, 0.05);
    }
  }, [isMuted]);

  const suspendAudio = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === 'running') {
      void ctx.suspend();
    }
  }, []);

  const playHorn = useCallback(() => {
    if (isMuted) return;
    const ctx = audioCtxRef.current;
    const masterGain = masterGainRef.current;
    if (!ctx || !masterGain) return;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.value = 440;
    osc2.type = 'sawtooth';
    osc2.frequency.value = 350;
    filter.type = 'lowpass';
    filter.frequency.value = 2000;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.25, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.45);
    osc2.stop(now + 0.45);
  }, [isMuted]);

  const updateAudio = useCallback(
    (currentSpeed: number) => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const speedRatio = Math.min(Math.abs(currentSpeed) / MAX_SPEED, 1);

      if (engineOscRef.current && engineGainRef.current) {
        const targetFreq = 80 + speedRatio * 210;
        engineOscRef.current.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.1);
        const targetGain = 0.04 + speedRatio * 0.045;
        engineGainRef.current.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.1);
      }

      if (windGainRef.current) {
        let baseWind = 0;
        if (weatherConditionRef.current === 'foggy') baseWind = 0.08;
        if (weatherConditionRef.current === 'rainy') baseWind = 0.04;
        const targetGain = baseWind + (speedRatio > 0.2 ? (speedRatio - 0.2) * 0.22 : 0);
        windGainRef.current.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.2);
      }

      if (rainGainRef.current) {
        const targetGain = weatherConditionRef.current === 'rainy' ? 0.16 : 0;
        rainGainRef.current.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.8);
      }
    },
    [weatherConditionRef]
  );

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      const ctx = audioCtxRef.current;
      if (ctx) {
        void ctx.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  return { initAudio, suspendAudio, playHorn, updateAudio };
};
