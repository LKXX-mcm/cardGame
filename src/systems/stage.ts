// ============================================================
// 副本系统: 体力消耗 / 进入战斗 / 结算奖励
// ============================================================
import { Stage, OwnedCard, BattleUnit } from '../types';
import { store } from '../state/store';
import { getStage } from '../data/stageData';
import { expToNext, MAX_LEVEL } from '../config';
import { dropEquip } from './equipment';
import { buildPlayerUnit, buildEnemyUnit, runBattle, BattleLog } from './battle';
import { getCard } from '../data/cardData';

export interface BattleReward {
  gold: number;
  expPotion: number;
  diamonds: number;
  drops: string[]; // equip templateIds
  teamExp: { uid: string; gained: number }[];
  leveledUp: { uid: string; name: string; to: number }[];
}

export function canEnterStage(stage: Stage): { ok: boolean; reason?: string } {
  if (store.state.stamina < stage.cost) return { ok: false, reason: '体力不足' };
  return { ok: true };
}

export function buildBattleContext(stageId: string, teamUids: string[]): { stage: Stage; playerUnits: BattleUnit[]; enemyUnits: BattleUnit[] } | { error: string } {
  const stage = getStage(stageId);
  if (!stage) return { error: '关卡不存在' };
  const cards = teamUids.map((uid) => store.getCard(uid)).filter(Boolean) as OwnedCard[];
  if (cards.length === 0) return { error: '队伍中没有角色' };
  const playerUnits = cards.map(buildPlayerUnit);
  const enemyUnits = stage.enemies.map(buildEnemyUnit);
  return { stage, playerUnits, enemyUnits };
}

/** 结算:发奖、扣体力、记录进度 */
export function settleBattle(stage: Stage, log: BattleLog, teamUids: string[]): BattleReward & { win: boolean } {
  const win = log.result === 'win';
  // 扣体力(无论胜负)
  store.state.stamina = Math.max(0, store.state.stamina - stage.cost);

  const reward: BattleReward = { gold: 0, expPotion: 0, diamonds: 0, drops: [], teamExp: [], leveledUp: [] };

  if (!win) {
    // 失败给少量金币安慰
    store.state.gold += Math.round(stage.rewards.gold * 0.1);
    reward.gold = Math.round(stage.rewards.gold * 0.1);
    store.addMetric('totalBattle', 1);
    store.addMetric('dailyBattle', 1);
    store.commit();
    return { ...reward, win: false };
  }

  // 胜利奖励
  store.state.gold += stage.rewards.gold;
  store.state.expPotion += stage.rewards.exp;
  store.state.diamonds += stage.rewards.diamonds || 0;
  store.addMetric('totalGoldEarned', stage.rewards.gold);
  reward.gold = stage.rewards.gold;
  reward.expPotion = stage.rewards.exp;
  reward.diamonds = stage.rewards.diamonds || 0;

  // 团队经验:把副本经验的 50% 直接喂给队伍角色
  const teamExp = Math.round(stage.rewards.exp * 0.5);
  const cards = teamUids.map((uid) => store.getCard(uid)).filter(Boolean) as OwnedCard[];
  const share = cards.length > 0 ? Math.floor(teamExp / cards.length) : 0;
  for (const card of cards) {
    let gained = 0;
    let remain = share;
    while (remain > 0 && card.level < MAX_LEVEL) {
      const need = expToNext(card.level) - card.exp;
      if (remain >= need) {
        remain -= need;
        card.exp = 0;
        card.level += 1;
        gained += need;
      } else {
        card.exp += remain;
        gained += remain;
        remain = 0;
      }
    }
    reward.teamExp.push({ uid: card.uid, gained });
    const beforeMax = card.level === MAX_LEVEL;
    if (card.level >= MAX_LEVEL) card.exp = 0;
    // 记录满级成就
    const tpl = getCard(card.templateId);
    if (beforeMax || card.level >= MAX_LEVEL) {
      reward.leveledUp.push({ uid: card.uid, name: tpl.name, to: card.level });
    }
  }

  // 装备掉落
  const dropTable = stage.rewards.dropTable || [];
  const totalWeight = dropTable.reduce((s, d) => s + d.weight, 0);
  if (totalWeight > 0 && Math.random() < 0.7) {
    let r = Math.random() * totalWeight;
    for (const d of dropTable) {
      r -= d.weight;
      if (r <= 0) {
        const eid = dropEquip(d.tier);
        if (eid) {
          reward.drops.push(eid);
        }
        break;
      }
    }
  }
  // Boss 关必掉一件
  if (stage.enemies.some((e) => e.isBoss)) {
    const bestTier = dropTable.sort((a, b) => b.tier - a.tier)[0];
    if (bestTier) {
      const eid = dropEquip(bestTier.tier);
      if (eid) reward.drops.push(eid);
    }
  }

  // 进度记录
  store.state.stageProgress[stage.id] = true;
  if (stage.index >= 6 && stage.chapter >= store.state.highestChapter) {
    store.state.highestChapter = Math.min(15, Math.max(store.state.highestChapter, stage.chapter + (stage.index >= 6 ? 1 : 0)));
  }
  // 通关该章最后一关则推进章节
  if (stage.index >= 6) {
    store.state.highestChapter = Math.max(store.state.highestChapter, Math.min(15, stage.chapter + 1));
  } else {
    store.state.highestChapter = Math.max(store.state.highestChapter, stage.chapter);
  }

  store.addMetric('totalBattle', 1);
  store.addMetric('dailyBattle', 1);
  store.commit();
  return { ...reward, win: true };
}
