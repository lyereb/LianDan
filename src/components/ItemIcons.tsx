import React from 'react';
import type { ItemId } from '../types';

/** 高精致 Q 版国风图形化道具 SVG ICON（无 Emoji） */
export const ItemIconSvg: React.FC<{ id: ItemId; className?: string }> = ({
  id,
  className = 'h-9 w-9',
}) => {
  if (id === 'item_shield') {
    // 护炉罩：紫金八卦灵气护盾
    return (
      <svg viewBox="0 0 40 40" className={className} fill="none">
        <defs>
          <radialGradient id="shieldBg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ede9fe" />
            <stop offset="55%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#4c1d95" />
          </radialGradient>
        </defs>
        <path
          d="M20 4 L33 9.5 V19.5 C33 27.5 27.2 33.5 20 36.5 C12.8 33.5 7 27.5 7 19.5 V9.5 L20 4 Z"
          fill="url(#shieldBg)"
          stroke="#3b1c6e"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M20 7.5 L29.5 11.6 V19.2 C29.5 25.2 25.3 29.8 20 32.3 C14.7 29.8 10.5 25.2 10.5 19.2 V11.6 L20 7.5 Z"
          stroke="#fde68a"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
        {/* 中心太极光印 */}
        <circle cx="20" cy="19.5" r="5.5" fill="#fffbeb" stroke="#6d28d9" strokeWidth="1.4" />
        <path d="M20 14 A5.5 5.5 0 0 1 20 25 A2.75 2.75 0 0 1 20 19.5 A2.75 2.75 0 0 0 20 14 Z" fill="#7c3aed" />
        <circle cx="20" cy="16.8" r="1.1" fill="#fffbeb" />
        <circle cx="20" cy="22.2" r="1.1" fill="#7c3aed" />
      </svg>
    );
  }

  if (id === 'item_luck') {
    // 好运符：金黄朱砂仙叶好运道符
    return (
      <svg viewBox="0 0 40 40" className={className} fill="none">
        <defs>
          <linearGradient id="luckPaper" x1="8" y1="4" x2="32" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff7cc" />
            <stop offset="55%" stopColor="#fbd36a" />
            <stop offset="100%" stopColor="#e59c24" />
          </linearGradient>
        </defs>
        <rect
          x="9"
          y="4"
          width="22"
          height="32"
          rx="4"
          fill="url(#luckPaper)"
          stroke="#5c2d0c"
          strokeWidth="2.2"
        />
        <rect x="12" y="7" width="16" height="26" rx="2" stroke="#c93624" strokeWidth="1.1" strokeOpacity="0.7" />
        {/* 中心翠绿四叶仙草纹 */}
        <circle cx="17.5" cy="17.5" r="3.4" fill="#22c55e" stroke="#14532d" strokeWidth="1.2" />
        <circle cx="22.5" cy="17.5" r="3.4" fill="#22c55e" stroke="#14532d" strokeWidth="1.2" />
        <circle cx="17.5" cy="22.5" r="3.4" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
        <circle cx="22.5" cy="22.5" r="3.4" fill="#16a34a" stroke="#14532d" strokeWidth="1.2" />
        <circle cx="20" cy="20" r="1.8" fill="#fef08a" />
        {/* 上下朱砂敕令纹 */}
        <path d="M16 10.5 H24 M16 29.5 H24" stroke="#c93624" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 聚星散：鎏金星辰宝瓶洒星
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none">
      <defs>
        <radialGradient id="starStar" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
      </defs>
      {/* 主大仙星 */}
      <path
        d="M20 4 L24.2 13.4 L34.5 14.6 L26.8 21.5 L28.9 31.8 L20 26.6 L11.1 31.8 L13.2 21.5 L5.5 14.6 L15.8 13.4 Z"
        fill="url(#starStar)"
        stroke="#5c2808"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="18.5" r="3.2" fill="#fffbeb" opacity="0.85" />
      {/* 环绕双小星 */}
      <path d="M33 6 L34.2 8.4 L36.8 9 L34.2 9.8 L33 12.2 L31.8 9.8 L29.2 9 L31.8 8.4 Z" fill="#fef08a" stroke="#78350f" strokeWidth="0.9" />
      <path d="M7 27 L8 29 L10.2 29.5 L8 30.2 L7 32.2 L6 30.2 L3.8 29.5 L6 29 Z" fill="#fef08a" stroke="#78350f" strokeWidth="0.9" />
    </svg>
  );
};
