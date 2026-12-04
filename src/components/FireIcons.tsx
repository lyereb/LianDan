import React from 'react';
import type { FireId } from '../types';

/** 5 大异火各自完全不同造型的高精致 Q 版国风 SVG 图标（不只是换色！） */
export const FireArtIcon: React.FC<{ id: FireId; className?: string }> = ({
  id,
  className = 'h-11 w-11',
}) => {
  if (id === 'fire_jinglian') {
    // 净莲妖火：盛开粉红妖莲花瓣 + 妖焰莲芯 + 飞舞花瓣星光
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <radialGradient id="jlCore" cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#fff1f5" />
            <stop offset="48%" stopColor="#f472b6" />
            <stop offset="100%" stopColor="#be185d" />
          </radialGradient>
        </defs>
        {/* 背后粉焰光环 */}
        <circle cx="24" cy="24" r="19" fill="#fbcfe8" fillOpacity="0.22" />
        {/* 左侧花瓣 */}
        <path
          d="M22 36 C12 34 6 27 8 18 C13 20 18 24 22 31 Z"
          fill="#f472b6"
          stroke="#500724"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* 右侧花瓣 */}
        <path
          d="M26 36 C36 34 42 27 40 18 C35 20 30 24 26 31 Z"
          fill="#f472b6"
          stroke="#500724"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* 内侧双莲瓣 */}
        <path
          d="M23 36 C15 31 12 22 15 12 C19 16 22 21 24 28 Z"
          fill="#f9a8d4"
          stroke="#500724"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M25 36 C33 31 36 22 33 12 C29 16 26 21 24 28 Z"
          fill="#f9a8d4"
          stroke="#500724"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* 中央冲天妖火莲芯 */}
        <path
          d="M24 6 C24 6 31 15 30 24 C29.5 31 27 36 24 37 C21 36 18.5 31 18 24 C17 15 24 6 24 6 Z"
          fill="url(#jlCore)"
          stroke="#500724"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M24 15 C24 15 27.5 21 27 26.5 C26.6 30.5 25.4 33 24 33.5 C22.6 33 21.4 30.5 21 26.5 C20.5 21 24 15 24 15 Z"
          fill="#fff5f8"
        />
        {/* 底部莲座 */}
        <path d="M14 37 Q24 41 34 37" stroke="#be185d" strokeWidth="2.4" strokeLinecap="round" />
        {/* 妖星 */}
        <path d="M11 11 L12.2 13.6 L14.8 14.5 L12.2 15.4 L11 18 L9.8 15.4 L7.2 14.5 L9.8 13.6 Z" fill="#fef08a" />
      </svg>
    );
  }

  if (id === 'fire_guling') {
    // 骨灵冷火：森白极寒冰晶菱刺 + 幽蓝冷焰 + 冰花
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <linearGradient id="glIce" x1="24" y1="6" x2="24" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f0f9ff" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0369a1" />
          </linearGradient>
        </defs>
        {/* 四角极寒冰棱刺 */}
        <polygon points="10,28 16,17 20,31" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="38,28 32,17 28,31" fill="#bae6fd" stroke="#0c4a6e" strokeWidth="1.7" strokeLinejoin="round" />
        <polygon points="13,38 20,27 23,39" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1.6" strokeLinejoin="round" />
        <polygon points="35,38 28,27 25,39" fill="#e0f2fe" stroke="#0c4a6e" strokeWidth="1.6" strokeLinejoin="round" />
        {/* 中央森白幽蓝冷火柱 */}
        <path
          d="M24 5 L31 18 C33 24 31 35 24 40 C17 35 15 24 17 18 L24 5 Z"
          fill="url(#glIce)"
          stroke="#0c4a6e"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* 内部极寒冰晶菱核 */}
        <polygon points="24,13 28.5,24 24,33 19.5,24" fill="#ffffff" stroke="#0284c7" strokeWidth="1.3" />
        {/* 飘浮雪花点 */}
        <path d="M9 12 H15 M12 9 V15" stroke="#e0f2fe" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M35 10 H39 M37 8 V12" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === 'fire_qinglian') {
    // 青莲地心火：碧绿重瓣青莲玉座 + 翡翠地心火焰 + 灵叶光环
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <linearGradient id="qlFlame" x1="24" y1="6" x2="24" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ecfdf5" />
            <stop offset="45%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>
        {/* 冲天地心翡翠火焰 */}
        <path
          d="M24 5 C24 5 33 13 33 22 C33 28 29 33 24 33 C19 33 15 28 15 22 C15 17 18 12.5 20.5 10.5 C20.2 13.5 21.8 15.2 23.2 15.8 C22.8 11.2 24 5 24 5 Z"
          fill="url(#qlFlame)"
          stroke="#14532d"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M24 14 C24 14 28.5 18.5 28.5 23.5 C28.5 27 26.5 29.5 24 29.5 C21.5 29.5 19.5 27 19.5 23.5 C19.5 20 24 14 24 14 Z"
          fill="#dcfce7"
        />
        {/* 底座三层青玉莲瓣 */}
        <path d="M7 31 C10 26 16 26 21 32 C16 37 10 37 7 31 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M41 31 C38 26 32 26 27 32 C32 37 38 37 41 31 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M13 36 C17 30 31 30 35 36 C31 41 17 41 13 36 Z" fill="#86efac" stroke="#14532d" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="24" cy="35.5" r="2.2" fill="#fef08a" stroke="#14532d" strokeWidth="1.1" />
      </svg>
    );
  }

  if (id === 'fire_yunluo') {
    // 陨落心炎：悬浮暗紫炽心陨火 + 倾斜星魂光环 + 淬心电芒
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <radialGradient id="ylHeart" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#faf5ff" />
            <stop offset="45%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#6b21a8" />
          </radialGradient>
        </defs>
        {/* 后半旋转灵魂星环 */}
        <ellipse
          cx="24"
          cy="25"
          rx="19"
          ry="7.5"
          transform="rotate(-24 24 25)"
          stroke="#e9d5ff"
          strokeWidth="2.4"
          strokeDasharray="4 2"
        />
        {/* 紫焰陨火心形主体 */}
        <path
          d="M24 40 C24 40 10 31 10 19.5 C10 13.5 14.2 10 18.5 10 C21.2 10 23 11.6 24 13.6 C25 11.6 26.8 10 29.5 10 C33.8 10 38 13.5 38 19.5 C38 31 24 40 24 40 Z"
          fill="url(#ylHeart)"
          stroke="#3b0764"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* 顶部冲起的心火尖 */}
        <path d="M24 5 L26.8 11.5 L24 15.5 L21.2 11.5 Z" fill="#fef08a" stroke="#581c87" strokeWidth="1.3" strokeLinejoin="round" />
        {/* 心核光晶 */}
        <polygon points="24,18 28.5,24 24,31 19.5,24" fill="#f3e8ff" stroke="#581c87" strokeWidth="1.3" />
        {/* 前半光弧与闪电 */}
        <path d="M8 31 C15 35 33 27 40 19" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  // 三千焱炎火：星辰漩涡 + 盘旋紫金龙焰 + 璀璨群星
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <defs>
        <radialGradient id="sqCosmos" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </radialGradient>
      </defs>
      {/* 深空星云圆核 */}
      <circle cx="24" cy="24" r="17" fill="url(#sqCosmos)" stroke="#1e1b4b" strokeWidth="2" />
      {/* 盘绕星辰龙焰双弧 */}
      <path
        d="M11 26 C11 16 20 9 31 11 C25 15 22 19 24 24 C26 29 23 35 16 37 C27 39 38 32 38 21"
        stroke="#fde047"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 21 C17 15 24 13 30 15"
        stroke="#c7d2fe"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* 中央大星辰 */}
      <path
        d="M24 15 L26.2 21.5 L33 24 L26.2 26.5 L24 33 L21.8 26.5 L15 24 L21.8 21.5 Z"
        fill="#fffbeb"
        stroke="#4338ca"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* 环绕小星点 */}
      <circle cx="11" cy="12" r="2" fill="#fde047" />
      <circle cx="38" cy="11" r="1.7" fill="#e0e7ff" />
      <circle cx="37" cy="36" r="2.1" fill="#fde047" />
    </svg>
  );
};

