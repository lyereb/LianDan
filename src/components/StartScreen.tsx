import React from 'react';
import { FlameCanvas } from './FlameCanvas';
import { BaguaArraySvg } from './XianxiaDecor';

interface StartScreenProps {
  muted: boolean;
  bgmBlocked: boolean;
  onStart: () => void;
  onToggleMute: () => void;
  onOpenGrades: () => void;
}

const ORBIT_PILLS = [
  {
    src: './assets/pill_beast_3.png',
    alt: '真龙圣丹',
    posClass: 'left-[22%] top-[7%]',
    sizeClass: 'h-[clamp(74px,10.5dvh,94px)] w-[clamp(74px,10.5dvh,94px)]',
    glow: 'rgba(255, 168, 52, 0.9)',
    delay: '0s',
  },
  {
    src: './assets/pill_origin_3.png',
    alt: '金莲道果',
    posClass: 'right-[22%] top-[7%]',
    sizeClass: 'h-[clamp(74px,10.5dvh,94px)] w-[clamp(74px,10.5dvh,94px)]',
    glow: 'rgba(255, 224, 102, 0.92)',
    delay: '0.5s',
  },
  {
    src: './assets/pill_herbal_3.png',
    alt: '建木仙果',
    posClass: 'left-[7%] top-[32%]',
    sizeClass: 'h-[clamp(68px,9.6dvh,86px)] w-[clamp(68px,9.6dvh,86px)]',
    glow: 'rgba(72, 232, 148, 0.85)',
    delay: '1.0s',
  },
  {
    src: './assets/pill_exotic_3.png',
    alt: '紫金奇丹',
    posClass: 'right-[7%] top-[32%]',
    sizeClass: 'h-[clamp(68px,9.6dvh,86px)] w-[clamp(68px,9.6dvh,86px)]',
    glow: 'rgba(186, 132, 255, 0.88)',
    delay: '1.5s',
  },
  {
    src: './assets/pill_exotic_2.png',
    alt: '星环天丹',
    posClass: 'left-[11%] bottom-[21%]',
    sizeClass: 'h-[clamp(60px,8.5dvh,76px)] w-[clamp(60px,8.5dvh,76px)]',
    glow: 'rgba(130, 178, 255, 0.82)',
    delay: '0.8s',
  },
  {
    src: './assets/pill_herbal_2.png',
    alt: '青藤玄丹',
    posClass: 'right-[11%] bottom-[21%]',
    sizeClass: 'h-[clamp(60px,8.5dvh,76px)] w-[clamp(60px,8.5dvh,76px)]',
    glow: 'rgba(110, 236, 176, 0.82)',
    delay: '1.3s',
  },
];

