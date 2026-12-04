import type { ItemConfig, ItemId } from '../types';

/** 极简 3 种一次性道具：超短明确数值标签，绝不截断 */
export const ITEMS: Record<ItemId, ItemConfig> = {
  item_shield: {
    id: 'item_shield',
    name: '护炉罩',
    icon: 'shield',
    shortDesc: '免炸 ×1',
    detail: '套上灵气保护罩，抵挡 1 次炸炉。',
    color: '#7c3aed',
    bgLight: '#ede9fe',
  },
  item_luck: {
    id: 'item_luck',
    name: '好运符',
    icon: 'luck',
    shortDesc: '成功 +25%',
    detail: '本火直接提升 25% 成功率。',
    color: '#15803d',
    bgLight: '#dcfce7',
  },
  item_star: {
    id: 'item_star',
    name: '聚星散',
    icon: 'star',
    shortDesc: '集星 +2',
    detail: '立刻点亮 2 颗幸运星，加速触发仙气护体。',
    color: '#b45309',
    bgLight: '#fef3c7',
  },
};

export const ITEM_LIST: ItemConfig[] = [ITEMS.item_shield, ITEMS.item_luck, ITEMS.item_star];
