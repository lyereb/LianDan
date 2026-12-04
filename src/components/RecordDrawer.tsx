import React from 'react';
import type { AlchemyRecord } from '../types';
import { QualityBadge } from './QualityBadge';

interface RecordDrawerProps {
  open: boolean;
  records: AlchemyRecord[];
  onClose: () => void;
  onClear: () => void;
}

export const RecordDrawer: React.FC<RecordDrawerProps> = ({
  open,
  records,
  onClose,
  onClear,
}) => {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="absolute inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="q-clean-panel animate-pop-in relative flex max-h-[76%] w-full flex-col overflow-hidden rounded-t-2xl border-b-0"
      >
        <div className="flex items-center justify-between border-b-2 border-[#2d5c54] bg-[#57b89c] px-4 py-2.5">
          <span className="q-text-stroke text-[18px] font-black text-white">
            炼丹记录（{records.length}/50）
          </span>
          <div className="flex items-center gap-2">
            {records.length > 0 && (
              <button
                onClick={onClear}
                className="rounded-full border border-white/70 bg-[#ef4444] px-2.5 py-0.5 text-[12px] font-black text-white"
              >
                清空
              </button>
            )}
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#3b2010] bg-[#ef4444] text-sm font-black text-white"
            >
              ×
            </button>
          </div>
        </div>

        <div className="custom-scroll flex-1 overflow-y-auto p-3">
          {records.length === 0 ? (
            <div className="py-10 text-center text-[14px] font-bold text-[#6b7280]">
              暂无炼丹记录
            </div>
          ) : (
            <div className="space-y-2">
              {records.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 ${
                    r.outcome === 'ruined'
                      ? 'border-[#fca5a5] bg-[#fef2f2]'
                      : 'border-[#d1d5db] bg-white'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <QualityBadge tier={r.tier} isRuined={r.outcome === 'ruined'} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="truncate text-[15px] font-black text-[#1f2937]">
                          {r.pillName}
                        </span>
                        <span className="shrink-0 rounded bg-[#f3f4f6] px-1.5 py-0.5 text-[10px] font-bold text-[#4b5563]">
                          {r.pathName}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-[#6b7280]">
                        {r.timestamp} · {r.rounds}火 · {r.reason}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div
                      className={`text-[16px] font-black leading-none ${
                        r.outcome === 'ruined' ? 'text-[#dc2626]' : 'text-[#d97706]'
                      }`}
                    >
                      {r.outcome === 'ruined' ? '0' : r.value.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold text-[#6b7280]">
                      {r.outcome === 'ruined' ? '失败' : '灵石'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
