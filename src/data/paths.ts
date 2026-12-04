import type { PillPathConfig, PillPathId } from '../types';

export type PillGradeId = 'ruined' | 'mortal' | 'mystic' | 'spirit' | 'immortal' | 'divine';

export interface PillGradeInfo {
  id: PillGradeId;
  name: string;
  minTier: number;
  maxTier: number;
  maxLevel: number;
  badgeBg: string;
  orbGradient: string;
  strokeColor: string;
  glowColor: string;
  textColor: string;
}

export const PILL_GRADES: Record<PillGradeId, PillGradeInfo> = {
  ruined: {
    id: 'ruined',
    name: '失败',
    minTier: 0,
    maxTier: 0,
    maxLevel: 0,
    badgeBg: '#64748b',
    orbGradient: 'radial-gradient(circle at 35% 30%, #dce4e8 0%, #98a6ad 58%, #67747a 100%)',
    strokeColor: '#3f494f',
    glowColor: 'rgba(130, 146, 155, 0.45)',
    textColor: '#ffffff',
  },
  mortal: {
    id: 'mortal',
    name: '凡品',
    minTier: 1,
    maxTier: 3,
    maxLevel: 3,
    badgeBg: '#16a34a',
    orbGradient: 'radial-gradient(circle at 35% 30%, #a5f2c4 0%, #39b56a 58%, #1e7d44 100%)',
    strokeColor: '#124a28',
    glowColor: 'rgba(57, 181, 106, 0.5)',
    textColor: '#ffffff',
  },
  mystic: {
    id: 'mystic',
    name: '玄品',
    minTier: 4,
    maxTier: 8,
    maxLevel: 5,
    badgeBg: '#0284c7',
    orbGradient: 'radial-gradient(circle at 35% 30%, #9fe2ff 0%, #2a9df4 58%, #1668b8 100%)',
    strokeColor: '#0e3c70',
    glowColor: 'rgba(42, 157, 244, 0.55)',
    textColor: '#ffffff',
  },
  spirit: {
    id: 'spirit',
    name: '灵品',
    minTier: 9,
    maxTier: 13,
    maxLevel: 5,
    badgeBg: '#7c3aed',
    orbGradient: 'radial-gradient(circle at 35% 30%, #e5b3ff 0%, #9b4dff 58%, #6324b8 100%)',
    strokeColor: '#3c1375',
    glowColor: 'rgba(155, 77, 255, 0.58)',
    textColor: '#ffffff',
  },
  immortal: {
    id: 'immortal',
    name: '仙品',
    minTier: 14,
    maxTier: 21,
    maxLevel: 8,
    badgeBg: '#ea580c',
    orbGradient: 'radial-gradient(circle at 35% 30%, #ffe08a 0%, #f5862a 58%, #c74118 100%)',
    strokeColor: '#6e1d08',
    glowColor: 'rgba(245, 134, 42, 0.65)',
    textColor: '#ffffff',
  },
  divine: {
    id: 'divine',
    name: '神品',
    minTier: 22,
    maxTier: 41,
    maxLevel: 20,
    badgeBg: '#dc2626',
    orbGradient: 'radial-gradient(circle at 35% 30%, #fff6b8 0%, #ffbe26 48%, #d92b1e 100%)',
    strokeColor: '#690f0a',
    glowColor: 'rgba(255, 190, 38, 0.8)',
    textColor: '#fff9db',
  },
};

/**
 * 五大品级总计 41 级：
 * 凡品 1-3级 (tier 1..3)
 * 玄品 1-5级 (tier 4..8)
 * 灵品 1-5级 (tier 9..13)
 * 仙品 1-8级 (tier 14..21)
 * 神品 1-20级 (tier 22..41)
 */
export const MAX_TIER = 41;

export interface TierDetail {
  tier: number;
  grade: PillGradeInfo;
  subLevel: number;
  gradeMax: number;
  shortLabel: string; // 如 "3级"、"20级"
  fullLabel: string; // 如 "凡品 · 3级"、"神品 · 20级"
}

/** 41 级克制合理的灵石估值曲线（凡品百级 → 玄品千级 → 灵品数千 → 仙品数万 → 神品至 42 万，绝不数值溢出） */
export const BASE_TIER_VALUES: number[] = [
  0,
  // 凡品 1-3级 (1..3)
  100, 180, 300,
  // 玄品 1-5级 (4..8)
  480, 680, 920, 1200, 1550,
  // 灵品 1-5级 (9..13)
  2100, 2750, 3500, 4400, 5500,
  // 仙品 1-8级 (14..21)
  7200, 9000, 11200, 13800, 16800, 20500, 24800, 30000,
  // 神品 1-20级 (22..41)
  38000, 44000, 51000, 59000, 68000,
  78000, 89000, 102000, 116000, 132000,
  150000, 170000, 192000, 216000, 242000,
  270000, 300000, 335000, 375000, 420000,
];

