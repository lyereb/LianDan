import React, { useEffect } from 'react';
import { FIRES } from '../data/fires';
import {
  getPillGrade,
  getPillName,
  getTierShortLabel,
  getVisualStage,
  PILL_PATHS,
} from '../data/paths';
import type { FurnaceState } from '../types';
import { FireArtIcon } from './FireIcons';
import { QualityBadge } from './QualityBadge';
import { SpiritStoneIcon } from './XianxiaDecor';

export function getPillImageUrl(pathId: string, tier: number): string {
  const stage = getVisualStage(tier);
  return `./assets/pill_${pathId}_${stage}.png`;
}

interface SettleModalProps {
  state: FurnaceState;
  score: number;
  onPkFinish?: (score: number) => void;
  onBack: () => void;
  onOpenRecords: () => void;
}

export const SettleModal: React.FC<SettleModalProps> = ({
  state,
  score,
  onPkFinish,
  onBack,
  onOpenRecords,
}) => {
  const isRuined = state.phase === 'settled_ruined';
  const pillName = getPillName(state.pathId, state.tier);
  const path = PILL_PATHS[state.pathId];
  const fire = FIRES[state.fireId];
  const grade = getPillGrade(state.tier, isRuined);

  useEffect(() => {
    if (!onPkFinish) return;

    let timer: number | undefined;
    const frame = window.requestAnimationFrame(() => {
      timer = window.setTimeout(() => onPkFinish(score), 5000);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [onPkFinish, score]);

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0f1318]/84 px-6 text-center backdrop-blur-[3px]">
      <div className="animate-pop-in relative flex w-full max-w-[340px] flex-col items-center">
        <h2
          className={`w-full text-center text-[36px] font-black leading-none tracking-[0.12em] pl-[0.12em] ${
            isRuined ? 'text-[#d1d5db]' : 'text-[#ffe047]'
          }`}
          style={{
            textShadow: isRuined
              ? '-2px -2px 0 #1f2937, 2px -2px 0 #1f2937, -2px 2px 0 #1f2937, 2px 2px 0 #1f2937, 0 4px 12px rgba(0,0,0,0.8)'
              : '-2px -2px 0 #7c2d12, 2px -2px 0 #7c2d12, -2px 2px 0 #7c2d12, 2px 2px 0 #7c2d12, 0 0 26px rgba(255,204,48,0.85)',
          }}
        >
          {isRuined ? '炼丹失败' : '炼丹成功'}
        </h2>
        <p className="mt-1.5 text-[13px] font-bold text-[#e5e7eb]/90">
          {isRuined ? '丹火失控，化作灰烬……' : state.settleReason ?? '丹成圆满'}
        </p>

        {/* 明确品级 ICON 图形 + 级数徽标（如 👑 神品 12级） */}
        <div className="mt-4">
          <QualityBadge tier={state.tier} isRuined={isRuined} size="lg" />
        </div>

        {/* 中央发光成品丹药框（右下角为明确级数如「12级」，不再出现 33/10） */}
        <div className="relative my-3.5 flex h-36 w-36 items-center justify-center">
          <div
            className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-80"
            style={{
              background: `radial-gradient(circle, ${grade.glowColor}, transparent 72%)`,
            }}
          />
          <div
            className="relative flex h-32 w-32 items-center justify-center rounded-3xl border-[3px] bg-[#1e242c]/75 p-2.5 shadow-xl"
            style={{ borderColor: isRuined ? '#6b7280' : '#fcd34d' }}
          >
            <img
              src={getPillImageUrl(state.pathId, state.tier)}
              alt={pillName}
              className={`h-full w-full object-contain ${
                isRuined ? 'grayscale brightness-50 opacity-55 rotate-12' : 'animate-float-slow'
              }`}
            />
            {!isRuined && (
              <span className="q-text-stroke absolute bottom-1 right-2 text-[14px] font-black text-[#fef08a]">
                {getTierShortLabel(state.tier)}
              </span>
            )}
          </div>
        </div>

        <div className="q-text-stroke text-[23px] font-black text-white">
          {isRuined ? `${pillName}（毁）` : pillName}
        </div>
        <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-0.5 text-[12px] font-bold text-[#e2e8f0]">
          <span>{path.name}</span>
          <span className="opacity-50">·</span>
          <FireArtIcon id={state.fireId} className="h-4 w-4 shrink-0" />
          <span>{fire.name}</span>
        </div>

        {(!isRuined || onPkFinish) && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#fbbf24] bg-black/45 px-4 py-1 text-[20px] font-black text-[#fde047]">
            <SpiritStoneIcon className="h-5 w-5" />
            <span>{score.toLocaleString()}</span>
            <span className="text-[14px] text-[#fef08a]">灵石</span>
          </div>
        )}

        {onPkFinish ? (
          <p className="mt-6 text-sm font-bold text-[#e5e7eb]">成绩将在 5 秒后自动提交</p>
        ) : (
          <div className="mt-6 flex w-full items-center gap-3">
            <button
              onClick={onOpenRecords}
              className="q-btn-mint rounded-2xl px-5 py-3 text-[16px] font-black"
            >
              丹录
            </button>
            <button
              onClick={onBack}
              className="q-btn-yellow flex-1 rounded-2xl py-3 text-[19px] font-black tracking-[0.2em]"
            >
              返回
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface InspectTooltipProps {
  title: string;
  subtitle?: string;
  desc: string;
  onClose: () => void;
}

export const InspectTooltip: React.FC<InspectTooltipProps> = ({
  title,
  subtitle,
  desc,
  onClose,
}) => (
  <div
    onClick={onClose}
    className="absolute inset-0 z-40 flex items-center justify-center bg-black/52 px-5 backdrop-blur-[1px]"
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="q-clean-panel animate-pop-in relative w-full max-w-[324px] overflow-hidden rounded-2xl"
    >
      <div className="flex items-center justify-between border-b-2 border-[#2d5c54] bg-[#57b89c] px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="q-text-stroke text-[18px] font-black text-white">{title}</span>
          {subtitle && (
            <span className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-extrabold text-[#1f5c52]">
              {subtitle}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#3b2010] bg-[#ef4444] text-sm font-black text-white"
        >
          ×
        </button>
      </div>
      <div className="p-4">
        <p className="text-[14px] leading-relaxed font-semibold text-[#374151]">{desc}</p>
        <button
          onClick={onClose}
          className="q-btn-yellow mt-4 w-full rounded-xl py-2 text-[16px] font-black"
        >
          知道了
        </button>
      </div>
    </div>
  </div>
);
