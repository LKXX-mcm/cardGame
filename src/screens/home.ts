// ============================================================
// 主界面: 队伍展示 / 快捷入口 / 收藏进度 / 每日概览
// ============================================================
import { store } from '../state/store';
import { getAllCards, TIER_META } from '../data/cardData';
import { computeStats } from '../systems/stats';
import { dailySummary } from '../systems/tasks';
import { TEAM_SIZE } from '../config';
import { el, div } from '../ui/dom';
import { renderCardByUid } from '../ui/card';
import { navigate } from '../app';
import { toast } from '../ui/feedback';

export function renderHome(): HTMLElement {
  const s = store.state;
  const root = div('screen home-screen');

  // 标题区
  const hero = el('div', { class: 'home-hero' });
  hero.appendChild(el('div', { class: 'home-title', text: '星辰契约' }));
  hero.appendChild(el('div', { class: 'home-subtitle', text: '收集 · 养成 · 征战洪荒' }));
  root.appendChild(hero);

  // 队伍展示
  const teamBox = el('div', { class: 'panel' });
  teamBox.appendChild(el('div', { class: 'panel-head' },
    el('h2', { text: '⚔️ 我的队伍' }),
    el('span', { class: 'panel-hint', text: `战力 ${teamPower()}` }),
  ));
  const teamGrid = el('div', { class: 'team-grid' });
  for (let i = 0; i < TEAM_SIZE; i++) {
    const uid = s.team[i];
    if (uid) {
      const card = renderCardByUid(uid, { showPower: true, onClick: () => navigate('characters') });
      if (card) teamGrid.appendChild(card);
    } else {
      teamGrid.appendChild(el('div', { class: 'team-slot-empty', text: '＋', onclick: () => navigate('characters') }));
    }
  }
  teamBox.appendChild(teamGrid);
  teamBox.appendChild(el('div', { class: 'panel-foot' },
    el('button', { class: 'btn btn-secondary', text: '编排队伍', onclick: () => navigate('characters') }),
  ));
  root.appendChild(teamBox);

  // 快捷入口
  const quick = el('div', { class: 'quick-grid' });
  quick.appendChild(quickCard('🎲', '祈愿抽卡', '召唤强力伙伴', () => navigate('gacha'), 'gacha-cta'));
  quick.appendChild(quickCard('🗺️', '征战副本', '探索章节获取资源', () => navigate('stage'), 'stage-cta'));
  quick.appendChild(quickCard('📜', '任务成就', '领取丰厚奖励', () => navigate('tasks'), 'task-cta'));
  root.appendChild(quick);

  // 双栏:收藏进度 + 每日任务
  const row = el('div', { class: 'home-row' });

  // 收藏进度(按阶级)
  const collectBox = el('div', { class: 'panel' });
  collectBox.appendChild(el('div', { class: 'panel-head' }, el('h2', { text: '📖 卡牌收藏' })));
  const ownedIds = new Set(s.ownedCards.map((c) => c.templateId));
  const totalUnique = getAllCards().length;
  collectBox.appendChild(el('div', { class: 'collect-summary', text: `已收集 ${ownedIds.size} / ${totalUnique}` }));
  const tierBars = el('div', { class: 'tier-bars' });
  for (let t = 1; t <= 7; t++) {
    const all = getAllCards().filter((c) => c.tier === t);
    const got = all.filter((c) => ownedIds.has(c.id)).length;
    const pct = Math.round((got / all.length) * 100);
    const meta = TIER_META[t as 1];
    tierBars.appendChild(el('div', { class: 'tier-bar', style: { '--c': meta.color } },
      el('span', { class: 'tb-name', text: `${meta.short} ${meta.name}` }),
      el('div', { class: 'tb-track' }, el('div', { class: 'tb-fill', style: { width: `${pct}%` } })),
      el('span', { class: 'tb-count', text: `${got}/${all.length}` }),
    ));
  }
  collectBox.appendChild(tierBars);
  collectBox.appendChild(el('button', { class: 'btn btn-ghost full', text: '查看图鉴 →', onclick: () => navigate('gallery') }));
  row.appendChild(collectBox);

  // 每日任务概览
  const ds = dailySummary();
  const dailyBox = el('div', { class: 'panel' });
  dailyBox.appendChild(el('div', { class: 'panel-head' }, el('h2', { text: '📋 今日任务' })));
  dailyBox.appendChild(el('div', { class: 'daily-progress', text: `已完成 ${ds.completable} / ${ds.total}` }));
  if (ds.claimable > 0) {
    dailyBox.appendChild(el('div', { class: 'daily-claimable', text: `🎁 有 ${ds.claimable} 个奖励可领取!` }));
  }
  dailyBox.appendChild(el('button', { class: 'btn btn-primary full', text: '前往任务', onclick: () => navigate('tasks') }));
  row.appendChild(dailyBox);

  root.appendChild(row);

  // 开发者/存档操作
  const tools = el('div', { class: 'home-tools' });
  tools.appendChild(el('button', { class: 'btn btn-ghost', text: '🎁 测试赠送(钻石+5000)', onclick: () => {
    store.state.diamonds += 5000;
    store.commit();
    toast('已赠送 5000 钻石', 'success');
  } }));
  tools.appendChild(el('button', { class: 'btn btn-ghost danger', text: '重置存档', onclick: () => {
    if (confirm('确定重置存档?所有进度将清空!')) {
      store.reset();
      toast('存档已重置', 'success');
      navigate('home');
    }
  } }));
  root.appendChild(tools);

  return root;
}

function teamPower(): number {
  return store.state.team.reduce((sum, uid) => {
    const c = store.getCard(uid);
    return sum + (c ? computeStats(c).power : 0);
  }, 0);
}

function quickCard(icon: string, title: string, desc: string, onClick: () => void, cls: string): HTMLElement {
  return el('div', { class: `quick-card ${cls}`, onclick: onClick },
    el('div', { class: 'qc-icon', text: icon }),
    el('div', { class: 'qc-text' },
      el('div', { class: 'qc-title', text: title }),
      el('div', { class: 'qc-desc', text: desc }),
    ),
    el('div', { class: 'qc-arrow', text: '›' }),
  );
}
