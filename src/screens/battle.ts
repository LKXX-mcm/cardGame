// ============================================================
// 战斗界面: 全屏回放 / 血条能量动画 / 飘字 / 加速跳过 / 结算
// ============================================================
import { store } from '../state/store';
import { Stage } from '../types';
import { getNextStage } from '../data/stageData';
import { getCard, TIER_META, ELEMENT_META } from '../data/cardData';
import { buildBattleContext, settleBattle, BattleReward } from '../systems/stage';
import { runBattle, BattleEvent, UnitSnap } from '../systems/battle';
import { BattleUnit } from '../types';
import { el, div } from '../ui/dom';
import { createArt } from '../ui/art';
import { showModal, toast } from '../ui/feedback';
import { navigate } from '../app';
import { getEquip } from '../data/equipData';

interface PlayState {
  stage: Stage;
  teamUids: string[];
  events: BattleEvent[];
  idx: number;
  speed: number;
  playing: boolean;
  win: boolean;
  timer?: number;
  nodes: Map<string, HTMLElement>;
  logEl: HTMLElement;
}

let ps: PlayState | null = null;
let overlay: HTMLElement | null = null;

export function launchBattle(stageId: string, teamUids: string[]) {
  const ctx = buildBattleContext(stageId, teamUids);
  if ('error' in ctx) { toast(ctx.error, 'error'); return; }
  const { stage, playerUnits, enemyUnits } = ctx;

  // 立即结算战斗逻辑(获得结果),但 UI 延迟回放
  const log = runBattle(playerUnits, enemyUnits);
  const win = log.result === 'win';

  overlay = el('div', { class: 'battle-overlay' });
  const inner = el('div', { class: 'battle-inner' });

  // 顶栏
  const topBar = el('div', { class: 'bt-top' },
    el('div', { class: 'bt-stage-name', text: `🗺️ ${stage.name}` }),
    el('div', { class: 'bt-controls' },
      speedBtn('1×', 1),
      speedBtn('2×', 2),
      el('button', { class: 'btn btn-mini ghost', text: '⏭ 跳过', onclick: () => skipToEnd() }),
    ),
  );
  inner.appendChild(topBar);

  // 敌方阵容
  const enemySide = el('div', { class: 'bt-side enemy-side' });
  enemySide.appendChild(el('div', { class: 'bt-side-label', text: '敌方' }));
  const enemyRow = el('div', { class: 'bt-row' });
  for (const u of enemyUnits) enemyRow.appendChild(unitNode(u));
  enemySide.appendChild(enemyRow);
  inner.appendChild(enemySide);

  // VS
  inner.appendChild(el('div', { class: 'bt-vs', text: '⚔️ VS ⚔️' }));

  // 我方阵容
  const playerSide = el('div', { class: 'bt-side player-side' });
  playerSide.appendChild(el('div', { class: 'bt-side-label', text: '我方' }));
  const playerRow = el('div', { class: 'bt-row' });
  for (const u of playerUnits) playerRow.appendChild(unitNode(u));
  playerSide.appendChild(playerRow);
  inner.appendChild(playerSide);

  // 战斗日志
  const logEl = el('div', { class: 'bt-log' });
  inner.appendChild(logEl);

  overlay.appendChild(inner);
  document.getElementById('app')!.appendChild(overlay);
  requestAnimationFrame(() => overlay!.classList.add('show'));

  // 收集节点引用
  const nodes = new Map<string, HTMLElement>();
  overlay.querySelectorAll<HTMLElement>('[data-uid]').forEach((n) => nodes.set(n.dataset.uid!, n));

  ps = { stage, teamUids: teamUids.slice(), events: log.events, idx: 0, speed: 1, playing: true, win, nodes, logEl };
  // 初始化快照(第一个 info 事件)
  applySnapshot(log.events[0].snapshot);
  scheduleNext(500);
}

function speedBtn(label: string, speed: number): HTMLElement {
  return el('button', {
    class: `btn btn-mini${ps?.speed === speed ? ' active' : ''}`,
    text: label,
    onclick: () => { if (ps) ps.speed = speed; updateSpeedButtons(); },
  });
}

function updateSpeedButtons() {
  if (!overlay) return;
  overlay.querySelectorAll('.bt-controls .btn').forEach((b, i) => {
    const speeds = [1, 2];
    if (i < 2) b.classList.toggle('active', ps?.speed === speeds[i]);
  });
}

