import React from 'react';
import { BASE_EXPLODE_RATES } from '../engine/alchemyEngine';
import {
  BASE_TIER_VALUES,
  getTierDetail,
  PILL_GRADES,
  type PillGradeId,
} from '../data/paths';
import { StatIcon } from './FireIcons';
import { QualityBadge } from './QualityBadge';
import { SpiritStoneIcon } from './XianxiaDecor';

interface PillGradeModalProps {
  open: boolean;
  currentTier?: number; // 若在炼丹中传入当前 tier，高亮显示当前所处品级
  onClose: () => void;
}

const ORDERED_GRADES: {
  id: Exclude<PillGradeId, 'ruined'>;
  sampleImg: string;
}[] = [
  { id: 'mortal', sampleImg: './assets/pill_origin_1.png' },
  { id: 'mystic', sampleImg: './assets/pill_herbal_1.png' },
  { id: 'spirit', sampleImg: './assets/pill_exotic_2.png' },
  { id: 'immortal', sampleImg: './assets/pill_beast_2.png' },
  { id: 'divine', sampleImg: './assets/pill_beast_3.png' },
];

export const PillGradeModal: React.FC<PillGradeModalProps> = ({
  open,
  currentTier,
  onClose,
}) => {
  if (!open) return null;

  const activeDetail = currentTier ? getTierDetail(currentTier) : null;

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 px-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="q-clean-panel animate-pop-in relative flex max-h-[82%] w-full max-w-[368px] flex-col overflow-hidden rounded-2xl"
      >
        {/* 顶栏 */}
        <div className="flex items-center justify-between border-b-2 border-[#2d5c54] bg-[#57b89c] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 16 L6.5 7 L12 11 L17.5 7 L20 16 Z"
                fill="#fde047"
                stroke="#78350f"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <rect x="4" y="16" width="16" height="3" rx="1.2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
            </svg>
            <span className="q-text-stroke text-[18px] font-black text-white">丹药品级一览</span>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#3b2010] bg-[#ef4444] text-sm font-black text-white active:scale-92"
          >
            ×
          </button>
        </div>

        {/* 五大品级卡片列表 */}
        <div className="custom-scroll flex-1 space-y-2 overflow-y-auto p-3">
          {ORDERED_GRADES.map(({ id, sampleImg }) => {
            const grade = PILL_GRADES[id];
            const minVal = BASE_TIER_VALUES[grade.minTier];
            const maxVal = BASE_TIER_VALUES[grade.maxTier];
            const maxSuccess = Math.round((1 - BASE_EXPLODE_RATES[grade.minTier]) * 100);
            const minSuccess = Math.round((1 - BASE_EXPLODE_RATES[grade.maxTier]) * 100);
            const isCurrent = activeDetail?.grade.id === id;

            return (
              <div
                key={id}
                className={`relative flex items-center justify-between gap-2 rounded-xl border-2 px-2.5 py-2 transition ${
                  isCurrent
                    ? 'border-[#f59e0b] bg-[#fffbeb] shadow-[0_0_14px_rgba(251,191,36,0.45)]'
                    : 'border-[#e5e2d8] bg-white'
                }`}
              >
                {/* 左侧：示例丹图 + 图形化品级 + 灵石与成功率指标 */}
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <div
                    className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 p-1"
                    style={{
                      borderColor: grade.badgeBg,
                      background: `radial-gradient(circle, ${grade.glowColor}, #fffdf5 78%)`,
                    }}
                  >
                    <img
                      src={sampleImg}
                      alt={grade.name}
                      className="h-full w-full object-contain drop-shadow-sm"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <QualityBadge gradeId={id} showLevel={false} size="md" />
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-black text-white"
                        style={{ backgroundColor: grade.badgeBg }}
                      >
                        1-{grade.maxLevel}级
                      </span>
                    </div>

                    {/* 灵石估值与基础成功率清晰数值 */}
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-black leading-none">
                      <span className="inline-flex items-center gap-0.5 text-[#92400e]">
                        <SpiritStoneIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {minVal.toLocaleString()}~{maxVal.toLocaleString()}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#ecfdf5] px-1.5 py-0.5 text-[#15803d]">
                        <StatIcon type="upgrade" className="h-3 w-3 shrink-0" />
                        <span>
                          成功率 {minSuccess}%~{maxSuccess}%
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* 右侧：若当前处于此品级，显示当前高亮标记 */}
                {isCurrent && activeDetail ? (
                  <div className="shrink-0 rounded-lg border border-[#f59e0b] bg-[#fef3c7] px-2 py-1 text-center">
                    <div className="text-[10px] font-black leading-none text-[#b45309]">当前</div>
                    <div className="mt-0.5 text-[13px] font-black leading-none text-[#dc2626]">
                      {activeDetail.subLevel}/{grade.maxLevel}级
                    </div>
                  </div>
                ) : (
                  <span className="shrink-0 text-[11px] font-extrabold text-[#9ca3af]">
                    {grade.maxLevel}级
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* 底部极简关闭按钮 */}
        <div className="border-t border-[#e5e2d8] bg-[#f8f5ec] px-3 py-2.5">
          <button
            onClick={onClose}
            className="q-btn-yellow w-full rounded-xl py-2 text-[16px] font-black tracking-wider"
          >
            知道了
          </button>
        </div>
      </div>
    </div>
  );
};