export function clampTier(tier: number): number {
  return Math.max(1, Math.min(MAX_TIER, Math.round(tier)));
}

export function getPillGrade(tier: number, isRuined = false): PillGradeInfo {
  if (isRuined) return PILL_GRADES.ruined;
  const t = clampTier(tier);
  if (t <= 3) return PILL_GRADES.mortal;
  if (t <= 8) return PILL_GRADES.mystic;
  if (t <= 13) return PILL_GRADES.spirit;
  if (t <= 21) return PILL_GRADES.immortal;
  return PILL_GRADES.divine;
}

export function getTierDetail(tier: number, isRuined = false): TierDetail {
  const t = clampTier(tier);
  const grade = getPillGrade(t, isRuined);
  if (isRuined) {
    return {
      tier: t,
      grade,
      subLevel: 0,
      gradeMax: 0,
      shortLabel: '失败',
      fullLabel: '炼丹失败',
    };
  }
  const subLevel = t - grade.minTier + 1;
  return {
    tier: t,
    grade,
    subLevel,
    gradeMax: grade.maxLevel,
    shortLabel: `${subLevel}级`,
    fullLabel: `${grade.name} · ${subLevel}级`,
  };
}

export function getTierShortLabel(tier: number): string {
  return getTierDetail(tier).shortLabel;
}

export function getTierLabel(tier: number): string {
  return getTierDetail(tier).fullLabel;
}

export function getBaseTierValue(tier: number): number {
  return BASE_TIER_VALUES[clampTier(tier)];
}

export function getVisualStage(tier: number): 1 | 2 | 3 {
  const t = clampTier(tier);
  if (t <= 8) return 1; // 凡品 / 玄品
  if (t <= 21) return 2; // 灵品 / 仙品
  return 3; // 神品
}

export const PILL_PATHS: Record<PillPathId, PillPathConfig> = {
  origin: {
    id: 'origin',
    name: '玉莲',
    tagline: '温润玉莲 · 太极仙光',
    accentColor: '#f5b700',
    gradeNames: {
      mortal: '清露玉丸',
      mystic: '太清玄丹',
      spirit: '两仪聚灵丹',
      immortal: '九霄金莲丹',
      divine: '混元金莲神丹',
      divinePeak: '太初至尊神丹',
    },
  },
  herbal: {
    id: 'herbal',
    name: '仙草',
    tagline: '青藤仙木 · 翠露长生',
    accentColor: '#2ecc71',
    gradeNames: {
      mortal: '翠芽回春丸',
      mystic: '青藤玉露丹',
      spirit: '桃源青灵丹',
      immortal: '碧海长生丹',
      divine: '建木青帝神丹',
      divinePeak: '万古长生神丹',
    },
  },
  beast: {
    id: 'beast',
    name: '萌兽',
    tagline: '灵狐真龙 · 炽焰神珠',
    accentColor: '#f97316',
    gradeNames: {
      mortal: '虎纹赤炎丸',
      mystic: '灵狐烈焰丹',
      spirit: '九尾炎凰丹',
      immortal: '真龙耀世丹',
      divine: '祖龙赤焰神丹',
      divinePeak: '焚天龙皇神丹',
    },
  },
  exotic: {
    id: 'exotic',
    name: '星宝',
    tagline: '紫晶星环 · 乾坤仙宝',
    accentColor: '#a855f7',
    gradeNames: {
      mortal: '星砂紫晶丸',
      mystic: '星环八卦丹',
      spirit: '星河剑魄丹',
      immortal: '紫金乾坤丹',
      divine: '太虚造化神丹',
      divinePeak: '星穹万象神丹',
    },
  },
};

export const PILL_PATH_LIST: PillPathConfig[] = Object.values(PILL_PATHS);

export function getPillName(pathId: PillPathId, tier: number): string {
  const path = PILL_PATHS[pathId];
  const { grade, subLevel } = getTierDetail(tier);
  if (grade.id === 'divine') {
    return subLevel >= 11 ? path.gradeNames.divinePeak : path.gradeNames.divine;
  }
  if (grade.id === 'ruined') {
    return path.gradeNames.mortal;
  }
  return path.gradeNames[grade.id];
}
