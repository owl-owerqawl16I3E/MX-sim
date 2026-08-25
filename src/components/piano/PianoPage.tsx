import { useEffect, useRef, useState } from 'react';
import { buildKeyboard, type NoteInfo } from './notes';
import { usePianoSynth } from './usePianoSynth';
import { playReturnChord } from '../returnSound';

interface PianoPageProps {
  onBack: () => void;
}

function getContrastColor(hex: string): string {
  const value = hex.replace('#', '');
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `#${[red, green, blue].map((channel) => (255 - channel).toString(16).padStart(2, '0')).join('')}`;
}

export default function PianoPage({ onBack }: PianoPageProps) {
  const [visible, setVisible] = useState(false);
  const [colorRipple, setColorRipple] = useState<{ color: string; key: number } | null>(null);
  const [activeNotes, setActiveNotes] = useState<Set<string>>(new Set());
  const [isReturning, setIsReturning] = useState(false);
  const colorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const synth = usePianoSynth();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    return () => {
      if (colorTimer.current) clearTimeout(colorTimer.current);
      if (backTimer.current) clearTimeout(backTimer.current);
    };
  }, []);

  const notes: NoteInfo[] = buildKeyboard();

  const triggerColor = (color: string) => {
    if (colorTimer.current) clearTimeout(colorTimer.current);
    setColorRipple({ color, key: Date.now() });
  };

  useEffect(() => {
    if (!colorRipple) return;
    colorTimer.current = setTimeout(() => {
      setColorRipple(null);
    }, 2000);
    return () => {
      if (colorTimer.current) clearTimeout(colorTimer.current);
    };
  }, [colorRipple]);

  const handleNoteDown = (note: NoteInfo) => {
    synth.playNote(note.freq, note.freq);
    triggerColor(note.color);
    setActiveNotes((prev) => new Set(prev).add(note.note));
  };

  const handleNoteUp = (note: NoteInfo) => {
    synth.stopNote(note.freq);
    setActiveNotes((prev) => {
      const next = new Set(prev);
      next.delete(note.note);
      return next;
    });
  };

  const handleBack = () => {
    if (isReturning) return;
    setIsReturning(true);
    playReturnChord(synth);
    backTimer.current = setTimeout(onBack, 1000);
  };

  // White key dimensions (relative to piano container)
  const whiteKeyW = 100 / 14; // 14 white keys from C3 through B4
  const contrastColor = colorRipple ? getContrastColor(colorRipple.color) : '#006FFF';

  return (
    <div className="fixed inset-0 bg-black overflow-hidden">
      <button
        type="button"
        onClick={handleBack}
        disabled={isReturning}
        className="relative absolute left-6 top-6 z-30 overflow-hidden border-2 px-6 py-2 text-lg font-semibold text-white transition-colors duration-300 hover:brightness-125 disabled:cursor-wait"
        style={{
          borderColor: contrastColor,
          backgroundColor: `${contrastColor}cc`,
          boxShadow: `0 0 18px ${contrastColor}99`,
        }}
      >
        {isReturning && <span aria-hidden className="absolute inset-0 bg-[#9edcff]" style={{ animation: 'returnSweep 1000ms linear forwards', transformOrigin: 'left' }} />}
        <span className="relative z-10">返回</span>
      </button>

      {/* Color ripple overlay */}
      {colorRipple && (
        <div
          key={colorRipple.key}
          className="pointer-events-none absolute"
          style={{
            inset: 0,
            background: `radial-gradient(circle at 72% 78%, ${colorRipple.color} 0%, ${colorRipple.color}dd 18%, ${colorRipple.color}88 45%, ${colorRipple.color}40 75%, ${colorRipple.color}20 100%)`,
          }}
        />
      )}

      <style>{`
        @keyframes returnSweep {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes pianoEnter {
          0% { opacity: 0; transform: translate(-50%, 30px) rotateX(50deg) scale(0.8); }
          100% { opacity: 1; transform: translate(-50%, 0) rotateX(12deg) scale(1); }
        }
      `}</style>

      {/* 3D Piano keyboard - extended cuboid face at bottom right */}
      <div
        className="absolute"
        style={{
          bottom: '40px',
          right: '60px',
          width: 'clamp(320px, 62vw, 1100px)',
          opacity: visible ? 1 : 0,
          transform: visible
            ? 'perspective(1100px) scale(0.95)'
            : 'perspective(1100px) scale(0.76) translateY(30px)',
          transition: 'opacity 700ms ease, transform 700ms cubic-bezier(0.22,1,0.36,1)',
          transformOrigin: 'center bottom',
        }}
      >
        {/* Piano frame with 3D depth */}
        <div
          className="relative rounded-lg overflow-visible"
          style={{
            background: 'linear-gradient(180deg, #3a3a3a 0%, #1a1a1a 100%)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 8px 20px rgba(0,0,0,0.6), inset 0 2px 4px rgba(255,255,255,0.1)',
            padding: '10px 10px 14px 10px',
            border: '1px solid rgba(255,255,255,0.08)',
            transition: 'background 300ms ease, box-shadow 300ms ease',
          }}
        >
          <div
            aria-hidden
            className="absolute left-3 right-3 -bottom-8 h-8 rounded-b-md"
            style={{
              background: '#111',
              transform: 'skewX(-28deg)',
              transformOrigin: 'top',
            }}
          />
          <div
            aria-hidden
            className="absolute -right-8 top-3 bottom-3 w-8 rounded-r-md"
            style={{
              background: '#222',
              transform: 'skewY(-28deg)',
              transformOrigin: 'left',
            }}
          />
          {/* Top bar */}
          <div
            className="rounded-t-md mb-1"
            style={{
              height: '10px',
              background: 'linear-gradient(180deg, #555 0%, #222 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          />

          {/* Keys container */}
          <div className="relative" style={{ height: '180px' }}>
            {/* White keys */}
            <div className="flex h-full">
              {notes
                .filter((n) => !n.isBlack)
                .map((note) => {
                  const isActive = activeNotes.has(note.note);
                  return (
                    <button
                      key={note.note}
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleNoteDown(note);
                      }}
                      onPointerUp={() => handleNoteUp(note)}
                      onPointerLeave={() => {
                        if (activeNotes.has(note.note)) handleNoteUp(note);
                      }}
                      className="relative flex-1 rounded-b-md transition-all duration-100 select-none touch-none"
                      style={{
                        background: 'linear-gradient(180deg, #ffffffb3 0%, #f0f0f099 60%, #e0e0e080 100%)',
                        boxShadow: isActive
                          ? 'inset 0 -3px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(0,0,0,0.15)'
                          : 'inset 0 -6px 10px rgba(0,0,0,0.12), 0 2px 4px rgba(0,0,0,0.3)',
                        transform: isActive ? 'translateY(2px)' : 'translateY(0)',
                      }}
                    >
                      <span
                        className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[7px] sm:text-[8px] text-gray-400 font-medium pointer-events-none"
                      >
                        {note.note}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Black keys */}
            {notes
              .filter((n) => n.isBlack)
              .map((note) => {
                const isActive = activeNotes.has(note.note);
                // Position: black key sits at the boundary between whiteIndex and whiteIndex+1
                const leftPct = (note.whiteIndex + 1) * whiteKeyW - whiteKeyW * 0.32;
                return (
                  <button
                    key={note.note}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleNoteDown(note);
                    }}
                    onPointerUp={() => handleNoteUp(note)}
                    onPointerLeave={() => {
                      if (activeNotes.has(note.note)) handleNoteUp(note);
                    }}
                    className="absolute top-0 rounded-b-md transition-all duration-100 select-none touch-none z-10"
                    style={{
                      left: `${leftPct}%`,
                      width: `${whiteKeyW * 0.64}%`,
                      height: '62%',
                      background: 'linear-gradient(180deg, #444a 0%, #1a1a1aa8 70%, #00000099 100%)',
                      boxShadow: isActive
                        ? 'inset 0 -2px 6px rgba(255,255,255,0.05), 0 1px 2px rgba(0,0,0,0.8)'
                        : '0 4px 8px rgba(0,0,0,0.6), inset 0 -3px 6px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.1)',
                      transform: isActive ? 'translateY(2px)' : 'translateY(0)',
                    }}
                  />
                );
              })}
          </div>
        </div>
        {/* Shadow beneath piano */}
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
          style={{
            width: '80%',
            height: '20px',
            background: 'rgba(0,0,0,0.5)',
            filter: 'blur(12px)',
          }}
        />
      </div>
    </div>
  );
}
