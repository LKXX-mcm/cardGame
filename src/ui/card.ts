// ============================================================
// 卡牌视觉组件: 头像 / 阶级框 / 星级 / 属性 / 战力
// ============================================================
import { CardTemplate, OwnedCard } from '../types';
import { TIER_META, ELEMENT_META, ROLE_META, getCard } from '../data/cardData';
import { computeStats } from '../systems/stats';
import { el, div } from './dom';
import { createArt } from './art';

export interface CardOpts {
  owned?: OwnedCard; // 若为拥有的实例,显示等级/星级/战力
  locked?: boolean; // 图鉴未解锁 -> 瘦剪影
  onClick?: () => void;
  compact?: boolean; // 紧凑模式(更小)
  showPower?: boolean;
}

export function renderCard(template: CardTemplate, opts: CardOpts = {}): HTMLElement {
  const meta = TIER_META[template.tier];
  const emeta = ELEMENT_META[template.element];
  const rmeta = ROLE_META[template.role];
  const card = el('div', {
    class: `card tier-${template.tier}${opts.onClick ? ' card-clickable' : ''}${opts.compact ? ' card-compact' : ''}${opts.locked ? ' card-locked' : ''}`,
    onclick: opts.onClick,
    style: { '--tier-color': meta.color, '--tier-glow': meta.glow, '--tier-border': meta.border, '--tier-bg': meta.bg },
  });

  // 上半:头像区
  const frame = el('div', { class: 'card-frame', style: { background: meta.bg } });
  if (opts.locked) {
    frame.appendChild(el('div', { class: 'card-avatar locked-avatar', text: '❔' }));
  } else {
    const avatar = el('div', { class: 'card-avatar' });
    avatar.appendChild(createArt(template.id, template.emoji, emeta.color));
    frame.appendChild(avatar);
  }

  // 阶级徽章
  frame.appendChild(el('div', { class: 'card-tier-badge', text: meta.short }));
  // 元素角标
  frame.appendChild(el('div', { class: 'card-element-badge', text: emeta.emoji, title: emeta.name }));
  // 角色定位角标
  frame.appendChild(el('div', { class: 'card-role-badge', text: rmeta.emoji, title: rmeta.name }));

  // 星级(仅已拥有)
  if (opts.owned && !opts.locked) {
    const stars = el('div', { class: 'card-stars' });
    const s = opts.owned.stars;
    for (let i = 0; i < 6; i++) {
      stars.appendChild(el('span', { class: i < s ? 'star-on' : 'star-off', text: '★' }));
    }
    frame.appendChild(stars);
  }

  card.appendChild(frame);

  // 下半:信息区
  if (!opts.locked) {
    const info = el('div', { class: 'card-info' });
    info.appendChild(el('div', { class: 'card-name', text: template.name }));
    const metaLine = el('div', { class: 'card-meta' });
    if (opts.owned) {
      metaLine.appendChild(el('span', { class: 'cm-level', text: `Lv.${opts.owned.level}` }));
    }
    metaLine.appendChild(el('span', { class: 'cm-element', text: `${emeta.emoji}${emeta.name}`, style: { color: emeta.color } }));
    metaLine.appendChild(el('span', { class: 'cm-role', text: rmeta.name }));
    info.appendChild(metaLine);

    if (opts.showPower && opts.owned) {
      const stats = computeStats(opts.owned);
      info.appendChild(el('div', { class: 'card-power', text: `战力 ${stats.power}` }));
    }
    card.appendChild(info);
  } else {
    const info = el('div', { class: 'card-info' });
    info.appendChild(el('div', { class: 'card-name card-name-locked', text: '未解锁' }));
    card.appendChild(info);
  }

  return card;
}

/** 渲染单个角色的详细数值条(用于详情面板) */
export function renderStatBar(label: string, value: number, color: string): HTMLElement {
  return el('div', { class: 'stat-row' },
    el('span', { class: 'stat-label', text: label }),
    el('span', { class: 'stat-value', text: String(value), style: { color } }),
  );
}

export function renderCardByUid(uid: string, opts: CardOpts = {}): HTMLElement | null {
  const owned = store_getCard(uid);
  if (!owned) return null;
  return renderCard(getCard(owned.templateId), { ...opts, owned });
}

// 避免循环依赖: 直接引用 store
import { store } from '../state/store';
function store_getCard(uid: string) {
  return store.getCard(uid);
}