function unitNode(u: BattleUnit): HTMLElement {
  const emeta = ELEMENT_META[u.element];
  const node = el('div', { class: `bt-unit ${u.side}`, dataset: { uid: u.uid } });
  node.style.setProperty('--el-color', emeta.color);

  const avatarWrap = el('div', { class: 'bt-avatar-wrap' });
  if (u.side === 'player' && u.templateId !== 'enemy') {
    const art = createArt(u.templateId, u.emoji, emeta.color);
    art.classList.add('bt-avatar-art');
    avatarWrap.appendChild(art);
  } else if (u.side === 'enemy') {
    // 怪物立绘: enemies/{element}[_boss].png,失败回退 emoji
    const art = createArt(`${u.element}${u.isBoss ? '_boss' : ''}`, u.emoji, emeta.color, 'enemies');
    art.classList.add('bt-avatar-art');
    avatarWrap.appendChild(art);
  } else {
    const avatar = el('div', { class: 'bt-avatar', text: u.emoji });
    avatar.style.textShadow = `0 0 12px ${emeta.color}`;
    avatarWrap.appendChild(avatar);
  }
  // 飘字层
  avatarWrap.appendChild(el('div', { class: 'bt-float-layer' }));
  node.appendChild(avatarWrap);

  const info = el('div', { class: 'bt-unit-info' });
  info.appendChild(el('div', { class: 'bt-name', text: u.side === 'player' ? `${u.emoji} ${u.name}` : u.name }));
  // 血条
  const hpBar = el('div', { class: 'bt-hp-bar' }, el('div', { class: 'bt-hp-fill' }));
  info.appendChild(el('div', { class: 'bt-hp-row' }, hpBar, el('span', { class: 'bt-hp-text', text: String(u.hp) })));
  // 能量条
  const enBar = el('div', { class: 'bt-en-bar' }, el('div', { class: 'bt-en-fill' }));
  info.appendChild(enBar);
  node.appendChild(info);

  return node;
}

function applySnapshot(snap: UnitSnap[]) {
  if (!ps) return;
  for (const s of snap) {
    const node = ps.nodes.get(s.uid);
    if (!node) continue;
    const fill = node.querySelector<HTMLElement>('.bt-hp-fill')!;
    const hpText = node.querySelector<HTMLElement>('.bt-hp-text')!;
    const enFill = node.querySelector<HTMLElement>('.bt-en-fill')!;
    const pct = (s.hp / s.maxHp) * 100;
    fill.style.width = `${pct}%`;
    hpText.textContent = `${Math.max(0, s.hp)}`;
    // 血量低变色
    fill.classList.toggle('low', pct < 35);
    enFill.style.width = `${s.energy}%`;
    enFill.classList.toggle('ready', s.energy >= 100);
    node.classList.toggle('dead', !s.alive);
  }
}

function scheduleNext(delay: number) {
  if (!ps || !ps.playing) return;
  ps.timer = window.setTimeout(() => playNext(), delay);
}

function playNext() {
  if (!ps) return;
  if (ps.idx >= ps.events.length) { onBattleEnd(); return; }
  const ev = ps.events[ps.idx];
  ps.idx++;

  applySnapshot(ev.snapshot);

  // 视觉特效
  if ((ev.type === 'attack' || ev.type === 'skill') && ev.actorUid && ev.targetUid) {
    flashAttack(ev);
  }
  if (ev.type === 'heal' && ev.heals) {
    for (const h of ev.heals) floatText(h.uid, `+${h.amount}`, '#4dd9a0');
    pulseActor(ev.actorUid!);
  }

  // 日志
  appendLog(ev);

  const baseDelay = ev.type === 'result' ? 900 : ev.type === 'dead' ? 600 : 700;
  scheduleNext(baseDelay / ps.speed);
}

function flashAttack(ev: BattleEvent) {
  const actor = ps!.nodes.get(ev.actorUid!);
  const target = ps!.nodes.get(ev.targetUid!);
  if (actor) {
    actor.classList.add('attacking');
    setTimeout(() => actor.classList.remove('attacking'), 400);
  }
  if (target) {
    target.classList.add('hit');
    setTimeout(() => target.classList.remove('hit'), 400);
    floatText(ev.targetUid!, `-${ev.dmg}${ev.crit ? '!' : ''}`, ev.crit ? '#ffd93d' : '#ff6b8a');
  }
}

function pulseActor(uid: string) {
  const node = ps!.nodes.get(uid);
  if (node) { node.classList.add('attacking'); setTimeout(() => node.classList.remove('attacking'), 400); }
}

function floatText(uid: string, text: string, color: string) {
  const node = ps!.nodes.get(uid);
  if (!node) return;
  const layer = node.querySelector('.bt-float-layer') as HTMLElement | null;
  if (!layer) return;
  const f = el('div', { class: 'bt-float', text, style: { color } });
  layer.appendChild(f);
  setTimeout(() => f.remove(), 900);
}

function appendLog(ev: BattleEvent) {
  if (!ps) return;
  const line = el('div', { class: `bt-log-line bt-${ev.type}` + (ev.actorSide ? ` side-${ev.actorSide}` : ''), text: ev.text });
  ps.logEl.appendChild(line);
  ps.logEl.scrollTop = ps.logEl.scrollHeight;
}

