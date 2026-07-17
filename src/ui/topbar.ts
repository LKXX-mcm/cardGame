// ============================================================
// 顶部资源栏: 金币 / 钻石 / 经验药水 / 宝石 / 体力
// ============================================================
import { store } from '../state/store';
import { el } from './dom';
import { STAMINA_REGEN_SEC } from '../config';

function fmt(n: number): string {
  if (n >= 100000) return (n / 10000).toFixed(1) + 'w';
  if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return String(n);
}

export function renderTopBar(): HTMLElement {
  const s = store.state;
  const bar = el('div', { class: 'topbar' });

  bar.appendChild(resourceChip('💰', fmt(s.gold), 'gold'));
  bar.appendChild(resourceChip('💎', fmt(s.diamonds), 'diamond'));
  bar.appendChild(resourceChip('🧪', fmt(s.expPotion), 'potion'));
  bar.appendChild(resourceChip('💠', fmt(s.gems), 'gem'));

  // 体力(含恢复倒计时)
  const staminaText = s.stamina >= s.staminaMax ? `${s.stamina}/${s.staminaMax}` : `${s.stamina}/${s.staminaMax}`;
  const staminaChip = el('div', { class: 'res-chip stamina' },
    el('span', { class: 'res-icon', text: '⚡' }),
    el('div', { class: 'res-stack' },
      el('span', { class: 'res-val', text: staminaText }),
      el('span', { class: 'res-sub', id: 'stamina-sub' }),
    ),
  );
  updateStaminaSub(staminaChip.querySelector('#stamina-sub')!);
  bar.appendChild(staminaChip);

  return bar;
}

function resourceChip(icon: string, val: string, cls: string): HTMLElement {
  return el('div', { class: `res-chip ${cls}` },
    el('span', { class: 'res-icon', text: icon }),
    el('span', { class: 'res-val', text: val }),
  );
}

export function updateStaminaSub(node: HTMLElement) {
  const s = store.state;
  if (s.stamina >= s.staminaMax) {
    node.textContent = '已回满';
    node.classList.add('full');
    return;
  }
  node.classList.remove('full');
  const now = Date.now();
  const elapsed = now - s.lastStaminaTick;
  const SEC = STAMINA_REGEN_SEC;
  const remain = SEC - Math.floor(elapsed / 1000) % SEC;
  const m = Math.floor(remain / 60);
  const sec = remain % 60;
  node.textContent = `${m}:${String(sec).padStart(2, '0')} +1`;
}
