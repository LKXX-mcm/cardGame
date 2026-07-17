// ============================================================
// 装备系统: 装备/卸下/强化/掉落
// ============================================================
import { Tier, EquipSlot } from '../types';
import { getAllEquips, getEquip, SLOT_META } from '../data/equipData';
import { store, genUid } from '../state/store';
import { equipUpgradeCost, MAX_EQUIP_LEVEL } from '../config';

export type EquipResult = { ok: boolean; reason?: string; effect?: string };

/** 给某角色装备某件装备实例 */
export function equipCard(cardUid: string, equipUid: string): EquipResult {
  const card = store.getCard(cardUid);
  if (!card) return { ok: false, reason: '角色不存在' };
  const eq = store.state.ownedEquips.find((e) => e.uid === equipUid);
  if (!eq) return { ok: false, reason: '装备不存在' };
  const tpl = getEquip(eq.templateId);
  if (!tpl) return { ok: false, reason: '装备数据错误' };

  // 该装备若已被其他角色装备,先卸下
  for (const c of store.state.ownedCards) {
    for (const slot of Object.keys(c.equips) as EquipSlot[]) {
      if (c.equips[slot] === equipUid) {
        delete c.equips[slot];
      }
    }
  }
  card.equips[tpl.slot] = equipUid;
  store.addMetric('dailyEquip', 1);
  store.commit();
  return { ok: true, effect: `装备 ${tpl.name}` };
}

export function unequip(cardUid: string, slot: EquipSlot): EquipResult {
  const card = store.getCard(cardUid);
  if (!card) return { ok: false, reason: '角色不存在' };
  if (!card.equips[slot]) return { ok: false, reason: '该部位未装备' };
  delete card.equips[slot];
  store.commit();
  return { ok: true, effect: '已卸下' };
}

/** 强化装备 */
export function upgradeEquip(equipUid: string): EquipResult {
  const eq = store.state.ownedEquips.find((e) => e.uid === equipUid);
  if (!eq) return { ok: false, reason: '装备不存在' };
  if (eq.level >= MAX_EQUIP_LEVEL) return { ok: false, reason: '装备已满级' };
  const cost = equipUpgradeCost(eq.level);
  if (store.state.gold < cost.gold) return { ok: false, reason: `金币不足(需 ${cost.gold})` };
  store.state.gold -= cost.gold;
  eq.level += 1;
  store.addMetric('dailyEquip', 1);
  store.commit();
  return { ok: true, effect: `强化至 +${eq.level}` };
}

/** 副本掉落:按阶级随机生成一件装备 */
export function dropEquip(tier: Tier): string | null {
  const pool = getAllEquips().filter((e) => e.tier === tier);
  if (pool.length === 0) {
    // 降级找最近的
    for (let t = tier; t >= 2; t--) {
      const p = getAllEquips().filter((e) => e.tier === t);
      if (p.length) {
        const picked = p[Math.floor(Math.random() * p.length)];
        return addEquipInstance(picked.id);
      }
    }
    return null;
  }
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return addEquipInstance(picked.id);
}

function addEquipInstance(templateId: string): string {
  const uid = genUid('eq');
  store.state.ownedEquips.push({ uid, templateId, level: 1 });
  return uid;
}

/** 列出某部位的库存装备(按阶级降序) */
export function listEquipsBySlot(slot: EquipSlot) {
  return store.state.ownedEquips
    .map((e) => ({ inst: e, tpl: getEquip(e.templateId)! }))
    .filter((x) => x.tpl && x.tpl.slot === slot)
    .sort((a, b) => b.tpl.tier - a.tpl.tier || b.inst.level - a.inst.level);
}

/** 某装备是否被任一角色使用 */
export function equipOwner(equipUid: string): string | null {
  for (const c of store.state.ownedCards) {
    for (const slot of Object.keys(c.equips) as EquipSlot[]) {
      if (c.equips[slot] === equipUid) return c.uid;
    }
  }
  return null;
}

export { SLOT_META };
