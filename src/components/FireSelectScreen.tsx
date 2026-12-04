import React from 'react';
import { FIRE_LIST, FIRES } from '../data/fires';
import type { FireId } from '../types';
import { FireArtIcon, StatIcon } from './FireIcons';

interface FireSelectScreenProps {
  selected: FireId;
  onSelect: (fireId: FireId) => void;
  onBack?: () => void;
  onConfirm: (fireId: FireId) => void;
  timeLeft?: number;
}

/** 每个异火专属卡片装饰纹理（花瓣 / 冰晶 / 莲叶 / 电环 / 星辰） */
const FireCardPattern: React.FC<{ id: FireId }> = ({ id }) => {
  if (id === 'fire_jinglian') {
    return (
      <svg className="pointer-events-none absolute right-2 top-1 h-16 w-20 opacity-20" viewBox="0 0 80 64" fill="none">
        <path d="M52 10 C64 16 68 30 56 42 C46 32 44 18 52 10 Z" fill="#ec4899" />
        <path d="M28 24 C36 22 44 28 42 38 C32 40 24 34 28 24 Z" fill="#f472b6" />
        <circle cx="68" cy="14" r="3" fill="#ec4899" />
      </svg>
    );
  }
  if (id === 'fire_guling') {
    return (
      <svg className="pointer-events-none absolute right-2 top-1 h-16 w-20 opacity-20" viewBox="0 0 80 64" fill="none">
        <polygon points="56,6 68,26 56,46 44,26" stroke="#0284c7" strokeWidth="2.5" fill="#bae6fd" />
        <polygon points="34,26 42,40 34,54 26,40" stroke="#0284c7" strokeWidth="2" fill="#e0f2fe" />
      </svg>
    );
  }
  if (id === 'fire_qinglian') {
    return (
      <svg className="pointer-events-none absolute right-2 top-1 h-16 w-20 opacity-20" viewBox="0 0 80 64" fill="none">
        <path d="M22 46 Q46 18 72 22 Q64 48 22 46 Z" fill="#22c55e" />
        <path d="M24 44 L66 25" stroke="#14532d" strokeWidth="2" />
      </svg>
    );
  }
  if (id === 'fire_yunluo') {
    return (
      <svg className="pointer-events-none absolute right-2 top-1 h-16 w-20 opacity-20" viewBox="0 0 80 64" fill="none">
        <ellipse cx="52" cy="32" rx="22" ry="9" transform="rotate(-20 52 32)" stroke="#9333ea" strokeWidth="2.5" strokeDasharray="5 3" />
        <circle cx="52" cy="32" r="8" fill="#a855f7" />
      </svg>
    );
  }
  return (
    <svg className="pointer-events-none absolute right-2 top-1 h-16 w-20 opacity-22" viewBox="0 0 80 64" fill="none">
      <circle cx="54" cy="32" r="20" stroke="#4f46e5" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M54 16 L57 28 L69 32 L57 36 L54 48 L51 36 L39 32 L51 28 Z" fill="#6366f1" />
      <circle cx="28" cy="18" r="2.5" fill="#4f46e5" />
    </svg>
  );
};

export const FireSelectScreen: React.FC<FireSelectScreenProps> = ({
  selected,
  onSelect,
  onBack,
  onConfirm,
  timeLeft,
}) => {
  const currentFire = FIRES[selected];

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden px-3">
      {/* 顶部返回 + 极简标题 */}
      <div className="safe-top relative z-20 flex items-center justify-between pb-2">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-[2px] active:scale-92"
            aria-label="返回首页"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        ) : <span className="w-9" />}

        <h2 className="q-text-stroke text-[23px] font-black leading-none tracking-[0.14em] text-[#fff6d6]">
          择取异火
        </h2>

        <span className="w-9 text-right text-sm font-bold tabular-nums text-[#fff6d6]">
          {timeLeft !== undefined && `${timeLeft} 秒`}
        </span>
      </div>

      {/* 5 种专属风格异火卡片（独特造型 SVG + 独立主题纹理 + 图标化属性胶囊） */}
      <div className="custom-scroll relative z-20 flex-1 space-y-2.5 overflow-y-auto py-1">
        {FIRE_LIST.map((fire) => {
          const isActive = selected === fire.id;
          return (
            <button
              key={fire.id}
              onClick={() => onSelect(fire.id)}
              className="relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border-[2.5px] p-2.5 text-left transition active:scale-[0.98]"
              style={{
                background: fire.cardBg,
                borderColor: isActive ? fire.cardBorder : 'rgba(59, 45, 34, 0.35)',
                boxShadow: isActive
                  ? `0 0 18px ${fire.glowColor}, inset 0 0 0 1.5px rgba(255,255,255,0.85)`
                  : '0 2px 6px rgba(0,0,0,0.18)',
              }}
            >
              {/* 每朵异火专属暗纹 */}
              <FireCardPattern id={fire.id} />

              {/* 每朵异火专属造型艺术图标框 */}
              <div
                className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#362212] p-1 shadow-inner"
                style={{
                  background: fire.iconBg,
                  boxShadow: isActive ? `0 0 14px ${fire.glowColor}` : undefined,
                }}
              >
                <FireArtIcon id={fire.id} className="h-12 w-12 drop-shadow" />
              </div>

              {/* 右侧：名称 + 极简标签 + 图标化属性胶囊 */}
              <div className="relative z-10 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[18px] font-black leading-none text-[#1f2937]">
                    {fire.name}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-black leading-none text-white shadow-sm"
                    style={{ backgroundColor: fire.primaryColor }}
                  >
                    {fire.tag}
                  </span>
                </div>

                {/* 游戏化属性图标胶囊（无冗长句子！） */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {fire.badges.map((badge) => (
                    <span
                      key={badge.label}
                      className="inline-flex items-center gap-1 rounded-full border bg-white/92 px-2 py-0.5 text-[12px] font-black leading-none text-[#1f2937] shadow-xs"
                      style={{ borderColor: `${fire.cardBorder}66` }}
                    >
                      <StatIcon type={badge.icon} className="h-3.5 w-3.5 shrink-0" />
                      <span>{badge.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* 选中对勾 */}
              <div
                className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition"
                style={{
                  borderColor: isActive ? fire.cardBorder : '#cbd5e1',
                  backgroundColor: isActive ? fire.primaryColor : '#ffffff',
                  color: isActive ? '#ffffff' : 'transparent',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </button>
          );
        })}
      </div>

      {/* 底部极简确认开炉按钮 */}
      <div className="safe-bottom relative z-20 pt-2 pb-2.5">
        <button
          onClick={() => onConfirm(selected)}
          className="q-btn-yellow flex w-full items-center justify-center gap-2 rounded-2xl py-3.5"
        >
          <FireArtIcon id={selected} className="h-7 w-7 shrink-0 drop-shadow-sm" />
          <span className="text-[21px] font-black leading-none tracking-[0.12em] text-[#452004]">
            以「{currentFire.name}」开炉
          </span>
        </button>
      </div>
    </div>
  );
};
