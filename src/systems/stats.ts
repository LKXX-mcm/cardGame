// ============================================================
// 角色属性计算: 基础 + 等级成长 + 星级 + 装备 + 技能
// ============================================================
import { OwnedCard } from '../types';
import { getCard } from '../data/cardData';
import { getEquip } from '../data/equipData';
import { STAR_BONUS, LEVEL_GROWTH, EQUIP_LEVEL_BONUS, MAX_LEVEL } from '../config';
import { store } from '../state/store';

export interface EffectiveStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  power: number;
  skillPower: number; // 技能倍率(含技能等级加成)
}

export function computeStats(card: OwnedCard): EffectiveStats {
  const tpl = getCard(card.templateId);
  const lvlMul = 1 + LEVEL_GROWTH * (card.level - 1);
  const starMul = 1 + STAR_BONUS[Math.min(card.stars, 6)];
  let hp = tpl.base.hp * lvlMul * starMul;
  let atk = tpl.base.atk * lvlMul * starMul;
  let def = tpl.base.def * lvlMul * starMul;
  let spd = tpl.base.spd * starMul + (card.level - 1) * 0.3;

  // 装备加成
  for (const slot of Object.keys(card.equips) as (keyof typeof card.equips)[]) {
    const euid = card.equips[slot];
    if (!euid) continue;
    const eq = store.state.ownedEquips.find((e) => e.uid === euid);
    if (!eq) continue;
    const etpl = getEquip(eq.templateId);
    if (!etpl) continue;
    const eMul = 1 + eq.level * EQUIP_LEVEL_BONUS;
    hp += etpl.bonus.hp * eMul;
    atk += etpl.bonus.atk * eMul;
    def += etpl.bonus.def * eMul;
    spd += etpl.bonus.spd * eMul;
  }

  hp = Math.round(hp);
  atk = Math.round(atk);
  def = Math.round(def);
  spd = Math.round(spd);

  // 技能倍率随技能等级提升(每级 +8%)
  const skillPower = Math.round(tpl.skill.power * (1 + (card.skillLevel - 1) * 0.08));
  const power = Math.round(hp * 0.08 + atk * 1.6 + def * 1.4 + spd * 1.2);

  return { hp, atk, def, spd, power, skillPower };
}

/** 升级消耗的经验药水(从当前等级升到 targetLevel) */
export function expNeededForLevels(from: number, to: number): number {
  let total = 0;
  for (let l = from; l < to; l++) {
    total += Math.round(60 * Math.pow(1.06, l));
  }
  return total;
}

export function isMaxLevel(card: OwnedCard): boolean {
  return card.level >= MAX_LEVEL;
}
