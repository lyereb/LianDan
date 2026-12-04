export type OutcomeType = 'surge' | 'upgrade' | 'explode';

export type PillPathId = 'origin' | 'herbal' | 'beast' | 'exotic';

export type FireId =
  | 'fire_jinglian'
  | 'fire_guling'
  | 'fire_qinglian'
  | 'fire_yunluo'
  | 'fire_sanqian';

export type ItemId = 'item_shield' | 'item_luck' | 'item_star';

export interface PillPathConfig {
  id: PillPathId;
  name: string;
  tagline: string;
  accentColor: string;
  gradeNames: {
    mortal: string;
    mystic: string;
    spirit: string;
    immortal: string;
    divine: string;
    divinePeak: string;
  };
}

export type StatBadgeIcon =
  | 'surge'
  | 'stone'
  | 'shield'
  | 'double'
  | 'star'
  | 'guard'
  | 'boom'
  | 'upgrade';

export interface FireStatBadge {
  icon: StatBadgeIcon;
  label: string;
}

export interface FireConfig {
  id: FireId;
  name: string;
  tag: string;
  shortEffect: string;
  detail: string;
  badges: FireStatBadge[];
  cardBg: string;
  cardBorder: string;
  iconBg: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  surgeBonus: number; // 暴涨概率绝对加成 (如 +0.12)
  explodeMultiplier: number; // 炸炉率倍率 (如骨灵冷火 0.65)
  valueMultiplier: number; // 估价倍率 (如净莲妖火 1.25)
  starsNeeded: number; // 触发仙气护体所需星数 (默认3，陨落心炎2)
  guardFires: number; // 仙气护体连保免炸次数 (默认2，三千焱炎火3)
  guardValueBonusPerFire: number; // 护体期间每火额外估价加成 (三千焱炎火 0.15)
  startShields: number; // 开局赠送护炉罩数量 (骨灵冷火 1)
  doubleItemPower?: boolean; // 青莲地心火：每局 3 种一次性道具效果翻倍！
}

export interface ItemConfig {
  id: ItemId;
  name: string;
  icon: string;
  shortDesc: string;
  detail: string;
  color: string;
  bgLight: string;
}

export interface Probabilities {
  surge: number; // 暴涨 (+2级)
  upgrade: number; // 升阶 (+1级)
  explode: number; // 炸炉 (失败)
}

export type FurnacePhase = 'playing' | 'settled_success' | 'settled_ruined';

export interface LastDrawSummary {
  outcome: OutcomeType;
  effectiveOutcome: OutcomeType;
  title: string;
  subtext?: string;
  tierBefore: number;
  tierAfter: number;
  evolvedGrade: boolean;
  shieldSaved: boolean;
  guardSaved: boolean;
  enteredGuard: boolean;
  seq: number;
}

export interface FurnaceState {
  furnaceId: string;
  round: number;
  phase: FurnacePhase;
  pathId: PillPathId;
  fireId: FireId;
  tier: number; // 1..41 级（凡品1-3 / 玄品1-5 / 灵品1-5 / 仙品1-8 / 神品1-20）

  // 每炉随机基底偏移（保证每次开炉概率都略有不同）
  baseLuckOffset: number; // -0.05 ~ +0.06
  roundLuckBuff: number; // 当回合叠好运符累计加成的成功率

  // 集星 -> 仙气护体（连保不炸）
  stars: number;
  guardCharges: number; // >0 表示正在仙气护体，剩余连保免炸次数
  totalGuardFires: number;

  // 护炉罩与估价额外加成
  shieldCharges: number;
  valueBonusPct: number;
  // PRD 伪随机防早炸计数：本轮连续顶过非护体风险火的次数（触发护体或护炉罩挡炸后清零）
  riskStreak: number;

  // 每局开局统一下发 3 种道具各 1 次，且只能使用 1 次
  itemsUsed: Record<ItemId, boolean>;

  lastDraw: LastDrawSummary | null;
  settleReason: string | null;
}

export interface AlchemyRecord {
  id: string;
  timestamp: string;
  pathId: PillPathId;
  pathName: string;
  pillName: string;
  tier: number;
  tierLabel: string;
  value: number;
  rounds: number;
  fireName: string;
  outcome: 'success' | 'ruined';
  reason: string;
}