export type StatIconType = 'surge' | 'stone' | 'shield' | 'double' | 'star' | 'guard' | 'boom' | 'upgrade';

/** 统一风格的游戏化迷你属性 SVG 图标 */
export const StatIcon: React.FC<{ type: StatIconType; className?: string }> = ({
  type,
  className = 'h-3.5 w-3.5',
}) => {
  switch (type) {
    case 'surge':
      // 暴涨：金色双向上升箭头
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <path d="M10 3 L16 9 H12.5 V12.5 L16 12.5 L10 18.5" opacity="0" />
          <path d="M5 11.5 L10 6.5 L15 11.5" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 16 L10 11 L15 16" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'upgrade':
      // 升阶：翠绿向上箭头
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <path d="M10 4 L15.5 10 H12.2 V16 H7.8 V10 H4.5 Z" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      );
    case 'boom':
      // 炸炉：红橙爆裂星
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <path
            d="M10 2 L12.2 6.8 L17.5 5.2 L14.4 9.8 L18.5 13.2 L13 13.5 L12.5 18.5 L9.2 14.5 L4.2 16.5 L6.5 11.5 L2.5 8 L7.8 7.5 Z"
            fill="#ef4444"
            stroke="#7f1d1d"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'stone':
      // 灵石：翠玉晶石
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <polygon points="10,2 16.5,7 14,17.5 6,17.5 3.5,7" fill="#34d399" stroke="#065f46" strokeWidth="1.5" strokeLinejoin="round" />
          <polygon points="10,4.5 13.5,8 10,14.5 6.5,8" fill="#d1fae5" />
        </svg>
      );
    case 'shield':
      // 护盾：紫金盾牌
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <path d="M10 2 L16.5 4.8 V9.8 C16.5 13.8 13.7 16.8 10 18.2 C6.3 16.8 3.5 13.8 3.5 9.8 V4.8 Z" fill="#8b5cf6" stroke="#3b0764" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M7.5 10 L9.4 12 L13 8" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'double':
      // 翻倍：亮绿双星闪耀
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <circle cx="10" cy="10" r="8" fill="#16a34a" stroke="#14532d" strokeWidth="1.3" />
          <text x="10" y="13.5" textAnchor="middle" fill="#fffbeb" fontSize="9.5" fontWeight="900">×2</text>
        </svg>
      );
    case 'star':
      // 星星：金色五角星
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <path
            d="M10 2 L12.4 7 L18 7.7 L13.8 11.5 L14.9 17 L10 14.3 L5.1 17 L6.2 11.5 L2 7.7 L7.6 7 Z"
            fill="#fbbf24"
            stroke="#78350f"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'guard':
      // 护体连保：青金仙环
      return (
        <svg viewBox="0 0 20 20" className={className} fill="none">
          <circle cx="10" cy="10" r="7.5" fill="#14b8a6" stroke="#134e4a" strokeWidth="1.4" />
          <path d="M10 5.5 L11.5 8.5 L14.5 10 L11.5 11.5 L10 14.5 L8.5 11.5 L5.5 10 L8.5 8.5 Z" fill="#fef08a" />
        </svg>
      );
  }
};
