import { forwardRef } from 'react';

interface GlowButtonProps {
  label: string;
  from: string;
  to: string;
  onClick?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
  ({ label, from, to, onClick, style, className }, ref) => {
    const gradient = `linear-gradient(135deg, ${from}, ${to})`;

    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        style={style}
        className={`relative w-36 h-36 sm:w-44 sm:h-44 group focus:outline-none ${className ?? ''}`}
      >
        <span
          aria-hidden
          className="absolute -inset-3 rounded-2xl blur-xl opacity-100 group-hover:animate-pulse group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: gradient, mixBlendMode: 'normal' }}
        />
        <span
          aria-hidden
          className="absolute inset-0 rounded-2xl transition-transform duration-300 group-hover:scale-105"
          style={{
            background: '#e8e8e8',
            mixBlendMode: 'difference',
            padding: '2.5px',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
        <span className="relative flex h-full w-full items-center justify-center rounded-2xl text-lg sm:text-xl font-semibold tracking-wide text-white transition-transform duration-300 group-hover:scale-105">
          {label}
        </span>
      </button>
    );
  },
);

GlowButton.displayName = 'GlowButton';

export default GlowButton;