function skipToEnd() {
  if (!ps) return;
  if (ps.timer) clearTimeout(ps.timer);
  // 应用最后快照并显示全部日志
  const last = ps.events[ps.events.length - 1];
  applySnapshot(last.snapshot);
  for (let i = Math.max(0, ps.idx); i < ps.events.length; i++) appendLog(ps.events[i]);
  ps.idx = ps.events.length;
  ps.playing = false;
  setTimeout(() => onBattleEnd(), 400);
}

function onBattleEnd() {
  if (!ps) return;
  ps.playing = false;
  if (ps.timer) clearTimeout(ps.timer);
  // 结算奖励(用记录的 stage / 队伍)
  const reward = settleBattle(ps.stage, { events: [], result: ps.win ? 'win' : 'lose', rounds: 0 }, ps.teamUids);
  showResult(ps.win, reward as BattleReward & { win: boolean }, ps.stage, ps.teamUids);
}

function showResult(win: boolean, reward: BattleReward & { win: boolean }, stage: Stage, teamUids: string[]) {
  const wrap = div('result-modal');
  wrap.appendChild(el('div', { class: `result-banner ${win ? 'win' : 'lose'}`, text: win ? '🏆 胜利!' : '💀 失败...' }));

  if (win) {
    const rewardBox = el('div', { class: 'result-rewards' });
    rewardBox.appendChild(el('div', { class: 'rr-title', text: '📦 战利品' }));
    rewardBox.appendChild(rewardLine('💰', '金币', reward.gold));
    rewardBox.appendChild(rewardLine('🧪', '经验药水', reward.expPotion));
    if (reward.diamonds) rewardBox.appendChild(rewardLine('💎', '钻石', reward.diamonds));
    if (reward.teamExp.length) {
      const teamLine = el('div', { class: 'rr-line team-exp' });
      teamLine.appendChild(el('span', { class: 'rr-icon', text: '✨' }));
      teamLine.appendChild(el('span', { class: 'rr-name', text: '队伍经验' }));
      const details = reward.teamExp.map((t) => {
        const c = store.getCard(t.uid);
        return c ? `${getCard(c.templateId).name}+${t.gained}` : '';
      }).filter(Boolean).join('  ');
      teamLine.appendChild(el('span', { class: 'rr-val', text: details }));
      rewardBox.appendChild(teamLine);
    }
    for (const euid of reward.drops) {
      const eq = store.state.ownedEquips.find((e) => e.uid === euid);
      if (eq) {
        const tpl = getEquipTpl(eq.templateId);
        rewardBox.appendChild(el('div', { class: 'rr-line drop' },
          el('span', { class: 'rr-icon', text: '🎁' }),
          el('span', { class: 'rr-name', text: `${tpl.emoji} ${tpl.name}` }),
          el('span', { class: 'rr-tag', text: '新装备!', style: { color: TIER_META[tpl.tier].color } }),
        ));
      }
    }
    wrap.appendChild(rewardBox);
  } else {
    wrap.appendChild(el('div', { class: 'result-consolation', text: '提升战力后再来挑战吧!' }));
  }

  const resultModal = showModal(wrap, { closable: false });
  const actions = el('div', { class: 'result-actions' });

  // 胜利且存在下一关时,提供「前往下一关」
  if (win) {
    const next = getNextStage(stage);
    if (next) {
      const canNext = store.state.stamina >= next.cost && teamUids.some((u) => store.getCard(u));
      const nextBtn = el('button', {
        class: 'btn btn-primary',
        text: canNext ? `前往下一关 ▶` : `下一关(体力不足)`,
        onclick: canNext
          ? () => { resultModal.close(); closeBattle(); launchBattle(next.id, teamUids); }
          : undefined,
      }) as HTMLButtonElement;
      if (!canNext) nextBtn.disabled = true;
      nextBtn.title = next.name;
      actions.appendChild(nextBtn);
    }
  }
  actions.appendChild(el('button', { class: 'btn btn-secondary', text: '返回副本', onclick: () => { resultModal.close(); closeBattle(); navigate('stage'); } }));
  wrap.appendChild(actions);
}

function rewardLine(icon: string, name: string, val: number): HTMLElement {
  return el('div', { class: 'rr-line' },
    el('span', { class: 'rr-icon', text: icon }),
    el('span', { class: 'rr-name', text: name }),
    el('span', { class: 'rr-val', text: `+${val}` }),
  );
}

function closeBattle() {
  if (!overlay) return;
  overlay.classList.remove('show');
  const ov = overlay;
  setTimeout(() => ov.remove(), 250);
  overlay = null;
  ps = null;
}

function getEquipTpl(id: string) {
  return getEquip(id)!;
}
