import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [slideUp, setSlideUp] = useState(false);

  useEffect(() => {
    const updateDimensions = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSlideUp(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  const { width, height } = dimensions;
  const angle = width && height ? (Math.atan2(height, width) * 180) / Math.PI : 0;
  const length = Math.sqrt(width ** 2 + height ** 2);
  const radius = 66;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-transform duration-[900ms] ease-in-out ${slideUp ? '-translate-y-full' : 'translate-y-0'
        }`}
      style={{ backgroundColor: '#672FAB' }}
      onTransitionEnd={() => {
        if (slideUp) onComplete();
      }}
    >
      {width > 0 && (
        <>
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: `${length}px`,
              height: '184px',
              background:
                'linear-gradient(90deg, transparent 0%, #4C7EE8 22%, #4C7EE8 78%, transparent 100%)',
              ['--line-angle' as string]: `${angle}deg`,
              animation: 'loadingBlueDrift 8s ease-in-out infinite',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2"
            style={{
              width: `${length}px`,
              height: '184px',
              background:
                'linear-gradient(90deg, transparent 0%, #FFA205 22%, #FFA205 78%, transparent 100%)',
              ['--line-angle' as string]: `${-angle}deg`,
              animation: 'loadingOrangeDrift 10s ease-in-out -2s infinite',
            }}
          />
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              width: '520px',
              height: '520px',
              background:
                'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(76,126,232,0.5) 28%, rgba(255,162,5,0.5) 56%, rgba(103,47,171,0) 100%)',
              filter: 'blur(10px)',
            }}
          />
        </>
      )}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-[150px] h-[150px]">
        <svg
          className="absolute inset-0 animate-spin"
          style={{ animationDuration: '1.6s' }}
          width="150"
          height="150"
          viewBox="0 0 150 150"
        >
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${circumference / 3} ${(circumference * 2) / 3}`}
          />
        </svg>
        <span className="relative text-white text-lg font-semibold tracking-[0.25em] uppercase">
          Loading
        </span>
      </div>
      <style>{`
        @keyframes loadingBlueDrift {
          0%, 100% { transform: translate(calc(-50% - 15vw), -50%) rotate(var(--line-angle)); }
          50% { transform: translate(calc(-50% + 15vw), -50%) rotate(var(--line-angle)); }
        }
        @keyframes loadingOrangeDrift {
          0%, 100% { transform: translate(calc(-50% + 15vw), -50%) rotate(var(--line-angle)); }
          50% { transform: translate(calc(-50% - 15vw), -50%) rotate(var(--line-angle)); }
        }
      `}</style>
    </div>
  );
}
