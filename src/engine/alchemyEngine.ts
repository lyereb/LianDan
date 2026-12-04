import { FIRES } from '../data/fires';
import {
  clampTier,
  getBaseTierValue,
  getPillGrade,
  getPillName,
  getTierLabel,
  MAX_TIER,
  PILL_PATH_LIST,
  PILL_PATHS,
} from '../data/paths';
import type {
  AlchemyRecord,
  FireId,
  FurnaceState,
  ItemId,
  LastDrawSummary,
  OutcomeType,
  Probabilities,
} from '../types';

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 41 级统一透明渐进炸炉率曲线：
 * 凡品 1-3级:  6% ~ 9%   (成功率 91%~94%)
 * 玄品 1-5级: 10% ~ 14%  (成功率 86%~90%)
 * 灵品 1-5级: 15% ~ 19%  (成功率 81%~85%)
 * 仙品 1-8级: 30% ~ 37%  (成功率 63%~70%)
 * 神品 1-20级: 48% ~ 65% (成功率 35%~52%)
 */
export const BASE_EXPLODE_RATES: number[] = [
  0,
  // 凡品 1-3级
  0.06, 0.07, 0.09,
  // 玄品 1-5级
  0.10, 0.11, 0.12, 0.13, 0.14,
  // 灵品 1-5级
  0.15, 0.16, 0.17, 0.18, 0.19,
  // 仙品 1-8级（成功率较前版降低 10%）
  0.30, 0.31, 0.32, 0.33, 0.34, 0.35, 0.36, 0.37,
  // 神品 1-20级（成功率较前版降低 20%）
  0.48, 0.49, 0.50, 0.51, 0.52,
  0.53, 0.54, 0.55, 0.56, 0.57,
  0.58, 0.59, 0.60, 0.61, 0.615,
  0.62, 0.625, 0.63, 0.64, 0.65,
];

function getBaseExplodeRate(tier: number): number {
  return BASE_EXPLODE_RATES[clampTier(tier)];
}

/**
 * 业界通用 PRD（伪随机平滑分布）防早炸计算：
 * 保持长期数学期望贴合面板概率 p，同时显著压低本轮第 1 火“提前暴毙”的非酋概率，
 * 若连续裸扛多火不收丹，风险会逐火递增。
 */
export function computePrdExplodeChance(displayExplode: number, riskStreak: number): number {
  if (displayExplode <= 0) return 0;
  const k = Math.max(1, riskStreak + 1);
  // 闭式 PRD 步长常数 C(p) = p * (0.42 + 0.58 * p)
  const c = displayExplode * (0.42 + 0.58 * displayExplode);
  return Math.min(0.92, c * k);
}

/** 计算当前回合唯一真实的三档概率（按钮、概率板、品级表与实际抽签 100% 统一） */
export function computeProbabilities(state: FurnaceState): Probabilities {
  const fire = FIRES[state.fireId];
  let surge = Math.max(0.08, Math.min(0.5, 0.16 + fire.surgeBonus + state.baseLuckOffset * 0.5));

  if (state.guardCharges > 0) {
    const finalSurge = Math.min(0.6, surge + 0.08 + state.roundLuckBuff * 0.4);
    return {
      surge: finalSurge,
      upgrade: Math.max(0, 1 - finalSurge),
      explode: 0,
    };
  }

  // 基础炸炉率叠加当炉手气微调(-2.5%~+2.5%)与异火倍率，再扣减好运符，全局封顶 68%
  const rawExplode = Math.max(
    0.02,
    (getBaseExplodeRate(state.tier) - state.baseLuckOffset) * fire.explodeMultiplier
  );
  const explode = Math.max(0, Math.min(0.68, rawExplode - state.roundLuckBuff));

  surge = Math.min(1 - explode, surge + state.roundLuckBuff * 0.35);
  const upgrade = Math.max(0, 1 - explode - surge);

  return { surge, upgrade, explode };
}

export function computeCurrentValue(state: FurnaceState): number {
  const base = getBaseTierValue(state.tier);
  const fireMult = FIRES[state.fireId].valueMultiplier;
  // 合理上限保护，防止数值无意义膨胀
  const bonusMult = Math.min(1.8, 1 + state.valueBonusPct);
  return Math.round(base * fireMult * bonusMult);
}

export function getFurnaceScore(state: FurnaceState): number {
  return state.phase === 'settled_ruined' ? 0 : computeCurrentValue(state);
}

