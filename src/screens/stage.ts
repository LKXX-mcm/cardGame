// ============================================================
// 副本界面: 章节选择 / 关卡列表 / 锁定 / 队伍预览 / 进入战斗
// ============================================================
import { store } from '../state/store';
import { getAllStages, TOTAL_CHAPTERS_COUNT, STAGES_PER_CHAPTER, CHAPTER_NAMES } from '../data/stageData';
import { computeStats } from '../systems/stats';
import { Stage } from '../types';
import { el, div } from '../ui/dom';
import { renderCardByUid } from '../ui/card';
import { launchBattle } from './battle';
import { navigate } from '../app';
import { toast } from '../ui/feedback';

let selectedChapter = 1;

export function renderStage(): HTMLElement {
  const s = store.state;
  if (selectedChapter > s.highestChapter) selectedChapter = s.highestChapter;

  const root = div('screen stage-screen');

  // 章节选择条
  const chapterBar = el('div', { class: 'chapter-bar' });
  for (let ch = 1; ch <= TOTAL_CHAPTERS_COUNT; ch++) {
    const open = ch <= s.highestChapter;
    const cleared = ch < s.highestChapter;
    const chip = el('button', {
      class: `chapter-chip${selectedChapter === ch ? ' active' : ''}${!open ? ' locked' : ''}${cleared ? ' cleared' : ''}`,
      onclick: open ? () => { selectedChapter = ch; rerender(); } : undefined,
    },
      el('span', { class: 'cc-num', text: `第${ch}章` }),
      el('span', { class: 'cc-name', text: CHAPTER_NAMES[ch - 1] }),
      !open ? el('span', { class: 'cc-lock', text: '🔒' }) : null as any,
    );
    chapterBar.appendChild(chip);
  }
  root.appendChild(chapterBar);

  // 关卡列表
  const stages = getAllStages().filter((st) => st.chapter === selectedChapter);
  const stageList = el('div', { class: 'stage-list' });
  for (const stage of stages) {
    stageList.appendChild(renderStageItem(stage));
  }
  root.appendChild(stageList);

  // 队伍预览
  const teamBox = el('div', { class: 'panel team-preview' });
  teamBox.appendChild(el('div', { class: 'panel-head' },
    el('h2', { text: '⚔️ 出战队伍' }),
    el('span', { class: 'panel-hint', text: `总战力 ${teamPower()}` }),
  ));
  const teamGrid = el('div', { class: 'team-grid compact' });
  const teamUids = s.team.filter((uid) => store.getCard(uid));
  if (teamUids.length === 0) {
    teamGrid.appendChild(el('div', { class: 'empty-hint', text: '队伍为空,请先在角色界面编队' }));
  }
  for (const uid of teamUids) {
    const c = renderCardByUid(uid, { compact: true });
    if (c) teamGrid.appendChild(c);
  }
  teamBox.appendChild(teamGrid);
  teamBox.appendChild(el('button', { class: 'btn btn-secondary full', text: '管理队伍', onclick: () => navigate('characters') }));
  root.appendChild(teamBox);

  return root;
}

function teamPower(): number {
  return store.state.team.reduce((sum, uid) => {
    const c = store.getCard(uid);
    return sum + (c ? computeStats(c).power : 0);
  }, 0);
}

function isStageOpen(stage: Stage): boolean {
  const s = store.state;
  if (stage.chapter > s.highestChapter) return false;
  if (stage.chapter < s.highestChapter) return true;
  // 当前章节:第 1 关开放;其余需上一关通关或自己已通关
  if (stage.index === 1) return true;
  if (s.stageProgress[stage.id]) return true;
  const prev = getAllStages().find((x) => x.chapter === stage.chapter && x.index === stage.index - 1);
  return !!prev && !!s.stageProgress[prev.id];
}

function renderStageItem(stage: Stage): HTMLElement {
  const s = store.state;
  const open = isStageOpen(stage);
  const cleared = !!s.stageProgress[stage.id];
  const isBoss = stage.index === STAGES_PER_CHAPTER;
  const item = el('div', { class: `stage-item${isBoss ? ' boss' : ''}${!open ? ' locked' : ''}${cleared ? ' cleared' : ''}` });

  item.appendChild(el('div', { class: 'si-head' },
    el('div', { class: 'si-title-wrap' },
      el('span', { class: 'si-icon', text: isBoss ? '👑' : cleared ? '✅' : open ? '⚔️' : '🔒' }),
      el('div', { class: 'si-titles' },
        el('div', { class: 'si-name', text: stage.name }),
        el('div', { class: 'si-desc', text: stage.desc }),
      ),
    ),
    el('div', { class: 'si-recommend', text: `推荐战力 ${stage.recommendPower}` }),
  ));

  // 敌人预览
  const enemyRow = el('div', { class: 'si-enemies' });
  for (const e of stage.enemies) {
    enemyRow.appendChild(el('div', { class: 'si-enemy', title: `${e.name} · HP${e.hp}` },
      el('span', { class: 'se-emoji', text: e.emoji }),
    ));
  }
  item.appendChild(enemyRow);

  // 奖励预览
  const rewardRow = el('div', { class: 'si-rewards' });
  rewardRow.appendChild(rewardChip('💰', stage.rewards.gold));
  rewardRow.appendChild(rewardChip('🧪', stage.rewards.exp));
  if (stage.rewards.diamonds) rewardRow.appendChild(rewardChip('💎', stage.rewards.diamonds));
  rewardRow.appendChild(el('span', { class: 'si-cost', text: `⚡${stage.cost}` }));
  item.appendChild(rewardRow);

  if (open) {
    item.appendChild(el('button', { class: `btn ${isBoss ? 'btn-primary' : 'btn-secondary'} full`, text: cleared ? '再次挑战' : '进入战斗', onclick: () => tryEnter(stage) }));
  } else {
    item.appendChild(el('div', { class: 'si-locked', text: '🔒 通关前一关解锁' }));
  }

  return item;
}

function rewardChip(icon: string, val: number): HTMLElement {
  return el('span', { class: 'reward-chip', text: `${icon}${val}` });
}

function tryEnter(stage: Stage) {
  const s = store.state;
  if (s.team.filter((uid) => store.getCard(uid)).length === 0) { toast('请先在角色界面组建队伍', 'error'); return; }
  if (s.stamina < stage.cost) { toast('体力不足', 'error'); return; }
  launchBattle(stage.id, s.team.slice());
}

function rerender() {
  const screen = document.querySelector('.stage-screen') as HTMLElement | null;
  if (!screen) return;
  const fresh = renderStage();
  screen.replaceWith(fresh);
}
