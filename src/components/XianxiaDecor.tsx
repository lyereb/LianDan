import React, { useEffect, useRef, useState } from 'react';

/** 古风四角回纹鎏金角饰 */
export const CornerOrnaments: React.FC<{ color?: string; size?: number }> = ({
  color = '#e7bf6d',
  size = 12,
}) => {
  const cornerSvg = (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M1 15V1H15" stroke={color} strokeWidth="2" />
      <path d="M4.5 11.5V4.5H11.5" stroke={color} strokeWidth="1.2" opacity="0.7" />
    </svg>
  );
  return (
    <>
      <span className="pointer-events-none absolute left-1 top-1">{cornerSvg}</span>
      <span className="pointer-events-none absolute right-1 top-1 rotate-90">{cornerSvg}</span>
      <span className="pointer-events-none absolute bottom-1 right-1 rotate-180">{cornerSvg}</span>
      <span className="pointer-events-none absolute bottom-1 left-1 -rotate-90">{cornerSvg}</span>
    </>
  );
};

/** 炉底旋转八卦仙阵 SVG */
export const BaguaArraySvg: React.FC<{
  color: string;
  inTrance: boolean;
}> = ({ color, inTrance }) => (
  <svg
    viewBox="0 0 220 220"
    className={`pointer-events-none h-full w-full ${
      inTrance ? 'animate-spin-fast opacity-95' : 'animate-spin-slow opacity-55'
    }`}
  >
    <defs>
      <radialGradient id="baguaGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor={inTrance ? '#56f5cc' : color} stopOpacity="0.45" />
        <stop offset="68%" stopColor={inTrance ? '#f4d06f' : color} stopOpacity="0.16" />
        <stop offset="100%" stopColor={color} stopOpacity="0" />
      </radialGradient>
    </defs>
    <circle cx="110" cy="110" r="102" fill="url(#baguaGlow)" />
    <circle
      cx="110"
      cy="110"
      r="96"
      fill="none"
      stroke={inTrance ? '#72f7d4' : '#e6be6c'}
      strokeWidth="2"
      strokeDasharray="10 5"
    />
    <circle
      cx="110"
      cy="110"
      r="80"
      fill="none"
      stroke={inTrance ? '#f7dc84' : color}
      strokeWidth="1.5"
    />
    <polygon
      points="110,16 176,44 204,110 176,176 110,204 44,176 16,110 44,44"
      fill="none"
      stroke={inTrance ? '#f7dc84' : '#d8ae5e'}
      strokeWidth="1.5"
      opacity="0.85"
    />
    {/* 八方位卦纹短杠 */}
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
      <g key={deg} transform={`rotate(${deg} 110 110)`}>
        <line x1="98" y1="26" x2="122" y2="26" stroke={inTrance ? '#fff3b8' : '#f3d189'} strokeWidth="2.2" />
        <line x1="100" y1="32" x2="108" y2="32" stroke={inTrance ? '#72f7d4' : '#f3d189'} strokeWidth="2" />
        <line x1="112" y1="32" x2="120" y2="32" stroke={inTrance ? '#72f7d4' : '#f3d189'} strokeWidth="2" />
      </g>
    ))}
  </svg>
);

/** 仙家灵石小图标 */
export const SpiritStoneIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <polygon
      points="12,2 20,9 16,22 8,22 4,9"
      fill="url(#stoneFill)"
      stroke="#ffe8a8"
      strokeWidth="1.4"
    />
    <polygon points="12,2 16,9 12,18 8,9" fill="rgba(255,255,255,0.28)" />
    <defs>
      <linearGradient id="stoneFill" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#8ef7dc" />
        <stop offset="0.55" stopColor="#2ab79a" />
        <stop offset="1" stopColor="#146c60" />
      </linearGradient>
    </defs>
  </svg>
);

/** 丝滑滚动增长数字（提升升阶估价飙升爽感） */
export const RollingNumber: React.FC<{ value: number; className?: string }> = ({
  value,
  className = '',
}) => {
  const [display, setDisplay] = useState(value);
  const [pulse, setPulse] = useState(false);
  const prevRef = useRef(value);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = value;
    if (startVal === value) {
      setDisplay(value);
      return;
    }

    if (value > startVal) {
      setPulse(true);
      const t = window.setTimeout(() => setPulse(false), 380);
      const duration = 360;
      const startTime = performance.now();
      let raf = 0;

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(startVal + (value - startVal) * eased));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(t);
      };
    }

    setDisplay(value);
  }, [value]);

  return (
    <span
      className={`inline-block transition-transform duration-200 ${
        pulse ? 'scale-115 text-[#ffe68a] drop-shadow-[0_0_8px_rgba(255,215,90,0.8)]' : ''
      } ${className}`}
    >
      {display.toLocaleString()}
    </span>
  );
};