/** 选定一种异火开新炉：每局统一下发 3 种道具各 1 次，且全炉仅能使用 1 次 */
export function createNewFurnace(fireId: FireId): FurnaceState {
  const path = pickRandom(PILL_PATH_LIST);
  const fire = FIRES[fireId];
  const baseLuckOffset = Math.random() * 0.05 - 0.025;

  return {
    furnaceId: `F${Date.now()}_${Math.floor(Math.random() * 900 + 100)}`,
    round: 1,
    phase: 'playing',
    pathId: path.id,
    fireId,
    tier: 1,
    baseLuckOffset,
    roundLuckBuff: 0,
    stars: 0,
    guardCharges: 0,
    totalGuardFires: 0,
    shieldCharges: fire.startShields,
    valueBonusPct: 0,
    riskStreak: 0,
    itemsUsed: {
      item_shield: false,
      item_luck: false,
      item_star: false,
    },
    lastDraw: null,
    settleReason: null,
  };
}

/** 使用一次性锦囊道具（用后标记已使用，青莲地心火效果翻倍） */
export function useItem(state: FurnaceState, itemId: ItemId): FurnaceState {
  if (state.phase !== 'playing') return state;
  if (state.itemsUsed[itemId]) return state;

  const fire = FIRES[state.fireId];
  const mult = fire.doubleItemPower ? 2 : 1;
  const nextUsed = { ...state.itemsUsed, [itemId]: true };

  let shieldCharges = state.shieldCharges;
  let roundLuckBuff = state.roundLuckBuff;
  let stars = state.stars;
  let guardCharges = state.guardCharges;

  if (itemId === 'item_shield') {
    shieldCharges += 1 * mult;
  } else if (itemId === 'item_luck') {
    roundLuckBuff = Math.min(0.95, roundLuckBuff + 0.25 * mult);
  } else if (itemId === 'item_star') {
    stars += 2 * mult;
    while (stars >= fire.starsNeeded) {
      stars -= fire.starsNeeded;
      guardCharges += fire.guardFires;
    }
  }

  return {
    ...state,
    itemsUsed: nextUsed,
    shieldCharges,
    roundLuckBuff,
    stars,
    guardCharges,
    riskStreak: guardCharges > 0 ? 0 : state.riskStreak,
  };
}

