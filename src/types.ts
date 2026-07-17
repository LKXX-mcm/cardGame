// ============================================================
// 核心类型定义
// ============================================================

/** 阶级(稀有度): 7 个等级 */
export enum Tier {
  N = 1, // 凡品
  R = 2, // 良品
  SR = 3, // 稀有
  SSR = 4, // 史诗
  UR = 5, // 传说
  LR = 6, // 神话
  GR = 7, // 创世
}

/** 元素属性 */
export type Element = 'fire' | 'water' | 'wind' | 'thunder' | 'earth' | 'light' | 'dark';

/** 装备部位 */
export type EquipSlot = 'weapon' | 'helmet' | 'armor' | 'boots' | 'accessory';

/** 角色定位 */
export type Role = 'attacker' | 'defender' | 'support' | 'mage';

/** 技能效果类型(决定战斗中的实际行为) */
export type SkillType =
  | 'single' // 普通单体
  | 'pierce' // 无视防御
  | 'aoe' // 全体
  | 'lifesteal' // 吸血
  | 'execute' // 斩杀(低血量翻倍)
  | 'multi' // 多段
  | 'shield' // 加防护盾
  | 'debuff' // 削弱攻击
  | 'heal_team'; // 群体治疗

/** 角色静态定义(卡牌模板) */
export interface CardTemplate {
  id: string;
  name: string;
  title: string; // 称号
  tier: Tier;
  element: Element;
  role: Role;
  emoji: string; // 头像
  color: string; // 主题色
  base: { hp: number; atk: number; def: number; spd: number };
  skill: {
    name: string;
    desc: string;
    power: number; // 倍率 百分比
    cost: number;
    type: SkillType; // 战斗效果类型
    unique?: boolean; // UR/LR/GR 独有技能
  };
  lore: string;
}

/** 玩家持有的角色实例 */
export interface OwnedCard {
  uid: string; // 实例唯一 id
  templateId: string;
  level: number;
  exp: number;
  stars: number; // 1-6 星
  shards: number; // 升星碎片(重复获得转化)
  equips: Partial<Record<EquipSlot, string>>; // slot -> equip instance uid
  skillLevel: number;
}

/** 装备静态定义 */
export interface EquipTemplate {
  id: string;
  name: string;
  slot: EquipSlot;
  tier: Tier;
  emoji: string;
  bonus: { hp: number; atk: number; def: number; spd: number };
  setBonusName?: string;
}

/** 玩家持有的装备实例 */
export interface OwnedEquip {
  uid: string;
  templateId: string;
  level: number;
}

/** 副本关卡敌人 */
export interface EnemyUnit {
  name: string;
  emoji: string;
  element: Element;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  isBoss?: boolean;
}

/** 副本关卡 */
export interface Stage {
  id: string;
  chapter: number;
  index: number;
  name: string;
  desc: string;
  cost: number; // 体力消耗
  enemies: EnemyUnit[];
  rewards: { gold: number; exp: number; diamonds?: number; dropTable?: { tier: Tier; weight: number }[] };
  recommendPower: number;
}

/** 任务 */
export interface Task {
  id: string;
  type: 'daily' | 'achievement';
  name: string;
  desc: string;
  goal: number;
  metric: string; // 关联的统计指标 key
  reward: { gold?: number; diamonds?: number; expPotion?: number; gems?: number };
}

/** 玩家进度 */
export interface PlayerState {
  version: number;
  createdAt: number;
  gold: number;
  diamonds: number;
  expPotion: number; // 经验药水
  gems: number; // 通用养成货币(突破/升技能)
  stamina: number;
  staminaMax: number;
  lastStaminaTick: number;
  lastDailyReset: number;
  ownedCards: OwnedCard[];
  ownedEquips: OwnedEquip[];
  team: string[]; // 上阵角色 uid (最多 5)
  stageProgress: Record<string, boolean>; // stageId -> 是否通关
  highestChapter: number;
  metrics: Record<string, number>; // 统计指标(成就/每日用)
  claimedTasks: Record<string, number>; // taskId -> 已领取次数(每日任务标记)
  dailyTaskProgress: Record<string, number>; // 每日任务进度快照
  claimedAchievements: string[];
  pity: { normal: number; premium: number }; // 保底计数
  settings: { music: boolean; sfx: boolean };
}

/** 战斗单位(运行时) */
export interface BattleUnit {
  uid: string;
  templateId: string;
  name: string;
  emoji: string;
  element: Element;
  side: 'player' | 'enemy';
  level: number;
  stars: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  skillPower: number;
  skillName: string;
  skillType: SkillType;
  energy: number; // 0-100 技能能量
  alive: boolean;
  isBoss?: boolean;
}
