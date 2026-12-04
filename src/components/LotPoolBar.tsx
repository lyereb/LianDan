import React from 'react';
import type { Probabilities } from '../types';
import { StatIcon } from './FireIcons';

interface LotPoolBarProps {
  round: number;
  probs: Probabilities;
  stars: number;
  starsNeeded: number;
  guardCharges: number;
  guardTotalPerTrigger: number;
  shieldCharges: number;
  roundLuckBuff: number;
}

/** 极简图形化 3 格概率板（暴涨 / 升阶 / 炸炉）+ 集星仙气护体条 */
export const LotPoolBar: React.FC<LotPoolBarProps> = ({
  round,
  probs,
  stars,
  starsNeeded,
  guardCharges,
  guardTotalPerTrigger,
  shieldCharges,
  roundLuckBuff,
}) => {
  const surgePct = Math.round(probs.surge * 100);
  const explodePct = Math.round(probs.explode * 100);
  const upgradePct = Math.max(0, 100 - surgePct - explodePct);
  const inGuard = guardCharges > 0;

  return (
    <div className="q-clean-panel mx-3 rounded-2xl px-3 py-2">
      {/* 顶行：极简图标化状态徽标 */}
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[12px]">
        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-[#1d4a3f] bg-[#36b38b] px-2 py-0.5 font-black leading-none text-white">
            第 {round} 火
          </span>
          {roundLuckBuff > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#dcfce7] px-2 py-0.5 font-black leading-none text-[#15803d]">
              <StatIcon type="upgrade" className="h-3.5 w-3.5" />
              <span>+{Math.round(roundLuckBuff * 100)}%</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {shieldCharges > 0 && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#ede9fe] px-2 py-0.5 font-black leading-none text-[#6d28d9]">
              <StatIcon type="shield" className="h-3.5 w-3.5" />
              <span>×{shieldCharges}</span>
            </span>
          )}
          {inGuard && (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#ccfbf1] px-2 py-0.5 font-black leading-none text-[#0f766e]">
              <StatIcon type="guard" className="h-3.5 w-3.5" />
              <span>免炸</span>
            </span>
          )}
        </div>
      </div>

      {/* 核心 3 格游戏化图标概率（暴涨 +2 / 升阶 +1 / 炸炉） */}
      <div className="grid grid-cols-3 divide-x divide-[#e5e2d8] rounded-xl border border-[#e5e2d8] bg-white py-1.5">
        <div className="flex flex-col items-center justify-center px-1">
          <span className="inline-flex items-center gap-1 text-[12px] font-black text-[#b45309]">
            <StatIcon type="surge" className="h-3.5 w-3.5 shrink-0" />
            <span>暴涨 +2</span>
          </span>
          <span className="mt-0.5 text-[20px] font-black leading-none text-[#d97706]">
            {surgePct}%
          </span>
        </div>

        <div className="flex flex-col items-center justify-center px-1">
          <span className="inline-flex items-center gap-1 text-[12px] font-black text-[#15803d]">
            <StatIcon type="upgrade" className="h-3.5 w-3.5 shrink-0" />
            <span>升阶 +1</span>
          </span>
          <span className="mt-0.5 text-[20px] font-black leading-none text-[#16a34a]">
            {upgradePct}%
          </span>
        </div>

        <div className="relative flex flex-col items-center justify-center px-1">
          <span
            className={`inline-flex items-center gap-1 text-[12px] font-black ${
              inGuard ? 'text-[#0d9488]' : 'text-[#b91c1c]'
            }`}
          >
            <StatIcon type={inGuard ? 'guard' : 'boom'} className="h-3.5 w-3.5 shrink-0" />
            <span>{inGuard ? '护体' : '炸炉'}</span>
          </span>
          <span
            className={`mt-0.5 text-[20px] font-black leading-none ${
              inGuard ? 'text-[#0f766e]' : 'text-[#dc2626]'
            }`}
          >
            {inGuard ? '0%' : `${explodePct}%`}
          </span>
          {!inGuard && shieldCharges > 0 && explodePct > 0 && (
            <span className="absolute -top-2 right-1 rounded bg-[#7c3aed] px-1 text-[9px] font-black leading-tight text-white">
              有罩
            </span>
          )}
        </div>
      </div>

      {/* 底部：极简星星护体条 */}
      <div className="mt-2">
        {inGuard ? (
          <div className="flex items-center justify-between rounded-full border-2 border-[#0d4f4c] bg-gradient-to-r from-[#14b8a6] via-[#2dd4bf] to-[#14b8a6] px-3 py-1 text-[12px] font-black text-white shadow-sm">
            <span className="q-text-stroke inline-flex items-center gap-1">
              <StatIcon type="guard" className="h-4 w-4" />
              <span>仙气护体</span>
            </span>
            <span className="rounded-full bg-[#0f4c46]/70 px-2 py-0.5 text-[11px] text-[#fef08a]">
              剩 {guardCharges} 火
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-full bg-[#f3efe3] px-3 py-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-black text-[#4b5563]">幸运星</span>
              <div className="flex items-center gap-1">
                {Array.from({ length: starsNeeded }).map((_, idx) => {
                  const lit = idx < stars;
                  return (
                    <span
                      key={idx}
                      className={`text-[16px] leading-none transition-transform duration-300 ${
                        lit
                          ? 'scale-115 text-[#f59e0b] drop-shadow-[0_0_6px_rgba(245,158,11,0.75)]'
                          : 'text-[#d1d5db]'
                      }`}
                    >
                      ★
                    </span>
                  );
                })}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#0f766e]">
              <StatIcon type="guard" className="h-3.5 w-3.5" />
              <span>保 {guardTotalPerTrigger} 火</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
