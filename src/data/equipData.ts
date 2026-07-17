// ============================================================
// 装备数据: 5 部位 × 多阶级
// ============================================================
import { EquipTemplate, EquipSlot, Tier } from '../types';

export const SLOT_META: Record<EquipSlot, { name: string; emoji: string }> = {
  weapon: { name: '武器', emoji: '⚔️' },
  helmet: { name: '头盔', emoji: '⛑️' },
  armor: { name: '护甲', emoji: '🥋' },
  boots: { name: '靴子', emoji: '🥾' },
  accessory: { name: '饰品', emoji: '💍' },
};

// 各部位的主属性偏向
const SLOT_BIAS: Record<EquipSlot, (t: number) => { hp: number; atk: number; def: number; spd: number }> = {
  weapon: (t) => ({ hp: 0, atk: Math.round(60 * t), def: 0, spd: 0 }),
  helmet: (t) => ({ hp: Math.round(120 * t), atk: 0, def: Math.round(20 * t), spd: 0 }),
  armor: (t) => ({ hp: Math.round(160 * t), atk: 0, def: Math.round(50 * t), spd: 0 }),
  boots: (t) => ({ hp: Math.round(40 * t), atk: 0, def: 0, spd: Math.round(14 * t) }),
  accessory: (t) => ({ hp: Math.round(60 * t), atk: Math.round(35 * t), def: Math.round(15 * t), spd: Math.round(6 * t) }),
};

const NAME_PARTS: Record<EquipSlot, { pre: string[]; base: string[] }> = {
  weapon: { pre: ['烈焰', '寒冰', '雷霆', '破军', '诛仙', '轩辕', '盘古'], base: ['长剑', '宝刀', '神枪', '法杖', '战斧', '弓矢'] },
  helmet: { pre: ['玄铁', '紫金', '龙骨', '凤翎', '麒麟', '太虚'], base: ['战盔', '法冠', '兜鍪', '羽帽', '鬼面'] },
  armor: { pre: ['玄武', '朱雀', '青龙', '白虎', '九幽', '天罡'], base: ['战甲', '法袍', '重铠', '锦衣', '灵衫'] },
  boots: { pre: ['疾风', '踏浪', '凌云', '追星', '踏雪', '御风'], base: ['战靴', '云履', '草鞋', '长靴', '芒鞋'] },
  accessory: { pre: ['轮回', '造化', '混沌', '永恒', '命运', '星辉'], base: ['项链', '戒指', '玉佩', '护符', '手镯'] },
};

let _equips: EquipTemplate[] | null = null;

export function getAllEquips(): EquipTemplate[] {
  if (_equips) return _equips;
  const result: EquipTemplate[] = [];
  const slots: EquipSlot[] = ['weapon', 'helmet', 'armor', 'boots', 'accessory'];
  // 每个部位在每个阶级下生成 2~3 件,共覆盖 T2~T7(T1 不出装备)
  slots.forEach((slot) => {
    for (let tier = 2 as Tier; tier <= 7; tier++) {
      const parts = NAME_PARTS[slot];
      const count = tier >= 5 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const pre = parts.pre[(tier + i) % parts.pre.length];
        const base = parts.base[(slot.charCodeAt(0) + i) % parts.base.length];
        result.push({
          id: `e${slot[0]}${tier}_${i}`,
          name: `${pre}${base}`,
          slot,
          tier: tier as Tier,
          emoji: SLOT_META[slot].emoji,
          bonus: SLOT_BIAS[slot](tier),
        });
      }
    }
  });
  _equips = result;
  return result;
}

export function getEquip(id: string): EquipTemplate | undefined {
  return getAllEquips().find((e) => e.id === id);
}
