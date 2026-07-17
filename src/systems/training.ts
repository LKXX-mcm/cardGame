// ============================================================
// 养成系统: 升级 / 升星 / 升技能
// ============================================================
import { store } from '../state/store';
import { expToNext, STARUP_SHARDS, STARUP_COST, MAX_LEVEL, MAX_STARS, MAX_SKILL_LEVEL, skillUpgradeCost } from '../config';
import { computeStats } from './stats';
import { getCard } from '../data/cardData';

export type TrainResult = { ok: boolean; reason?: string; effect?: string };

/** 投喂经验药水 */
export function feedExp(uid: string, potions: number): TrainResult {
  const card = store.getCard(uid);
  if (!card) return { ok: false, reason: '角色不存在' };
  if (card.level >= MAX_LEVEL) return { ok: false, reason: '已达满级' };
  if (potions <= 0) return { ok: false, reason: '数量无效' };
  if (store.state.expPotion < potions) return { ok: false, reason: '经验药水不足' };

  store.state.expPotion -= potions;
  let remain = potions;
  let levelsGained = 0;
  while (remain > 0 && card.level < MAX_LEVEL) {
    const need = expToNext(card.level) - card.exp;
    if (remain >= need) {
      remain -= need;
      card.exp = 0;
      card.level += 1;
      levelsGained++;
    } else {
      card.exp += remain;
      remain = 0;
    }
  }
  if (card.level >= MAX_LEVEL) card.exp = 0;

  if (levelsGained > 0) {
    store.addMetric('dailyLevelUp', levelsGained);
    const s = computeStats(card);
    return { ok: true, effect: `升级 +${levelsGained}(Lv.${card.level}),战力 ${s.power}` };
  }
  store.commit();
  return { ok: true, effect: `获得 ${potions} 经验` };
}

/** 一键升到满级(消耗足够药水) */
export function feedExpToMax(uid: string): TrainResult {
  const card = store.getCard(uid);
  if (!card) return { ok: false, reason: '角色不存在' };
  if (card.level >= MAX_LEVEL) return { ok: false, reason: '已达满级' };
  // 计算所需总经验
  let need = 0;
  let lvl = card.level;
  let exp = card.exp;
  while (lvl < MAX_LEVEL) {
    const n = expToNext(lvl) - exp;
    need += n;
    lvl++;
    exp = 0;
  }
  const use = Math.min(need, store.state.expPotion);
  if (use <= 0) return { ok: false, reason: '经验药水不足' };
  return feedExp(uid, use);
}

/** 升星 */
export function starUp(uid: string): TrainResult {
  const card = store.getCard(uid);
  if (!card) return { ok: false, reason: '角色不存在' };
  if (card.stars >= MAX_STARS) return { ok: false, reason: '已达满星' };
  const needShards = STARUP_SHARDS[card.stars + 1];
  const needGems = STARUP_COST[card.stars + 1];
  if (card.shards < needShards) return { ok: false, reason: `碎片不足(需 ${needShards})` };
  if (store.state.gems < needGems) return { ok: false, reason: `宝石不足(需 ${needGems})` };

  card.shards -= needShards;
  store.state.gems -= needGems;
  card.stars += 1;
  store.addMetric('dailyStarUp', 1);
  const tpl = getCard(card.templateId);
  const s = computeStats(card);
  store.commit();
  return { ok: true, effect: `${tpl.name} 升至 ${card.stars}★,战力 ${s.power}` };
}

/** 升级技能 */
export function upgradeSkill(uid: string): TrainResult {
  const card = store.getCard(uid);
  if (!card) return { ok: false, reason: '角色不存在' };
  if (card.skillLevel >= MAX_SKILL_LEVEL) return { ok: false, reason: '技能已满级' };
  const cost = skillUpgradeCost(card.skillLevel);
  if (store.state.gems < cost) return { ok: false, reason: `宝石不足(需 ${cost})` };
  store.state.gems -= cost;
  card.skillLevel += 1;
  store.addMetric('dailyStarUp', 1);
  const tpl = getCard(card.templateId);
  store.commit();
  return { ok: true, effect: `${tpl.skill.name} 升至 Lv.${card.skillLevel}` };
}
