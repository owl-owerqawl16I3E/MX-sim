import { useEffect, useRef, useState } from 'react';
import GlowButton from '@/components/GlowButton';

interface HomePageProps {
  onEnterExperience: (experience: 'piano' | 'music') => void;
}

export default function HomePage({ onEnterExperience }: HomePageProps) {
  const [phase, setPhase] = useState<'idle' | 'animating' | 'done'>('idle');
  const [animStyle, setAnimStyle] = useState<React.CSSProperties>({});
  const buttonRefs = [useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null), useRef<HTMLButtonElement>(null)];
  const [hiddenIndices, setHiddenIndices] = useState<Set<number>>(new Set());

  const handleButtonClick = (experience: 'piano' | 'music', index: number) => {
    if (phase !== 'idle') return;
    const btn = buttonRefs[index].current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;

    const dx = cx - (rect.left + rect.width / 2);
    const dy = cy - (rect.top + rect.height / 2);

    setHiddenIndices(new Set([index === 0 ? 1 : 0]));
    setPhase('animating');

    setAnimStyle({
      transition:
        'transform 700ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease 700ms',
      transform: `translate(${dx}px, ${dy}px) scale(1)`,
      zIndex: 60,
    });

    window.setTimeout(() => {
      setAnimStyle({
        transition: 'transform 800ms cubic-bezier(0.55,0,1,0.45), opacity 300ms ease 800ms',
        transform: `translate(${dx}px, ${dy}px) scale(6)`,
        zIndex: 60,
        opacity: 0,
      });
    }, 720);

    window.setTimeout(() => {
      setPhase('done');
      onEnterExperience(experience);
    }, 1620);
  };

  useEffect(() => {
    if (phase === 'animating') {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  const buttons = [
    { label: '聽覺與顏色聯覺（鍵盤）', from: '#4C7EE8', to: '#4C7EE8', experience: 'piano' as const },
    { label: '聽覺與顏色聯覺（音樂）', from: '#FFA205', to: '#FFA205', experience: 'music' as const },
  ];

  if (phase === 'done') return null;

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center px-6 sm:px-12"
      style={{
        background:
          'linear-gradient(90deg, #E59404 0%, #E59404 30%, #E6E600 44%, #54268C 56%, #416CC8 70%, #416CC8 100%)',
        backgroundSize: '180% 100%',
        animation: 'homeGradientFlow 14s ease-in-out infinite',
      }}
    >
      <div className="flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-20 w-full max-w-5xl">
        {buttons.map((btn, i) => {
          const hidden = hiddenIndices.has(i);
          const isActiveBtn = phase === 'animating' && !hidden;
          return (
            <GlowButton
              key={i}
              ref={buttonRefs[i]}
              label={btn.label}
              from={btn.from}
              to={btn.to}
              onClick={() => handleButtonClick(btn.experience, i)}
              style={isActiveBtn ? animStyle : undefined}
              className={hidden ? 'invisible pointer-events-none' : undefined}
            />
          );
        })}
      </div>
      <style>{`
        @keyframes homeGradientFlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
}
