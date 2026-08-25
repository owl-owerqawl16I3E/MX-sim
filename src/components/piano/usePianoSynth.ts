import { useEffect, useRef } from 'react';

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

interface ActiveVoice {
  stop: () => void;
}

export function usePianoSynth() {
  const activeVoices = useRef<Map<number, ActiveVoice>>(new Map());

  useEffect(() => {
    return () => {
      activeVoices.current.forEach((v) => v.stop());
      activeVoices.current.clear();
    };
  }, []);

  const playNote = (freq: number, id: number) => {
    const ctx = getCtx();
    if (ctx.state === 'suspended') ctx.resume();

    const existing = activeVoices.current.get(id);
    if (existing) {
      existing.stop();
      activeVoices.current.delete(id);
    }

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.5, now + 0.008);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
    masterGain.connect(ctx.destination);

    // Fundamental - triangle for warm body
    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;
    const g1 = ctx.createGain();
    g1.gain.value = 0.5;
    osc1.connect(g1).connect(masterGain);
    osc1.start(now);

    // Second harmonic - sine for richness
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.15;
    osc2.connect(g2).connect(masterGain);
    osc2.start(now);

    // Third harmonic - slight detune sine
    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = freq * 3;
    const g3 = ctx.createGain();
    g3.gain.value = 0.06;
    osc3.connect(g3).connect(masterGain);
    osc3.start(now);

    // Sub for body
    const osc4 = ctx.createOscillator();
    osc4.type = 'sine';
    osc4.frequency.value = freq * 0.5;
    const g4 = ctx.createGain();
    g4.gain.value = 0.1;
    osc4.connect(g4).connect(masterGain);
    osc4.start(now);

    const stop = () => {
      const t = ctx.currentTime;
      try {
        masterGain.gain.cancelScheduledValues(t);
        masterGain.gain.setValueAtTime(masterGain.gain.value, t);
        masterGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc1.stop(t + 0.35);
        osc2.stop(t + 0.35);
        osc3.stop(t + 0.35);
        osc4.stop(t + 0.35);
      } catch {
        // already stopped
      }
    };

    activeVoices.current.set(id, { stop });
    osc1.onended = () => {
      activeVoices.current.delete(id);
    };
  };

  const stopNote = (id: number) => {
    const v = activeVoices.current.get(id);
    if (v) {
      v.stop();
      activeVoices.current.delete(id);
    }
  };

  return { playNote, stopNote };
}
