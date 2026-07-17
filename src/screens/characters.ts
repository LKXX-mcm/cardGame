// ============================================================
// 角色界面: 队伍编排 / 筛选排序 / 卡牌网格 / 进入养成
// ============================================================
import { store } from '../state/store';
import { getAllCards, getCard, TIER_META, ELEMENT_META } from '../data/cardData';
import { computeStats } from '../systems/stats';
import { TEAM_SIZE } from '../config';
import { Tier, Element } from '../types';
import { el, div, clear } from '../ui/dom';
import { renderCard } from '../ui/card';
import { openCharacterDetail } from './characterDetail';

type SortKey = 'power' | 'level' | 'tier';
let filterTier: Tier | 0 = 0;
let filterElement: Element | 0 = 0;
let sortBy: SortKey = 'power';

export function renderCharacters(): HTMLElement {
  const s = store.state;
  const root = div('screen characters-screen');

  // 队伍栏
  const teamBar = el('div', { class: 'panel team-bar' });
  teamBar.appendChild(el('div', { class: 'panel-head' },
    el('h2', { text: '⚔️ 出战队伍' }),
    el('span', { class: 'panel-hint', text: `点击下方角色进入养成,详情内可上阵/下阵(${s.team.length}/${TEAM_SIZE})` }),
  ));
  const slots = el('div', { class: 'team-slots' });
  for (let i = 0; i < TEAM_SIZE; i++) {
    const uid = s.team[i];
    if (uid) {
      const c = store.getCard(uid)!;
      const tpl = getCard(c.templateId);
      const chip = el('div', { class: 'team-chip', onclick: () => openCharacterDetail(uid, () => store.emit()) },
        el('span', { class: 'tc-emoji', text: tpl.emoji }),
        el('span', { class: 'tc-name', text: tpl.name }),
        el('button', { class: 'tc-remove', text: '✕', onclick: (e) => { e.stopPropagation(); removeFromTeam(uid); } }),
      );
      slots.appendChild(chip);
    } else {
      slots.appendChild(el('div', { class: 'team-chip empty', text: '空位' }));
    }
  }
  teamBar.appendChild(slots);
  root.appendChild(teamBar);

  // 筛选器
  const filterBar = el('div', { class: 'filter-bar' });
  filterBar.appendChild(el('span', { class: 'filter-label', text: '阶级' }));
  filterBar.appendChild(filterBtn('全部', () => { filterTier = 0; rerender(); }, filterTier === 0));
  for (let t = 1; t <= 7; t++) {
    const meta = TIER_META[t as 1];
    filterBar.appendChild(filterBtn(meta.short, () => { filterTier = t as Tier; rerender(); }, filterTier === t, meta.color));
  }
  filterBar.appendChild(el('span', { class: 'filter-label', text: '元素' }));
  filterBar.appendChild(filterBtn('全部', () => { filterElement = 0; rerender(); }, filterElement === 0));
  (['fire', 'water', 'wind', 'thunder', 'earth', 'light', 'dark'] as Element[]).forEach((e) => {
    filterBar.appendChild(filterBtn(ELEMENT_META[e].emoji, () => { filterElement = e; rerender(); }, filterElement === e));
  });
  filterBar.appendChild(el('span', { class: 'filter-label', text: '排序' }));
  filterBar.appendChild(filterBtn('战力', () => { sortBy = 'power'; rerender(); }, sortBy === 'power'));
  filterBar.appendChild(filterBtn('等级', () => { sortBy = 'level'; rerender(); }, sortBy === 'level'));
  filterBar.appendChild(filterBtn('阶级', () => { sortBy = 'tier'; rerender(); }, sortBy === 'tier'));
  root.appendChild(filterBar);

  // 卡牌网格
  const owned = s.ownedCards.slice();
  const filtered = owned
    .filter((c) => !filterTier || getCard(c.templateId).tier === filterTier)
    .filter((c) => !filterElement || getCard(c.templateId).element === filterElement)
    .sort((a, b) => {
      if (sortBy === 'level') return b.level - a.level;
      if (sortBy === 'tier') return getCard(b.templateId).tier - getCard(a.templateId).tier || b.level - a.level;
      return computeStats(b).power - computeStats(a).power;
    });

  const grid = el('div', { class: 'card-grid' });
  if (filtered.length === 0) {
    grid.appendChild(el('div', { class: 'empty-hint', text: '没有符合条件的角色,去抽卡吧!' }));
  }
  for (const card of filtered) {
    const tpl = getCard(card.templateId);
    const inTeam = s.team.includes(card.uid);
    const cardEl = renderCard(tpl, { owned: card, showPower: true, onClick: () => openCharacterDetail(card.uid, () => store.emit()) });
    if (inTeam) cardEl.classList.add('card-in-team');
    cardEl.appendChild(el('div', { class: 'card-deploy-mark', text: inTeam ? '⚔️ 出战' : '' }));
    grid.appendChild(cardEl);
  }
  root.appendChild(grid);

  root.appendChild(el('div', { class: 'screen-footer', text: `共 ${owned.length} 名角色` }));
  return root;
}

function filterBtn(label: string, onclick: () => void, active: boolean, color?: string): HTMLElement {
  const b = el('button', {
    class: `filter-btn${active ? ' active' : ''}`,
    text: label,
    onclick,
  });
  if (color) b.style.setProperty('--c', color);
  return b;
}

function removeFromTeam(uid: string) {
  store.state.team = store.state.team.filter((u) => u !== uid);
  store.commit();
}

// 局部重渲染(筛选/排序变化时,不触发整屏)
function rerender() {
  const screen = document.querySelector('.characters-screen');
  if (!screen) return;
  const parent = screen.parentElement!;
  const fresh = renderCharacters();
  // 保留滚动位置
  const scrollTop = (screen as HTMLElement).scrollTop;
  parent.replaceChild(fresh, screen);
  // 由于 characters-screen 不滚动(外层滚动),无需恢复
}
