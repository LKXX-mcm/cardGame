// ============================================================
// 副本数据: 多章节 × 多关卡(程序化生成,随章节递增难度)
// ============================================================
import { Stage, EnemyUnit, Element, Tier } from '../types';

export const CHAPTER_NAMES = [
  '新手村', '青竹林', '落霞谷', '黑风寨', '幽冥河', '昆仑墟', '雷泽', '火焰山',
  '水晶宫', '天牢', '魔界深渊', '混沌海', '九重天', '虚空裂隙', '洪荒古境',
];

const ENEMY_NAMES: Record<Element, [string, string][]> = {
  fire: [['火灵', '🔥'], ['烈焰魔', '👹'], ['赤炎兽', '🦁']],
  water: [['水鬼', '👻'], ['冰魔', '🧊'], ['深渊鱼人', '🐟']],
  wind: [['风妖', '🌪️'], ['飞刃魔', '🗡️'], ['云中鹤', '🦅']],
  thunder: [['雷精', '⚡'], ['雷鸟', '🦅'], ['电母', '👹']],
  earth: [['石魔', '🗿'], ['岩巨人', '🦿'], ['地龙', '🐉']],
  light: [['光明天使', '😇'], ['圣灵', '✨'], ['神官', '🧙']],
  dark: [['暗影', '🌑'], ['亡灵', '💀'], ['魅魔', '😈']],
};

const BOSS_NAMES = ['妖王', '魔尊', '凶兽', '鬼帝', '神将', '魔龙', '妖圣', '古神', '邪神', '混沌魔神'];

function rng(seed: number) {
  // 简单确定性随机(基于种子)
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const ELEMENTS: Element[] = ['fire', 'water', 'wind', 'thunder', 'earth', 'light', 'dark'];

function makeEnemy(seed: number, chapter: number, scale: number, isBoss: boolean): EnemyUnit {
  const r = rng(seed);
  const el = ELEMENTS[Math.floor(r() * ELEMENTS.length)];
  const pool = ENEMY_NAMES[el];
  const [name, emoji] = pool[Math.floor(r() * pool.length)];
  const tierScale = 1 + chapter * 0.35 + scale * 0.15;
  const hpMul = isBoss ? 4.5 : 1;
  const atkMul = isBoss ? 2.2 : 1;
  return {
    name: isBoss ? `${name}${BOSS_NAMES[(chapter + Math.floor(r() * 10)) % BOSS_NAMES.length]}` : name,
    emoji: isBoss ? '👑' : emoji,
    element: el,
    hp: Math.round((400 + chapter * 220) * tierScale * hpMul),
    atk: Math.round((55 + chapter * 38) * tierScale * atkMul),
    def: Math.round((28 + chapter * 20) * tierScale * (isBoss ? 1.6 : 1)),
    spd: Math.round(55 + chapter * 3 + (isBoss ? 5 : 0)),
    isBoss,
  };
}

let _stages: Stage[] | null = null;

export function getAllStages(): Stage[] {
  if (_stages) return _stages;
  const result: Stage[] = [];
  const STAGES_PER_CHAPTER = 6;
  const TOTAL_CHAPTERS = CHAPTER_NAMES.length;
  for (let ch = 1; ch <= TOTAL_CHAPTERS; ch++) {
    for (let st = 1; st <= STAGES_PER_CHAPTER; st++) {
      const isBoss = st === STAGES_PER_CHAPTER;
      const seed = ch * 1000 + st;
      const enemyCount = isBoss ? 1 : Math.min(3, 1 + Math.floor(st / 2));
      const enemies: EnemyUnit[] = [];
      for (let i = 0; i < enemyCount; i++) {
        enemies.push(makeEnemy(seed + i * 7, ch, i + st, false));
      }
      if (isBoss) {
        enemies.push(makeEnemy(seed + 99, ch, st, true));
      }
      const chapterName = CHAPTER_NAMES[ch - 1];
      result.push({
        id: `stage_${ch}_${st}`,
        chapter: ch,
        index: st,
        name: `${chapterName} ${st}-${st}`,
        desc: isBoss ? `${chapterName} 的守护者苏醒了,小心应战!` : `深入${chapterName},清除沿途的妖魔。`,
        cost: 6 + Math.floor(ch / 3),
        enemies,
        recommendPower: Math.round((600 + ch * 420 + st * 120)),
        rewards: {
          gold: 80 + ch * 60 + st * 20,
          exp: 50 + ch * 40 + st * 15,
          diamonds: isBoss ? 20 + ch * 5 : 0,
          dropTable: [
            { tier: Math.min(7, 1 + Math.floor(ch / 2.5)) as Tier, weight: 50 },
            { tier: Math.min(7, 2 + Math.floor(ch / 2.5)) as Tier, weight: 30 },
            { tier: Math.min(7, Math.max(3, 3 + Math.floor((ch - 2) / 2))) as Tier, weight: isBoss ? 20 : 0 },
          ],
        },
      });
    }
  }
  _stages = result;
  return result;
}

export function getStage(id: string): Stage | undefined {
  return getAllStages().find((s) => s.id === id);
}

/** 获取下一关:同章下一关;若是 Boss 关(最后一关)则进入下一章第 1 关;无则 null */
export function getNextStage(stage: Stage): Stage | null {
  if (stage.index < STAGES_PER_CHAPTER) {
    return getStage(`stage_${stage.chapter}_${stage.index + 1}`) ?? null;
  }
  if (stage.chapter < TOTAL_CHAPTERS_COUNT) {
    return getStage(`stage_${stage.chapter + 1}_1`) ?? null;
  }
  return null;
}

export const TOTAL_CHAPTERS_COUNT = CHAPTER_NAMES.length;
export const STAGES_PER_CHAPTER = 6;
