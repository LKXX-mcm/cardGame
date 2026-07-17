// ============================================================
// 抽卡界面: 祈愿池 / 保底 / 单抽与十连 / 结果展示
// ============================================================
import { store } from '../state/store';
import { drawCards, canAfford, GachaResult } from '../systems/gacha';
import { getCard, TIER_META, GACHA_RATES } from '../data/cardData';
import { GACHA_COST, PITY_SSR, PITY_HIGHER } from '../config';
import { Tier } from '../types';
import { el, div } from '../ui/dom';
import { renderCard } from '../ui/card';
import { showModal, toast } from '../ui/feedback';

export function renderGacha(): HTMLElement {
  const root = div('screen gacha-screen');

  // 祈愿池横幅
  const banner = el('div', { class: 'gacha-banner' });
  banner.appendChild(el('div', { class: 'gb-orbs' }));
  banner.appendChild(el('div', { class: 'gb-content' },
    el('div', { class: 'gb-title', text: '✨ 星辰祈愿 ✨' }),
    el('div', { class: 'gb-desc', text: '汇聚七阶英灵,创世之神亦将降临' }),
  ));
  root.appendChild(banner);

  // 保底进度
  const pity = store.state.pity.normal;
  const pityBox = el('div', { class: 'pity-box' });
  pityBox.appendChild(el('div', { class: 'pity-line' },
    el('span', { text: `🔥 软保底 (SSR+)` }),
    el('span', { class: 'pity-val', text: `${pity % PITY_SSR}/${PITY_SSR}` }),
  ));
  pityBox.appendChild(el('div', { class: 'pity-line' },
    el('span', { text: `⚡ 硬保底 (UR+)` }),
    el('span', { class: 'pity-val', text: `${pity}/${PITY_HIGHER}` }),
  ));
  root.appendChild(pityBox);

  // 抽卡按钮
  const drawArea = el('div', { class: 'draw-area' });
  const afford1 = canAfford(1);
  const afford10 = canAfford(10);
  drawArea.appendChild(drawButton('单次祈愿', `💎 ${GACHA_COST.single.diamonds}`, false, afford1, () => doDraw(1)));
  drawArea.appendChild(drawButton('十连祈愿', `💎 ${GACHA_COST.ten.diamonds}\n(省120💎)`, true, afford10, () => doDraw(10)));
  root.appendChild(drawArea);

  // 概率表
  const rateBox = el('details', { class: 'rate-box' });
  rateBox.appendChild(el('summary', { text: '📊 出现概率' }));
  const rateGrid = el('div', { class: 'rate-grid' });
  for (let t = 7; t >= 1; t--) {
    const meta = TIER_META[t as Tier];
    rateGrid.appendChild(el('div', { class: 'rate-item', style: { '--c': meta.color } },
      el('span', { class: 'ri-name', text: `${meta.short} ${meta.name}` }),
      el('span', { class: 'ri-rate', text: `${GACHA_RATES[t as Tier]}%` }),
    ));
  }
  rateBox.appendChild(rateGrid);
  rateBox.appendChild(el('div', { class: 'rate-note', text: '* 重复获得的角色将转化为升星碎片,满星后转化为宝石。' }));
  root.appendChild(rateBox);

  return root;
}

function drawButton(title: string, cost: string, featured: boolean, enabled: boolean, onclick: () => void): HTMLElement {
  const b = el('button', { class: `draw-btn${featured ? ' featured' : ''}`, onclick: enabled ? onclick : undefined });
  b.appendChild(el('div', { class: 'db-title', text: title }));
  b.appendChild(el('div', { class: 'db-cost', text: cost }));
  if (!enabled) b.classList.add('disabled');
  b.disabled = !enabled;
  return b;
}

function doDraw(count: number) {
  const res = drawCards(count);
  if (!res.ok) { toast(res.reason || '抽卡失败', 'error'); return; }
  showGachaResults(res.results);
}

function showGachaResults(results: GachaResult[]) {
  let modal: { close: () => void } | null = null;
  const wrap = div('gacha-result');
  const grid = el('div', { class: `gr-grid${results.length === 1 ? ' single' : ''}` });
  // 按阶级降序排
  const sorted = [...results].sort((a, b) => b.tier - a.tier);
  const hasHighTier = sorted.some((r) => r.tier >= 5);

  wrap.appendChild(el('div', { class: 'gr-banner', text: hasHighTier ? '🌟 神光降临! 🌟' : '祈愿结果' }));

  sorted.forEach((r, idx) => {
    const tpl = getCard(r.templateId);
    const cell = el('div', { class: `gr-cell tier-${r.tier}`, style: { '--tier-color': TIER_META[r.tier].color } });
    // 卡牌
    const card = renderCard(tpl, {});
    cell.appendChild(card);
    if (r.isNew) cell.appendChild(el('div', { class: 'gr-tag new', text: 'NEW' }));
    if (r.shardsGained > 0) cell.appendChild(el('div', { class: 'gr-tag shards', text: `🔷+${r.shardsGained}` }));
    if (r.gemsGained > 0) cell.appendChild(el('div', { class: 'gr-tag gems', text: `💠+${r.gemsGained}` }));
    grid.appendChild(cell);
  });

  wrap.appendChild(grid);

  const actions = el('div', { class: 'gr-actions' });
  const againBtn = el('button', { class: 'btn btn-primary', text: '再抽十连 💎1080', onclick: () => {
    if (canAfford(10)) { const res = drawCards(10); if (res.ok) { modal?.close(); setTimeout(() => showGachaResults(res.results), 200); } else toast('钻石不足', 'error'); }
  } });
  if (!canAfford(10)) { againBtn.disabled = true; againBtn.classList.add('disabled'); }
  actions.appendChild(againBtn);
  actions.appendChild(el('button', { class: 'btn btn-ghost', text: '确定', onclick: () => modal?.close() }));
  wrap.appendChild(actions);

  modal = showModal(wrap, { closable: true, wide: results.length >= 6 });
}