/** 核心动作：加火！五大品级共 41 级（最高神品 20 级），满级直接大圆满出炉 */
export function fireFurnace(state: FurnaceState): FurnaceState {
  if (state.phase !== 'playing') return state;

  const fire = FIRES[state.fireId];
  const probs = computeProbabilities(state);
  const wasGuarded = state.guardCharges > 0;

  // 应用 PRD 伪随机平滑防早炸（护体期间 probs.explode 恒为 0）
  const prdExplode = wasGuarded ? 0 : computePrdExplodeChance(probs.explode, state.riskStreak);
  const prdSuccess = Math.max(0, 1 - prdExplode);
  const prdSurge = Math.min(prdSuccess, probs.surge);
  const r = Math.random();

  let outcome: OutcomeType;
  if (r < prdSurge) {
    outcome = 'surge';
  } else if (r < prdSuccess) {
    outcome = 'upgrade';
  } else {
    outcome = 'explode';
  }

  const tierBefore = state.tier;
  const gradeBefore = getPillGrade(tierBefore).id;
  let tierAfter = tierBefore;
  let effectiveOutcome: OutcomeType = outcome;

  let stars = state.stars;
  let guardCharges = state.guardCharges;
  let totalGuardFires = state.totalGuardFires;
  let shieldCharges = state.shieldCharges;
  let valueBonusPct = state.valueBonusPct;
  let riskStreak = state.riskStreak;

  let shieldSaved = false;
  let guardSaved = false;
  let enteredGuard = false;
  let title = '';
  let subtext: string | undefined;

  if (wasGuarded) {
    guardCharges -= 1;
    totalGuardFires += 1;
    riskStreak = 0;
    if (fire.guardValueBonusPerFire > 0) {
      valueBonusPct += fire.guardValueBonusPerFire;
    }
  }

  if (outcome === 'explode') {
    if (wasGuarded) {
      guardSaved = true;
      effectiveOutcome = 'upgrade';
      tierAfter = Math.min(MAX_TIER, tierBefore + 1);
      title = '仙气护体 · 免炸升阶！';
      subtext = getTierLabel(tierAfter);
    } else if (shieldCharges > 0) {
      // 优化1：护炉罩挡下炸炉不再原地踏步，同样保底 +1 级并点亮 +1 颗幸运星！
      shieldSaved = true;
      shieldCharges -= 1;
      riskStreak = 0;
      effectiveOutcome = 'upgrade';
      tierAfter = Math.min(MAX_TIER, tierBefore + 1);

      stars += 1;
      while (stars >= fire.starsNeeded) {
        stars -= fire.starsNeeded;
        guardCharges += fire.guardFires;
        enteredGuard = true;
      }

      title = tierAfter >= MAX_TIER ? '神品 20 级 · 无上大圆满！' : '护炉罩挡炸 · +1级！';
      subtext = enteredGuard
        ? `仙气护体！连保 ${fire.guardFires} 火不炸`
        : `${getTierLabel(tierAfter)} · 幸运星 +1`;
    } else {
      const summary: LastDrawSummary = {
        outcome: 'explode',
        effectiveOutcome: 'explode',
        title: '轰隆！炸炉了！',
        subtext: '丹毁归零',
        tierBefore,
        tierAfter: 0,
        evolvedGrade: false,
        shieldSaved: false,
        guardSaved: false,
        enteredGuard: false,
        seq: (state.lastDraw?.seq ?? 0) + 1,
      };
      return {
        ...state,
        phase: 'settled_ruined',
        settleReason: '丹火失控 · 炸炉失败',
        lastDraw: summary,
      };
    }
  } else {
    const step = outcome === 'surge' ? 2 : 1;
    tierAfter = Math.min(MAX_TIER, tierBefore + step);

    if (!wasGuarded) {
      // 优化1：暴涨(+2级)直接点亮 +2 颗幸运星，升阶点亮 +1 颗
      const starGain = outcome === 'surge' ? 2 : 1;
      stars += starGain;
      while (stars >= fire.starsNeeded) {
        stars -= fire.starsNeeded;
        guardCharges += fire.guardFires;
        enteredGuard = true;
      }
      // 成功顶过一次风险火，若触发护体则清零 PRD 计数，否则 +1
      riskStreak = enteredGuard ? 0 : riskStreak + 1;
    }

    const gradeAfterInfo = getPillGrade(tierAfter);
    const evolved = gradeAfterInfo.id !== gradeBefore;

    if (tierAfter >= MAX_TIER) {
      title = '神品 20 级 · 无上大圆满！';
    } else if (outcome === 'surge') {
      title = evolved ? `暴涨！晋升${gradeAfterInfo.name}！` : '暴涨！连升 2 级！';
    } else {
      title = evolved ? `晋升${gradeAfterInfo.name}！` : '升阶成功 +1级';
    }

    subtext = enteredGuard
      ? `仙气护体！连保 ${fire.guardFires} 火不炸`
      : outcome === 'surge' && !wasGuarded
        ? `${getTierLabel(tierAfter)} · 幸运星 +2`
        : getTierLabel(tierAfter);
  }

  const gradeAfter = getPillGrade(tierAfter).id;
  const evolvedGrade = gradeAfter !== gradeBefore;

  const summary: LastDrawSummary = {
    outcome,
    effectiveOutcome,
    title,
    subtext,
    tierBefore,
    tierAfter,
    evolvedGrade,
    shieldSaved,
    guardSaved,
    enteredGuard,
    seq: (state.lastDraw?.seq ?? 0) + 1,
  };

  // 达到 41 级（神品 20 级）直接大圆满出炉结算，彻底杜绝无限级与数值溢出！
  if (tierAfter >= MAX_TIER) {
    return {
      ...state,
      round: state.round + 1,
      phase: 'settled_success',
      tier: MAX_TIER,
      roundLuckBuff: 0,
      stars,
      guardCharges,
      totalGuardFires,
      shieldCharges,
      valueBonusPct,
      riskStreak,
      lastDraw: summary,
      settleReason: '神品 20 级 · 无上大圆满出炉',
    };
  }

  return {
    ...state,
    round: state.round + 1,
    tier: tierAfter,
    roundLuckBuff: 0,
    stars,
    guardCharges,
    totalGuardFires,
    shieldCharges,
    valueBonusPct,
    riskStreak,
    lastDraw: summary,
  };
}

export function harvestPill(
  state: FurnaceState,
  customReason?: string,
  forceAuto = false
): FurnaceState {
  if (state.phase === 'settled_success' || state.phase === 'settled_ruined') return state;
  if (!forceAuto && state.phase !== 'playing') return state;
  const reason =
    customReason ?? (state.tier >= MAX_TIER ? '神品 20 级 · 无上大圆满出炉' : '见好就收');

  return {
    ...state,
    phase: 'settled_success',
    settleReason: reason,
  };
}

export function buildRecordFromState(state: FurnaceState): AlchemyRecord {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const outcome = state.phase === 'settled_ruined' ? 'ruined' : 'success';

  return {
    id: state.furnaceId,
    timestamp: `${hh}:${mm}:${ss}`,
    pathId: state.pathId,
    pathName: PILL_PATHS[state.pathId].name,
    pillName: getPillName(state.pathId, state.tier),
    tier: clampTier(state.tier),
    tierLabel: getTierLabel(state.tier),
    value: getFurnaceScore(state),
    rounds: Math.max(1, state.round - (outcome === 'success' ? 1 : 0)),
    fireName: FIRES[state.fireId].name,
    outcome,
    reason: state.settleReason ?? (outcome === 'ruined' ? '炸炉失败' : '见好就收'),
  };
}
