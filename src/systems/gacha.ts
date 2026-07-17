// ============================================================
// 抽卡系统: 概率 / 保底 / 重复转化碎片
// ============================================================
import { Tier } from '../types';
import { getAllCards, GACHA_RATES, getCard } from '../data/cardData';
import { store, genUid } from '../state/store';
import { GACHA_COST, PITY_SSR, PITY_HIGHER } from '../config';

// 重复获得的碎片价值(按阶级)
const DUPE_SHARDS: Record<Tier, number> = { 1: 3, 2: 5, 3: 8, 4: 12, 5: 18, 6: 25, 7: 40 };

export interface GachaResult {
  templateId: string;
  name: string;
  emoji: string;
  tier: Tier;
  element: ReturnType<typeof getCard>['element'];
  isNew: boolean;
  shardsGained: number;
  gemsGained: number; // 满星溢出转化的宝石
}

/** 单次抽取(含保底) */
function rollOnce(): { tier: Tier; cardId: string } {
  const cards = getAllCards();
  const pity = store.state.pity.normal;
  let tier: Tier;

  // 硬保底:90 抽必出 UR(5) 及以上
  if (pity + 1 >= PITY_HIGHER) {
    tier = weightedTier(5);
  } else if (pity + 1 >= PITY_SSR && (pity + 1) % PITY_SSR === 0) {
    // 软保底:每 10 抽必出 SSR(4) 及以上
    tier = weightedTier(4);
  } else {
    tier = weightedTier(1);
  }

  // 该阶级下随机一张卡
  const pool = cards.filter((c) => c.tier === tier);
  const picked = pool[Math.floor(Math.random() * pool.length)];
  return { tier, cardId: picked.id };
}

function weightedTier(min: Tier): Tier {
  // 只考虑 >= min 的阶级,按概率抽取
  const entries = (Object.entries(GACHA_RATES) as unknown as [string, number][])
    .map(([k, v]) => [Number(k) as Tier, v] as [Tier, number])
    .filter(([t]) => t >= min);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let r = Math.random() * total;
  for (const [t, v] of entries) {
    r -= v;
    if (r <= 0) return t;
  }
  return min;
}

/** 执行抽卡(1 或 10 连) */
export function drawCards(count: number): { results: GachaResult[]; ok: boolean; reason?: string } {
  const cost = count === 10 ? GACHA_COST.ten.diamonds : GACHA_COST.single.diamonds * count;
  if (store.state.diamonds < cost) {
    return { results: [], ok: false, reason: '钻石不足' };
  }
  store.state.diamonds -= cost;

  const results: GachaResult[] = [];
  for (let i = 0; i < count; i++) {
    const { cardId } = rollOnce();
    const tpl = getCard(cardId);
    const existing = store.state.ownedCards.find((c) => c.templateId === cardId);

    let isNew = false;
    let shardsGained = 0;
    let gemsGained = 0;

    if (!existing) {
      // 新卡
      store.state.ownedCards.push({
        uid: genUid('card'),
        templateId: cardId,
        level: 1,
        exp: 0,
        stars: 1,
        shards: 0,
        equips: {},
        skillLevel: 1,
      });
      isNew = true;
    } else {
      // 重复 -> 碎片
      const shardValue = DUPE_SHARDS[tpl.tier];
      if (existing.stars >= 6) {
        // 满星:转化为宝石
        gemsGained = Math.round(shardValue * 1.5);
        store.state.gems += gemsGained;
      } else {
        existing.shards += shardValue;
        shardsGained = shardValue;
      }
    }

    // 保底计数
    store.state.pity.normal += 1;
    if (tpl.tier >= 5) {
      store.state.pity.normal = 0; // UR+ 重置
    } else if (tpl.tier >= 4 && store.state.pity.normal >= PITY_SSR) {
      store.state.pity.normal = store.state.pity.normal % PITY_SSR;
    }

    results.push({
      templateId: cardId,
      name: tpl.name,
      emoji: tpl.emoji,
      tier: tpl.tier,
      element: tpl.element,
      isNew,
      shardsGained,
      gemsGained,
    });
  }

  // 统计
  store.addMetric('totalGacha', count);
  store.addMetric('dailyGacha', count);
  store.commit();
  return { results, ok: true };
}

export function canAfford(count: number): boolean {
  const cost = count === 10 ? GACHA_COST.ten.diamonds : GACHA_COST.single.diamonds * count;
  return store.state.diamonds >= cost;
}