export const StartScreen: React.FC<StartScreenProps> = ({
  muted,
  bgmBlocked,
  onStart,
  onToggleMute,
  onOpenGrades,
}) => {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden">
      {/* 顶部栏：取消左上角按钮，右上角仅保留「丹药品级」与「音乐开关」简约 ICON */}
      <div className="safe-top relative z-20 flex items-center justify-end gap-2 px-3.5 pb-0.5">
        {bgmBlocked && !muted && (
          <button
            onClick={() => onToggleMute()}
            className="animate-pulse rounded-full border border-[#f2cc7e]/70 bg-black/38 px-2.5 py-0.5 text-[12px] font-bold text-[#ffe9b5] backdrop-blur-[2px]"
          >
            轻触启乐 ♪
          </button>
        )}
        <button
          onClick={onOpenGrades}
          title="丹药品级一览"
          aria-label="丹药品级一览"
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-black/28 text-[#ffe9b5] backdrop-blur-[2px] transition hover:bg-black/40 active:scale-92"
        >
          <svg
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 16 L6.5 7.5 L12 11.5 L17.5 7.5 L20 16 Z" />
            <path d="M5 19 H19" />
          </svg>
        </button>

        <button
          onClick={onToggleMute}
          title={muted ? '开启仙乐' : '关闭仙乐'}
          aria-label={muted ? '开启仙乐' : '关闭仙乐'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/28 text-[#ffe9b5] backdrop-blur-[2px] transition hover:bg-black/40 active:scale-92"
        >
          {muted ? (
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          ) : (
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>
      </div>

      {/* 强化版无底框中国水墨大标题：飞白浓墨晕染 + 超大鎏金厚描边毛笔字 */}
      <div className="relative z-20 -mt-3 flex flex-col items-center px-3 text-center">
        {/* 水墨挥毫笔触背衬（非方框，增强与窗光的超高对比度） */}
        <svg
          viewBox="0 0 360 92"
          className="pointer-events-none absolute -top-2 h-[96px] w-[340px] opacity-75"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="inkSweep" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#1e0b04" stopOpacity="0" />
              <stop offset="18%" stopColor="#260e05" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#1d0903" stopOpacity="0.92" />
              <stop offset="82%" stopColor="#260e05" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#1e0b04" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M12,48 C58,16 142,10 218,16 C284,21 328,32 350,46 C322,68 258,82 178,80 C102,78 44,68 12,48 Z"
            fill="url(#inkSweep)"
          />
          <path
            d="M35,54 C110,30 245,28 328,52"
            stroke="#f5c65c"
            strokeWidth="1.2"
            strokeOpacity="0.35"
            fill="none"
          />
        </svg>

        <h1 className="font-brush title-ink-gold relative text-[clamp(56px,8.8dvh,72px)] leading-none tracking-[0.16em]">
          炼丹修仙
        </h1>

        <div className="relative mt-1.5 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rotate-45 bg-[#e64632] shadow-[0_0_6px_#ff9f43]" />
          <p className="q-text-stroke text-[15px] font-black leading-none tracking-[0.18em] text-[#fff6d6]">
            一炉一世界，一丹一乾坤
          </p>
          <span className="h-1.5 w-1.5 rotate-45 bg-[#e64632] shadow-[0_0_6px_#ff9f43]" />
        </div>
      </div>

      {/* 中央大舞台：超大八卦丹炉 + 大号 6 枚环绕高阶成品神丹 + 浮动光影特效 */}
      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-1">
        <div className="relative flex h-[clamp(270px,44dvh,380px)] w-full max-w-[400px] items-end justify-center pb-1">
          {/* 实时 Canvas 灵火与飘升金芒 */}
          <FlameCanvas
            fireId="fire_jinglian"
            inGuard={false}
            burstKey={0}
            burstType={null}
            itemFxKey={0}
            itemFxColor="#ffd43b"
          />

          {/* 背后巨型仙光环与淡淡旋转星轨 */}
          <div
            className="pointer-events-none absolute top-[10%] h-[clamp(220px,34dvh,290px)] w-[clamp(220px,34dvh,290px)] rounded-full border border-dashed border-[#ffe394]/45 animate-spin-slow"
            style={{
              boxShadow:
                'inset 0 0 60px rgba(255, 206, 86, 0.25), 0 0 42px rgba(255, 198, 72, 0.24)',
            }}
          />

          {/* 底部透视旋转八卦法阵 */}
          <div
            className="pointer-events-none absolute bottom-0 z-0 h-[clamp(155px,23dvh,210px)] w-[clamp(215px,33dvh,285px)]"
            style={{ transform: 'perspective(380px) rotateX(65deg)' }}
          >
            <BaguaArraySvg color="#f59c24" inTrance={false} />
          </div>

          {/* 炉口冲天柔和仙光柱 */}
          <div
            className="pointer-events-none absolute bottom-[30%] z-0 h-[clamp(130px,21dvh,185px)] w-[124px] blur-xl opacity-70"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,232,140,0) 0%, rgba(255,212,92,0.58) 58%, rgba(255,152,48,0.68) 100%)',
            }}
          />

          {/* 放大版 6 枚环绕高阶成品神丹（每枚独立呼吸光晕 + 错峰浮动） */}
          {ORBIT_PILLS.map((pill) => (
            <div
              key={pill.alt}
              className={`pointer-events-none absolute z-20 flex items-center justify-center ${pill.posClass}`}
            >
              <div
                className="animate-orbit-glow absolute -inset-2 rounded-full blur-lg"
                style={{
                  background: `radial-gradient(circle, ${pill.glow} 0%, transparent 70%)`,
                  animationDelay: pill.delay,
                }}
              />
              <img
                src={pill.src}
                alt={pill.alt}
                className={`animate-float-slow relative object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)] ${pill.sizeClass}`}
                style={{ animationDelay: pill.delay }}
              />
            </div>
          ))}

          {/* 正中央：超大 Q 版八卦青铜丹炉 */}
          <img
            src="./assets/cauldron_q.png?v=2"
            alt="八卦青铜丹炉"
            className="relative z-10 h-[clamp(176px,27dvh,232px)] w-[clamp(176px,27dvh,232px)] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.78)]"
          />
        </div>
      </div>

      {/* 底部古风展开木轴宣纸仙卷：取消小标题，突出 3 枚精绘彩图标 + 大字步骤标题 */}
      <div className="relative z-20 mx-3 mb-2 flex items-center justify-center">
        {/* 左卷轴木轴头 */}
        <div className="xianxia-scroll-rod z-10 -mr-1 h-[74px] w-[11px] shrink-0 rounded-full" />

        {/* 宣纸横卷正文 */}
        <div className="xianxia-scroll-paper relative grid flex-1 grid-cols-3 py-2 px-1.5">
          {/* 步骤1：选择异火 */}
          <div className="flex flex-col items-center justify-center border-r border-[#b53724]/28 px-1">
            <svg width="38" height="34" viewBox="0 0 42 36" fill="none">
              <defs>
                <linearGradient id="scFire" x1="21" y1="3" x2="21" y2="31" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="50%" stopColor="#fb923c" />
                  <stop offset="100%" stopColor="#dc2626" />
                </linearGradient>
              </defs>
              {/* 底部玉莲托 */}
              <path d="M9 28 Q21 34 33 28 Q27 24 21 25 Q15 24 9 28 Z" fill="#f472b6" stroke="#5c1628" strokeWidth="1.4" strokeLinejoin="round" />
              {/* 冲天异火主焰 */}
              <path
                d="M21 3 C21 3 31 11.5 31 20 C31 25.8 26.6 30 21 30 C15.4 30 11 25.8 11 20 C11 15.5 13.8 11.4 16.2 9.4 C15.8 12.6 17.5 14.8 19.6 15.6 C18.8 10.8 21 3 21 3 Z"
                fill="url(#scFire)"
                stroke="#5c2108"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              {/* 炽白火芯 */}
              <path
                d="M21 14 C21 14 25.5 18 25.5 22 C25.5 25 23.5 27 21 27 C18.5 27 16.5 25 16.5 22 C16.5 19 21 14 21 14 Z"
                fill="#fffbeb"
              />
              <circle cx="9" cy="12" r="1.6" fill="#fbbf24" />
              <circle cx="34" cy="10" r="1.4" fill="#f472b6" />
            </svg>
            <div className="mt-1 flex items-center gap-1">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#c93624] text-[10px] font-black leading-none text-[#fff8dc]">
                1
              </span>
              <span className="text-[14px] font-black leading-none tracking-wide text-[#3d1a08]">
                选择异火
              </span>
            </div>
          </div>

          {/* 步骤2：道具加成 */}
          <div className="flex flex-col items-center justify-center border-r border-[#b53724]/28 px-1">
            <svg width="40" height="34" viewBox="0 0 44 36" fill="none">
              <defs>
                <linearGradient id="scTalisman" x1="6" y1="4" x2="22" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff7cc" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
                <radialGradient id="scShield" cx="35%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#ede9fe" />
                  <stop offset="55%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#4c1d95" />
                </radialGradient>
              </defs>
              {/* 左侧金黄好运符 */}
              <g transform="rotate(-10 13 18)">
                <rect x="5" y="5" width="16" height="25" rx="3" fill="url(#scTalisman)" stroke="#5c2808" strokeWidth="1.6" />
                <path d="M13 9 V25 M9 13.5 H17 M9.5 19 L16.5 17" stroke="#c93624" strokeWidth="1.7" strokeLinecap="round" />
              </g>
              {/* 右侧紫金护炉罩 */}
              <path
                d="M29 7 L39 11.2 V19 C39 25.2 34.6 29.8 29 32 C23.4 29.8 19 25.2 19 19 V11.2 L29 7 Z"
                fill="url(#scShield)"
                stroke="#3b1c6e"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M25.5 19.5 L28 22 L33 16.5" stroke="#fef08a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
              {/* 顶部星光 */}
              <path d="M22 3 L23 5.4 L25.5 6 L23 6.8 L22 9.2 L21 6.8 L18.5 6 L21 5.4 Z" fill="#f59e0b" />
            </svg>
            <div className="mt-1 flex items-center gap-1">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#c93624] text-[10px] font-black leading-none text-[#fff8dc]">
                2
              </span>
              <span className="text-[14px] font-black leading-none tracking-wide text-[#3d1a08]">
                道具加成
              </span>
            </div>
          </div>

          {/* 步骤3：引火炼丹 */}
          <div className="flex flex-col items-center justify-center px-1">
            <svg width="38" height="34" viewBox="0 0 42 36" fill="none">
              <defs>
                <linearGradient id="scCauldron" x1="21" y1="12" x2="21" y2="32" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fde68a" />
                  <stop offset="50%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>
              {/* 顶部腾空金丹 + 光芒 */}
              <circle cx="21" cy="7.5" r="4.5" fill="#fef08a" stroke="#b45309" strokeWidth="1.5" />
              <circle cx="19.6" cy="6.2" r="1.3" fill="#ffffff" />
              <path d="M12 7 L14.5 8 M30 7 L27.5 8" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
              {/* 丹炉双耳 */}
              <path d="M11 16 C7.5 16 7.5 22 11 22" stroke="#5c2808" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M31 16 C34.5 16 34.5 22 31 22" stroke="#5c2808" strokeWidth="2.2" strokeLinecap="round" />
              {/* 鎏金八卦炉身 */}
              <path
                d="M11 14 H31 L29.5 25 C29.5 29 25.8 31.5 21 31.5 C16.2 31.5 12.5 29 12.5 25 Z"
                fill="url(#scCauldron)"
                stroke="#4a1e08"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <rect x="9.5" y="12.5" width="23" height="3" rx="1.5" fill="#f59e0b" stroke="#4a1e08" strokeWidth="1.4" />
              {/* 炉腹发光灵印 */}
              <circle cx="21" cy="22.5" r="4" fill="#fffbeb" stroke="#78350f" strokeWidth="1.3" />
              <circle cx="21" cy="22.5" r="1.8" fill="#f97316" />
              {/* 炉足 */}
              <path d="M15 31 L13 34.5 M27 31 L29 34.5" stroke="#4a1e08" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <div className="mt-1 flex items-center gap-1">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#15803d] text-[10px] font-black leading-none text-[#fff8dc]">
                3
              </span>
              <span className="text-[14px] font-black leading-none tracking-wide text-[#135c55]">
                引火炼丹
              </span>
            </div>
          </div>
        </div>

        {/* 右卷轴木轴头 */}
        <div className="xianxia-scroll-rod z-10 -ml-1 h-[74px] w-[11px] shrink-0 rounded-full" />
      </div>

      {/* 底部主按钮（参考图1/5超清Q版亮黄粗黑边）：「立即炼丹」+「万物皆可炼，炸炉不包赔」 */}
      <div className="safe-bottom relative z-20 px-4 pt-0.5 pb-2.5">
        <button
          onClick={onStart}
          className="q-btn-yellow flex w-full flex-col items-center justify-center rounded-2xl py-3"
        >
          <span className="text-[24px] font-black leading-none tracking-[0.2em] text-[#452004]">
            立即炼丹
          </span>
          <span className="mt-1 text-[12px] font-extrabold tracking-[0.12em] text-[#733a08]">
            万物皆可炼，炸炉不包赔
          </span>
        </button>
      </div>
    </div>
  );
};
