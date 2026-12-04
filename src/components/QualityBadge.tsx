import React from 'react';
import { getPillGrade, getTierShortLabel, PILL_GRADES, type PillGradeId } from '../data/paths';

interface QualityBadgeProps {
  tier?: number;
  gradeId?: PillGradeId;
  isRuined?: boolean;
  showLevel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/** 专属品级国风图形 SVG ICON */
const GradeGlyph: React.FC<{ id: PillGradeId; className: string }> = ({ id, className }) => {
  if (id === 'ruined') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
        <path d="M8.5 8.5 L15.5 15.5 M15.5 8.5 L8.5 15.5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'mortal') {
    // 凡品：翠绿灵叶
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
        <path d="M7.5 15.5 C8 9.5 13 7 17 7.5 C16.5 12.5 13.5 16.5 7.5 15.5 Z" fill="#dcfce7" stroke="#14532d" strokeWidth="1.2" />
        <path d="M8 15.5 L14 10" stroke="#15803d" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'mystic') {
    // 玄品：天蓝菱晶
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#0ea5e9" stroke="#0c4a6e" strokeWidth="2" />
        <polygon points="12,5.5 17,12 12,18.5 7,12" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1.3" />
      </svg>
    );
  }
  if (id === 'spirit') {
    // 灵品：紫晶四角仙星
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#9333ea" stroke="#3b0764" strokeWidth="2" />
        <path d="M12 5 L14 10 L19 12 L14 14 L12 19 L10 14 L5 12 L10 10 Z" fill="#f3e8ff" stroke="#3b0764" strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === 'immortal') {
    // 仙品：炽金莲花仙印
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <circle cx="12" cy="12" r="9.5" fill="#f97316" stroke="#7c2d12" strokeWidth="2" />
        <path d="M12 5.5 C14.2 8.5 14.5 11.5 12 15 C9.5 11.5 9.8 8.5 12 5.5 Z" fill="#fef08a" stroke="#7c2d12" strokeWidth="1.1" />
        <path d="M6.5 13 C8.8 12.2 10.6 13.5 11.8 16 C9 16.4 7.2 15.2 6.5 13 Z" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1" />
        <path d="M17.5 13 C15.2 12.2 13.4 13.5 12.2 16 C15 16.4 16.8 15.2 17.5 13 Z" fill="#fed7aa" stroke="#7c2d12" strokeWidth="1" />
      </svg>
    );
  }
  // 神品：赤金至尊仙冠星徽
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <circle cx="12" cy="12" r="9.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
      <path d="M5.5 15.5 L7.5 8.5 L12 11.5 L16.5 8.5 L18.5 15.5 Z" fill="#fde047" stroke="#78350f" strokeWidth="1.3" strokeLinejoin="round" />
      <circle cx="12" cy="6.8" r="1.5" fill="#fffbeb" />
    </svg>
  );
};

/** 明确品级 ICON 图形 + 大品级 + 明确级数（如 👑 神品 12级） */
export const QualityBadge: React.FC<QualityBadgeProps> = ({
  tier = 1,
  gradeId,
  isRuined = false,
  showLevel = true,
  size = 'md',
}) => {
  const grade = gradeId ? PILL_GRADES[gradeId] : getPillGrade(tier, isRuined);
  const levelText = !isRuined && showLevel ? getTierShortLabel(tier) : null;

  const styles = {
    sm: {
      wrap: 'gap-1 px-1.5 py-0.5 text-[11px]',
      icon: 'h-4 w-4',
    },
    md: {
      wrap: 'gap-1.5 px-2.5 py-0.5 text-[13px]',
      icon: 'h-5 w-5',
    },
    lg: {
      wrap: 'gap-2 px-3.5 py-1 text-[18px]',
      icon: 'h-7 w-7',
    },
  }[size];

  const sc = grade.strokeColor;
  const textShadow = `-1px -1px 0 ${sc}, 1px -1px 0 ${sc}, -1px 1px 0 ${sc}, 1px 1px 0 ${sc}`;

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border-2 font-black leading-none select-none shadow-sm ${styles.wrap}`}
      style={{
        background: grade.orbGradient,
        borderColor: '#fff6d6',
        boxShadow: `0 0 12px ${grade.glowColor}`,
        color: grade.textColor,
        textShadow,
      }}
    >
      <GradeGlyph id={grade.id} className={`shrink-0 ${styles.icon}`} />
      <span>{grade.name}</span>
      {levelText && (
        <span className="rounded-full bg-black/28 px-1.5 py-[1px] text-[0.82em] text-[#fff8dc]">
          {levelText}
        </span>
      )}
    </span>
  );
};
