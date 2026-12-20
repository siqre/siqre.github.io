import { useId } from 'react';

interface BrandMarkProps {
  animated?: boolean;
  className?: string;
}

const S_PATH = 'M78 38 C78 26 62 22 52 26 C40 31 40 45 52 50 L68 56 C80 61 80 76 68 82 C56 88 42 84 40 74';

export function BrandMark({ animated = false, className }: BrandMarkProps): JSX.Element {
  const uid = useId().replace(/:/g, '');
  const g = `bm${uid}`;
  const disc = `bd${uid}`;
  const spark = `bs${uid}`;
  const glow = `bg${uid}`;

  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Логотип siqre">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="40%" stopColor="#4F46E5" />
          <stop offset="75%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#E879F9" />
        </linearGradient>
        <radialGradient id={disc} cx="32%" cy="26%" r="80%">
          <stop offset="0%" stopColor="#1b1b3a" />
          <stop offset="55%" stopColor="#0d0d20" />
          <stop offset="100%" stopColor="#070714" />
        </radialGradient>
        <radialGradient id={spark} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#E879F9" />
          <stop offset="100%" stopColor="#E879F9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#4F46E5" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="58" fill={`url(#${glow})`} className={animated ? 'bm-breathe' : undefined} />
      {animated && (
        <g className="bm-ring">
          <circle cx="60" cy="60" r="55" fill="none" stroke={`url(#${g})`} strokeWidth="1" strokeDasharray="2 8" strokeLinecap="round" opacity="0.6" />
        </g>
      )}

      <circle cx="60" cy="60" r="47" fill={`url(#${disc})`} stroke={`url(#${g})`} strokeWidth="1.6" />
      <path d={S_PATH} fill="none" stroke={`url(#${g})`} strokeWidth="12" strokeLinecap="round" opacity="0.35" filter="blur(4px)" />
      <path d={S_PATH} fill="none" stroke={`url(#${g})`} strokeWidth="9" strokeLinecap="round" className={animated ? 'bm-draw' : undefined} />
      <path d={S_PATH} fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
      {animated && (
        <path d={S_PATH} fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeDasharray="16 220" className="bm-run" opacity="0.9" />
      )}

      <g className={animated ? 'bm-spark' : undefined}>
        <path d="M60 44 L63.5 54 L60 64 L56.5 54 Z" fill={`url(#${spark})`} />
        <path d="M50 54 L60 50.5 L70 54 L60 57.5 Z" fill={`url(#${spark})`} opacity="0.8" />
      </g>
      <circle cx="60" cy="54" r="2" fill="#FFFFFF" />
    </svg>
  );
}