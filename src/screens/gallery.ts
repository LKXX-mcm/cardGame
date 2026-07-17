// ============================================================
// 图鉴界面: 全部 376 张卡牌,已解锁展示,未解锁剪影
// ============================================================
import { store } from '../state/store';
import { getAllCards, TIER_META } from '../data/cardData';
import { Tier } from '../types';
import { el, div } from '../ui/dom';
import { renderCard } from '../ui/card';

let filterTier: Tier | 0 = 0;

export function renderGallery(): HTMLElement {
  const root = div('screen gallery-screen');

  const ownedIds = new Set(store.state.ownedCards.map((c) => c.templateId));
  const all = getAllCards();
  const total = all.length;
  const owned = all.filter((c) => ownedIds.has(c.id)).length;

  const head = el('div', { class: 'panel' });
  head.appendChild(el('div', { class: 'panel-head' }, el('h2', { text: `📖 图鉴 ${owned}/${total}` })));
  head.appendChild(el('div', { class: 'gallery-filter' }));
  const filterRow = head.querySelector('.gallery-filter')!;
  filterRow.appendChild(filterBtn('全部', () => { filterTier = 0; rerender(); }, filterTier === 0));
  for (let t = 1; t <= 7; t++) {
    const meta = TIER_META[t as Tier];
    const cnt = all.filter((c) => c.tier === t).length;
    const got = all.filter((c) => c.tier === t && ownedIds.has(c.id)).length;
    filterRow.appendChild(filterBtn(`${meta.short} ${got}/${cnt}`, () => { filterTier = t as Tier; rerender(); }, filterTier === t, meta.color));
  }
  root.appendChild(head);

  const grid = el('div', { class: 'card-grid gallery-grid' });
  const shown = all.filter((c) => !filterTier || c.tier === filterTier).sort((a, b) => b.tier - a.tier);
  for (const tpl of shown) {
    const isOwned = ownedIds.has(tpl.id);
    grid.appendChild(renderCard(tpl, { locked: !isOwned }));
  }
  root.appendChild(grid);

  return root;
}

function filterBtn(label: string, onclick: () => void, active: boolean, color?: string): HTMLElement {
  const b = el('button', { class: `filter-btn${active ? ' active' : ''}`, text: label, onclick });
  if (color) b.style.setProperty('--c', color);
  return b;
}

function rerender() {
  const screen = document.querySelector('.gallery-screen') as HTMLElement | null;
  if (!screen) return;
  screen.replaceWith(renderGallery());
}
