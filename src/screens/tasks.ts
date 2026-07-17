// ============================================================
// 任务界面: 每日任务 / 成就任务 双标签 + 进度 + 领取
// ============================================================
import { Task } from '../types';
import { getDailyTasks, getAchievements, getTaskProgress, isTaskComplete, isTaskClaimed, claimTask } from '../systems/tasks';
import { el, div } from '../ui/dom';
import { toast } from '../ui/feedback';
import { store } from '../state/store';

let tab: 'daily' | 'achievement' = 'daily';

export function renderTasks(): HTMLElement {
  const root = div('screen tasks-screen');

  // 标签切换
  const tabs = el('div', { class: 'task-tabs' });
  tabs.appendChild(tabBtn('每日任务', 'daily'));
  tabs.appendChild(tabBtn('成就任务', 'achievement'));
  root.appendChild(tabs);

  const list = el('div', { class: 'task-list' });
  // 可领取(完成且未领)的任务置顶;领取后自动落回原位(稳定排序保留原顺序)
  const tasks = (tab === 'daily' ? getDailyTasks() : getAchievements()).slice();
  tasks.sort((a, b) => {
    const ca = isTaskComplete(a) && !isTaskClaimed(a) ? 0 : 1;
    const cb = isTaskComplete(b) && !isTaskClaimed(b) ? 0 : 1;
    return ca - cb;
  });
  for (const t of tasks) {
    list.appendChild(renderTaskItem(t));
  }
  root.appendChild(list);

  if (tab === 'daily') {
    root.appendChild(el('div', { class: 'task-note', text: '📝 每日任务于每日 0:00 重置进度与奖励' }));
  }
  return root;
}

function tabBtn(label: string, key: 'daily' | 'achievement'): HTMLElement {
  const active = tab === key;
  const b = el('button', { class: `task-tab${active ? ' active' : ''}`, onclick: () => { tab = key; rerender(); } });
  b.appendChild(el('span', { text: label }));
  // 红点
  const tasks = key === 'daily' ? getDailyTasks() : getAchievements();
  const claimable = tasks.filter((t) => isTaskComplete(t) && !isTaskClaimed(t)).length;
  if (claimable > 0) b.appendChild(el('span', { class: 'tab-badge', text: String(claimable) }));
  return b;
}

function renderTaskItem(task: Task): HTMLElement {
  const prog = getTaskProgress(task);
  const complete = isTaskComplete(task);
  const claimed = isTaskClaimed(task);
  const pct = Math.min(100, (prog / task.goal) * 100);

  const item = el('div', { class: `task-item${complete ? ' complete' : ''}${claimed ? ' claimed' : ''}` });
  item.appendChild(el('div', { class: 'ti-head' },
    el('div', { class: 'ti-name', text: task.name }),
    renderRewardTag(task),
  ));
  item.appendChild(el('div', { class: 'ti-desc', text: task.desc }));
  const bar = el('div', { class: 'ti-bar' }, el('div', { class: 'ti-fill', style: { width: `${pct}%` } }));
  item.appendChild(el('div', { class: 'ti-progress' },
    bar,
    el('span', { class: 'ti-count', text: `${Math.min(prog, task.goal)} / ${task.goal}` }),
  ));

  let action: HTMLButtonElement;
  if (claimed) {
    action = el('button', { class: 'btn btn-ghost ti-btn', text: '已领取' }) as HTMLButtonElement;
    action.disabled = true;
  } else if (complete) {
    action = el('button', { class: 'btn btn-primary ti-btn pulse', text: '领取奖励', onclick: () => {
      const r = claimTask(task);
      if (r.ok) { toast(`已领取:${r.effect}`, 'success'); rerender(); store.emit(); }
      else toast(r.reason || '领取失败', 'error');
    } }) as HTMLButtonElement;
  } else {
    action = el('button', { class: 'btn btn-ghost ti-btn', text: '未完成' }) as HTMLButtonElement;
    action.disabled = true;
  }
  item.appendChild(action);
  return item;
}

function renderRewardTag(task: Task): HTMLElement {
  const r = task.reward;
  const parts: string[] = [];
  if (r.gold) parts.push(`💰${r.gold}`);
  if (r.diamonds) parts.push(`💎${r.diamonds}`);
  if (r.expPotion) parts.push(`🧪${r.expPotion}`);
  if (r.gems) parts.push(`💠${r.gems}`);
  return el('span', { class: 'ti-reward', text: parts.join('  ') });
}

function rerender() {
  const screen = document.querySelector('.tasks-screen') as HTMLElement | null;
  if (!screen) return;
  screen.replaceWith(renderTasks());
}
