// 五大品级（凡1-3/玄1-5/灵1-5/仙1-8/神1-20，共41级）+ 估值上限 + 五大异火自检
import {
  computeCurrentValue,
  computePrdExplodeChance,
  computeProbabilities,
  createNewFurnace,
  fireFurnace,
  harvestPill,
  useItem,
} from './alchemyEngine.ts';
import { FIRE_LIST } from '../data/fires.ts';
import { getTierDetail, getTierLabel, MAX_TIER } from '../data/paths.ts';

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

// 1. 校验五大品级边界精确映射
assert(MAX_TIER === 41, 'MAX_TIER 应为 41 (3+5+5+8+20)');
assert(getTierLabel(1) === '凡品 · 1级', 'tier 1 应为 凡品 · 1级');
assert(getTierLabel(3) === '凡品 · 3级', 'tier 3 应为 凡品 · 3级');
assert(getTierLabel(4) === '玄品 · 1级', 'tier 4 应为 玄品 · 1级');
assert(getTierLabel(8) === '玄品 · 5级', 'tier 8 应为 玄品 · 5级');
assert(getTierLabel(9) === '灵品 · 1级', 'tier 9 应为 灵品 · 1级');
assert(getTierLabel(13) === '灵品 · 5级', 'tier 13 应为 灵品 · 5级');
assert(getTierLabel(14) === '仙品 · 1级', 'tier 14 应为 仙品 · 1级');
assert(getTierLabel(21) === '仙品 · 8级', 'tier 21 应为 仙品 · 8级');
assert(getTierLabel(22) === '神品 · 1级', 'tier 22 应为 神品 · 1级');
assert(getTierLabel(41) === '神品 · 20级', 'tier 41 应为 神品 · 20级');
assert(getTierDetail(41).subLevel === 20 && getTierDetail(41).gradeMax === 20, '满级应为神品 20/20');

// 2. 校验异火与一次性 3 道具机制
const guling = createNewFurnace('fire_guling');
assert(guling.shieldCharges === 1, '骨灵冷火开局应自带 1 层护炉罩');
const jinglian = createNewFurnace('fire_jinglian');
assert(computeCurrentValue(jinglian) === 125, '净莲妖火 凡品1级 估价应为 125');

let qinglian = createNewFurnace('fire_qinglian');
qinglian = useItem(qinglian, 'item_shield');
assert(qinglian.shieldCharges === 2, '青莲地心火护炉罩应+2盾');
assert(qinglian.itemsUsed.item_shield === true, '用过应标记为已使用');
qinglian = useItem(qinglian, 'item_shield');
assert(qinglian.shieldCharges === 2, '重复使用同一道具不得再生效');

let yunluo = createNewFurnace('fire_yunluo');
yunluo = useItem(yunluo, 'item_star');
assert(yunluo.guardCharges === 2, '陨落心炎使用聚星散应立刻触发连保 2 火免炸');
assert(computeProbabilities(yunluo).explode === 0, '仙气护体期间炸炉率必须为 0');

// 2.5 校验 PRD 防早炸平滑曲线特性
const p20First = computePrdExplodeChance(0.2, 0);
const p20Second = computePrdExplodeChance(0.2, 1);
assert(p20First < 0.13 && p20Second > p20First, 'PRD 第 1 火应显著低于面板值并逐火递增');

// 3. 200 局模拟：检验 41 级封顶、数值合理性及节奏分布
let maxValSeen = 0;
let maxTierSeen = 1;
let divineCount = 0;
let immortalCount = 0;
let settled = 0;
let ruined = 0;

for (const f of FIRE_LIST) {
  for (let i = 0; i < 40; i++) {
    let st = createNewFurnace(f.id);
    for (let step = 0; step < 50; step++) {
      assert(st.tier <= MAX_TIER, `Tier must never exceed ${MAX_TIER}, got ${st.tier}`);
      if (st.tier > maxTierSeen) maxTierSeen = st.tier;
      const val = computeCurrentValue(st);
      if (val > maxValSeen) maxValSeen = val;
      assert(val <= 1000000, `Spirit stone value should stay <= 1,000,000, got ${val}`);

      if (st.phase === 'settled_success') {
        settled++;
        if (st.tier >= 22) divineCount++;
        else if (st.tier >= 14) immortalCount++;
        break;
      }
      if (st.phase === 'settled_ruined') {
        ruined++;
        break;
      }
      if (!st.itemsUsed.item_star && st.tier >= 10 && st.guardCharges === 0) {
        st = useItem(st, 'item_star');
      }
      if (!st.itemsUsed.item_luck && st.tier >= 14 && st.guardCharges === 0) {
        st = useItem(st, 'item_luck');
      }
      if (!st.itemsUsed.item_shield && st.shieldCharges === 0 && st.tier >= 16) {
        st = useItem(st, 'item_shield');
      }
      if (st.tier >= 22 && st.guardCharges === 0 && Math.random() < 0.25) {
        st = harvestPill(st);
      } else {
        st = fireFurnace(st);
      }
    }
  }
}

console.log(
  `41-Tier 5-Grade Engine PASSED! maxTier=${getTierLabel(maxTierSeen)}, maxVal=${maxValSeen}, settled=${settled} (divine=${divineCount}, immortal=${immortalCount}), ruined=${ruined}`
);
