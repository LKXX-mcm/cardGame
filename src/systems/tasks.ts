// ============================================================
// 任务系统: 进度计算 / 完成判定 / 领取奖励
// ============================================================
import { Task } from '../types';
import { DAILY_TASKS, ACHIEVEMENTS } from '../data/taskData';
import { store } from '../state/store';
import { MAX_LEVEL, MAX_STARS } from '../config';
import { getCard } from '../data/cardData';

/** 计算任务当前进度(部分成就指标由状态实时派生) */
export function getTaskProgress(task: Task): number {
  const cards = store.state.ownedCards;
  switch (task.metric) {
    case 'ownedUnique':
      return cards.length;
    case 'ownedEpicPlus':
      return cards.filter((c) => getCard(c.templateId).tier >= 4).length;
    case 'ownedGR':
      return cards.filter((c) => getCard(c.templateId).tier >= 7).length;
    case 'maxLevelCards':
      return cards.filter((c) => c.level >= MAX_LEVEL).length;
    case 'star6Cards':
      return cards.filter((c) => c.stars >= MAX_STARS).length;
    case 'totalGoldEarned':
      return Math.max(store.getMetric('totalGoldEarned'), store.state.gold);
    case 'highestChapter':
      return store.state.highestChapter;
    default:
      // dailyBattle / dailyGacha / dailyLevelUp / dailyEquip / dailyStarUp / totalGacha / totalBattle
      return store.getMetric(task.metric);
  }
}

export function isTaskComplete(task: Task): boolean {
  return getTaskProgress(task) >= task.goal;
}

export function isTaskClaimed(task: Task): boolean {
  if (task.type === 'daily') {
    return !!store.state.claimedTasks[task.id];
  }
  return store.state.claimedAchievements.includes(task.id);
}

export function claimTask(task: Task): { ok: boolean; reason?: string; effect?: string } {
  if (isTaskClaimed(task)) return { ok: false, reason: '已领取' };
  if (!isTaskComplete(task)) return { ok: false, reason: '未完成' };

  const r = task.reward;
  let parts: string[] = [];
  if (r.gold) { store.state.gold += r.gold; parts.push(`金币 +${r.gold}`); }
  if (r.diamonds) { store.state.diamonds += r.diamonds; parts.push(`钻石 +${r.diamonds}`); }
  if (r.expPotion) { store.state.expPotion += r.expPotion; parts.push(`经验药水 +${r.expPotion}`); }
  if (r.gems) { store.state.gems += r.gems; parts.push(`宝石 +${r.gems}`); }

  if (task.type === 'daily') {
    store.state.claimedTasks[task.id] = 1;
  } else {
    store.state.claimedAchievements.push(task.id);
  }
  store.commit();
  return { ok: true, effect: parts.join('、') };
}

export function getDailyTasks(): Task[] {
  return DAILY_TASKS;
}

export function getAchievements(): Task[] {
  return ACHIEVEMENTS;
}

/** 计算今日每日任务完成数 / 可领取数(用于主界面红点) */
export function dailySummary() {
  const tasks = getDailyTasks();
  let completable = 0;
  let claimable = 0;
  for (const t of tasks) {
    if (isTaskComplete(t)) completable++;
    if (isTaskComplete(t) && !isTaskClaimed(t)) claimable++;
  }
  return { total: tasks.length, completable, claimable };
}

export function achievementSummary() {
  const tasks = getAchievements();
  let done = 0;
  let claimable = 0;
  for (const t of tasks) {
    if (isTaskClaimed(t)) done++;
    if (isTaskComplete(t) && !isTaskClaimed(t)) claimable++;
  }
  return { total: tasks.length, done, claimable };
}
