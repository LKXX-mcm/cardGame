// ============================================================
// 全局可调参数
// ============================================================
import { Tier } from './types';

export const SAVE_KEY = 'card_ascension_save_v1';
export const GAME_VERSION = 1;

export const MAX_LEVEL = 60;
export const MAX_STARS = 6;
export const TEAM_SIZE = 5;

// 每星属性加成
export const STAR_BONUS = [0, 0, 0.12, 0.28, 0.48, 0.72, 1.0]; // index: 星数

// 升到下一级所需经验(随等级递增)
export function expToNext(level: number): number {
  return Math.round(60 * Math.pow(1.06, level));
}

// 升星所需碎片(按当前星数)
export const STARUP_SHARDS = [0, 0, 10, 20, 40, 80, 0];

// 升星所需钻石/宝石
export const STARUP_COST = [0, 0, 50, 120, 300, 800, 0]; // 宝石

// 抽卡价格
export const GACHA_COST = {
  single: { diamonds: 120 },
  ten: { diamonds: 1080 },
};

// 抽卡保底(每 N 抽必出 SSR+)
export const PITY_SSR = 10;
export const PITY_HIGHER = 90; // 每 90 抽必出 UR+(硬保底)

// 体力
export const STAMINA_MAX = 120;
export const STAMINA_REGEN_SEC = 5 * 60; // 每 5 分钟回 1 点

// 升级技能消耗(宝石)
export function skillUpgradeCost(level: number): number {
  return 20 + level * 15;
}
export const MAX_SKILL_LEVEL = 5;

// 装备强化
export function equipUpgradeCost(level: number): { gold: number } {
  return { gold: 50 + level * 30 };
}
export const MAX_EQUIP_LEVEL = 15;
export const EQUIP_LEVEL_BONUS = 0.15; // 每级 +15% 主属性

// 各阶级抽卡出率(在 cardData 中定义,这里引用)
export const STARTING_GOLD = 3000;
export const STARTING_DIAMONDS = 1200;
export const STARTING_EXP_POTION = 1000;
export const STARTING_GEMS = 200;

// 等级属性成长(每级提升)
export const LEVEL_GROWTH = 0.035; // 每级 +3.5% 基础属性

// 新手赠送卡
export const STARTER_CARD_TIER = 2 as Tier;
