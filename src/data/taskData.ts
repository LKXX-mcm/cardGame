// ============================================================
// 任务数据: 每日任务 + 成就任务
// ============================================================
import { Task } from '../types';

export const DAILY_TASKS: Task[] = [
  { id: 'd_battle3', type: 'daily', name: '每日征战', desc: '完成 3 次副本战斗', goal: 3, metric: 'dailyBattle', reward: { gold: 500, diamonds: 30 } },
  { id: 'd_gacha1', type: 'daily', name: '每日祈愿', desc: '进行 1 次抽卡', goal: 1, metric: 'dailyGacha', reward: { diamonds: 20, expPotion: 200 } },
  { id: 'd_levelup2', type: 'daily', name: '每日修行', desc: '升级角色 2 次', goal: 2, metric: 'dailyLevelUp', reward: { gold: 300, gems: 20 } },
  { id: 'd_equip1', type: 'daily', name: '装备整理', desc: '更换或强化 1 件装备', goal: 1, metric: 'dailyEquip', reward: { gold: 300, expPotion: 150 } },
  { id: 'd_starup', type: 'daily', name: '强化突破', desc: '提升任意角色星级或升技能 1 次', goal: 1, metric: 'dailyStarUp', reward: { diamonds: 30, gems: 30 } },
];

export const ACHIEVEMENTS: Task[] = [
  { id: 'a_own10', type: 'achievement', name: '小有家底', desc: '收集 10 张不同的角色卡', goal: 10, metric: 'ownedUnique', reward: { diamonds: 100 } },
  { id: 'a_own30', type: 'achievement', name: '藏卡丰富', desc: '收集 30 张不同的角色卡', goal: 30, metric: 'ownedUnique', reward: { diamonds: 200, gems: 100 } },
  { id: 'a_own100', type: 'achievement', name: '收藏大家', desc: '收集 100 张不同的角色卡', goal: 100, metric: 'ownedUnique', reward: { diamonds: 400, gems: 200 } },
  { id: 'a_own376', type: 'achievement', name: '图鉴大师', desc: '收集全部 376 张角色卡', goal: 376, metric: 'ownedUnique', reward: { diamonds: 2000, gems: 1000 } },
  { id: 'a_ssr1', type: 'achievement', name: '初见神光', desc: '获得 1 张史诗(SSR)及以上角色', goal: 1, metric: 'ownedEpicPlus', reward: { diamonds: 150 } },
  { id: 'a_gr1', type: 'achievement', name: '创世降临', desc: '获得 1 张创世(GR)角色', goal: 1, metric: 'ownedGR', reward: { diamonds: 800, gems: 800 } },
  { id: 'a_stage_ch3', type: 'achievement', name: '初出茅庐', desc: '通关第 3 章', goal: 3, metric: 'highestChapter', reward: { diamonds: 100, expPotion: 500 } },
  { id: 'a_stage_ch5', type: 'achievement', name: '身经百战', desc: '通关第 5 章', goal: 5, metric: 'highestChapter', reward: { diamonds: 200, gems: 200 } },
  { id: 'a_stage_ch10', type: 'achievement', name: '横扫千军', desc: '通关第 10 章', goal: 10, metric: 'highestChapter', reward: { diamonds: 500, gems: 500 } },
  { id: 'a_gacha50', type: 'achievement', name: '抽卡达人', desc: '累计抽卡 50 次', goal: 50, metric: 'totalGacha', reward: { diamonds: 200, gold: 5000 } },
  { id: 'a_gacha300', type: 'achievement', name: '祈愿狂魔', desc: '累计抽卡 300 次', goal: 300, metric: 'totalGacha', reward: { diamonds: 1000, gems: 500 } },
  { id: 'a_battle100', type: 'achievement', name: '百战不殆', desc: '累计完成 100 次战斗', goal: 100, metric: 'totalBattle', reward: { gold: 10000, gems: 300 } },
  { id: 'a_maxlevel', type: 'achievement', name: '登峰造极', desc: '将任意角色升至满级', goal: 1, metric: 'maxLevelCards', reward: { diamonds: 300, gems: 300 } },
  { id: 'a_star6', type: 'achievement', name: '群星璀璨', desc: '将任意角色升至 6 星', goal: 1, metric: 'star6Cards', reward: { diamonds: 500, gems: 500 } },
  { id: 'a_gold', type: 'achievement', name: '富甲一方', desc: '累计金币达到 50000', goal: 50000, metric: 'totalGoldEarned', reward: { diamonds: 200 } },
];

export const ALL_TASKS: Task[] = [...DAILY_TASKS, ...ACHIEVEMENTS];
