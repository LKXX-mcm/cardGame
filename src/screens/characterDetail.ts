// ============================================================
// 角色养成详情: 属性 / 升级 / 升星 / 技能 / 装备(五部位)
// ============================================================
import { store } from '../state/store';
import { getCard, TIER_META, ELEMENT_META, ROLE_META } from '../data/cardData';
import { computeStats, expNeededForLevels } from '../systems/stats';
import { feedExp, feedExpToMax, starUp, upgradeSkill, TrainResult } from '../systems/training';
import { equipCard, unequip, upgradeEquip, listEquipsBySlot, equipOwner } from '../systems/equipment';
import { getEquip, SLOT_META } from '../data/equipData';
import { expToNext, MAX_LEVEL, MAX_STARS, MAX_SKILL_LEVEL, STARUP_SHARDS, STARUP_COST, MAX_EQUIP_LEVEL, skillUpgradeCost, EQUIP_LEVEL_BONUS } from '../config';
import { OwnedCard, EquipSlot } from '../types';
import { el, div, clear } from '../ui/dom';
import { renderCard } from '../ui/card';
import { showModal, toast } from '../ui/feedback';
import { navigate } from '../app';

let activeUid: string | null = null;
let onUpdate: () => void = () => {};
let modal: { close: () => void } | null = null;
let bodyEl: HTMLElement;

export function openCharacterDetail(uid: string, onRefresh: () => void) {
  activeUid = uid;
  onUpdate = onRefresh;
  bodyEl = div('detail-modal');
  render();
  modal = showModal(bodyEl, { wide: true });
}

function render() {
  clear(bodyEl);
  const card = store.getCard(activeUid!);
  if (!card) { modal?.close(); return; }
  const tpl = getCard(card.templateId);
  const stats = computeStats(card);

  // 顶部:大卡片 + 属性面板
  const head = el('div', { class: 'detail-head' });
  const cardWrap = el('div', { class: 'detail-card-wrap' });
  cardWrap.appendChild(renderCard(tpl, { owned: card, showPower: true }));
  head.appendChild(cardWrap);

  const statPanel = el('div', { class: 'detail-stat-panel' });
  statPanel.appendChild(el('div', { class: 'detail-title', text: `${tpl.name} · ${tpl.title}` }));
  statPanel.appendChild(el('div', { class: 'detail-sub' },
    el('span', { class: 'ds-tier', text: `${TIER_META[tpl.tier].short} ${TIER_META[tpl.tier].name}`, style: { color: TIER_META[tpl.tier].color } }),
    el('span', { text: `${ELEMENT_META[tpl.element].emoji} ${ELEMENT_META[tpl.element].name}` }),
    el('span', { text: `${ROLE_META[tpl.role].emoji} ${ROLE_META[tpl.role].name}` }),
  ));
  statPanel.appendChild(statRow('❤️ 生命', stats.hp, '#ff6b8a'));
  statPanel.appendChild(statRow('⚔️ 攻击', stats.atk, '#ff9b3d'));
  statPanel.appendChild(statRow('🛡️ 防御', stats.def, '#5bb4ff'));
  statPanel.appendChild(statRow('💨 速度', stats.spd, '#4dd9a0'));
  statPanel.appendChild(statRow('⚡ 战力', stats.power, '#ffd93d'));
  head.appendChild(statPanel);
  bodyEl.appendChild(head);

  // 上阵/下阵按钮
  const inTeam = store.state.team.includes(card.uid);
  bodyEl.appendChild(el('div', { class: 'detail-actions' },
    el('button', {
      class: `btn ${inTeam ? 'btn-ghost' : 'btn-primary'}`,
      text: inTeam ? '下阵' : '⚔️ 上阵',
      onclick: () => {
        if (inTeam) {
          store.state.team = store.state.team.filter((u) => u !== card.uid);
        } else {
          if (store.state.team.length >= 5) { toast('队伍已满(最多5人)', 'error'); return; }
          store.state.team.push(card.uid);
        }
        store.commit();
        onUpdate();
        render();
      },
    }),
  ));

  // ---- 升级 ----
  bodyEl.appendChild(sectionTitle('🧪 升级', `等级 ${card.level}/${MAX_LEVEL}`));
  if (card.level < MAX_LEVEL) {
    const expBar = el('div', { class: 'exp-bar' },
      el('div', { class: 'exp-fill', style: { width: `${(card.exp / expToNext(card.level)) * 100}%` } }),
    );
    bodyEl.appendChild(el('div', { class: 'detail-row' },
      el('div', { class: 'exp-info' },
        expBar,
        el('span', { class: 'exp-text', text: `经验 ${card.exp} / ${expToNext(card.level)}` }),
      ),
    ));
    const btns = el('div', { class: 'detail-row btn-row' });
    btns.appendChild(actionBtn(`+100 (药水×100)`, () => doTrain(() => feedExp(card.uid, 100)), store.state.expPotion < 100));
    btns.appendChild(actionBtn(`+500 (药水×500)`, () => doTrain(() => feedExp(card.uid, 500)), store.state.expPotion < 500));
    btns.appendChild(actionBtn('一键升满', () => doTrain(() => feedExpToMax(card.uid)), store.state.expPotion <= 0));
    bodyEl.appendChild(btns);
  } else {
    bodyEl.appendChild(el('div', { class: 'detail-row', html: '<span class="maxed-tag">已达满级 ✨</span>' }));
  }

  // ---- 升星 ----
  bodyEl.appendChild(sectionTitle('⭐ 升星', `${card.stars}/${MAX_STARS} ★`));
  if (card.stars < MAX_STARS) {
    const needShards = STARUP_SHARDS[card.stars + 1];
    const needGems = STARUP_COST[card.stars + 1];
    const shardOk = card.shards >= needShards;
    const gemOk = store.state.gems >= needGems;
    bodyEl.appendChild(el('div', { class: 'detail-row starup-info' },
      el('div', { class: 'cost-item' },
        el('span', { class: 'cost-icon', text: '🔷' }),
        el('span', { class: `cost-val${shardOk ? '' : ' lack'}`, text: `${card.shards}/${needShards} 碎片` }),
      ),
      el('div', { class: 'cost-item' },
        el('span', { class: 'cost-icon', text: '💠' }),
        el('span', { class: `cost-val${gemOk ? '' : ' lack'}`, text: `${store.state.gems}/${needGems} 宝石` }),
      ),
      el('span', { class: 'starup-tip', text: '重复抽卡获得碎片' }),
    ));
    bodyEl.appendChild(el('div', { class: 'detail-row' },
      actionBtn(`升至 ${card.stars + 1}★`, () => doTrain(() => starUp(card.uid)), !(shardOk && gemOk)),
    ));
  } else {
    bodyEl.appendChild(el('div', { class: 'detail-row', html: '<span class="maxed-tag">已达满星 ✨(溢出碎片将转化为宝石)</span>' }));
  }

  // ---- 技能 ----
  bodyEl.appendChild(sectionTitle('🔮 技能', `Lv.${card.skillLevel}/${MAX_SKILL_LEVEL}`));
  const skillInfo = el('div', { class: 'skill-info' });
  const skillName = el('div', { class: 'skill-name', text: `【${tpl.skill.name}】 倍率 ${stats.skillPower}%` });
  if (tpl.skill.unique) {
    skillName.appendChild(el('span', { class: 'unique-tag', text: '独立技能' }));
  }
  skillInfo.appendChild(skillName);
  skillInfo.appendChild(el('div', { class: 'skill-desc', text: tpl.skill.desc }));
  bodyEl.appendChild(skillInfo);
  if (card.skillLevel < MAX_SKILL_LEVEL) {
    const cost = skillUpgradeCost(card.skillLevel);
    bodyEl.appendChild(el('div', { class: 'detail-row' },
      actionBtn(`升级技能 (💠${cost})`, () => doTrain(() => upgradeSkill(card.uid)), store.state.gems < cost),
    ));
  }

  // ---- 装备(五部位) ----
  bodyEl.appendChild(sectionTitle('🛡️ 装备', '武器 / 头盔 / 护甲 / 靴子 / 饰品'));
  const equipGrid = el('div', { class: 'equip-grid' });
  (['weapon', 'helmet', 'armor', 'boots', 'accessory'] as EquipSlot[]).forEach((slot) => {
    equipGrid.appendChild(renderEquipSlot(card, slot));
  });
  bodyEl.appendChild(equipGrid);

  // 背景故事
  bodyEl.appendChild(sectionTitle('📖 背景', ''));
  bodyEl.appendChild(el('div', { class: 'lore-box', text: tpl.lore }));

  bodyEl.appendChild(el('div', { class: 'detail-close-row' },
    el('button', { class: 'btn btn-ghost', text: '关闭', onclick: () => { modal?.close(); onUpdate(); } }),
  ));
}

// 渲染单个装备部位槽
function renderEquipSlot(card: OwnedCard, slot: EquipSlot): HTMLElement {
  const slotMeta = SLOT_META[slot];
  const euid = card.equips[slot];
  const box = el('div', { class: 'equip-slot' });
  if (euid) {
    const eq = store.state.ownedEquips.find((e) => e.uid === euid);
    const etpl = eq ? getEquip(eq.templateId) : null;
    if (etpl && eq) {
      const eMul = 1 + eq.level * EQUIP_LEVEL_BONUS;
      box.classList.add(`tier-${etpl.tier}`);
      box.style.setProperty('--tier-color', TIER_META[etpl.tier].color);
      box.style.setProperty('--tier-bg', TIER_META[etpl.tier].bg);
      box.appendChild(el('div', { class: 'es-head' },
        el('span', { class: 'es-emoji', text: etpl.emoji }),
        el('div', { class: 'es-meta' },
          el('div', { class: 'es-name', text: `${etpl.name} +${eq.level}` }),
          el('div', { class: 'es-tier', text: `${TIER_META[etpl.tier].short} ${slotMeta.name}` }),
        ),
      ));
      const bonusBox = el('div', { class: 'es-bonus' });
      if (etpl.bonus.hp) bonusBox.appendChild(el('span', { text: `❤️+${Math.round(etpl.bonus.hp * eMul)}` }));
      if (etpl.bonus.atk) bonusBox.appendChild(el('span', { text: `⚔️+${Math.round(etpl.bonus.atk * eMul)}` }));
      if (etpl.bonus.def) bonusBox.appendChild(el('span', { text: `🛡️+${Math.round(etpl.bonus.def * eMul)}` }));
      if (etpl.bonus.spd) bonusBox.appendChild(el('span', { text: `💨+${Math.round(etpl.bonus.spd * eMul)}` }));
      box.appendChild(bonusBox);
      const actBar = el('div', { class: 'es-actions' });
      if (eq.level < MAX_EQUIP_LEVEL) {
        const cost = 50 + eq.level * 30;
        const canAfford = store.state.gold >= cost;
        const upBtn = el('button', {
          class: 'btn btn-mini',
          text: `强化(💰${cost})`,
          onclick: canAfford ? () => {
            const r = upgradeEquip(eq.uid);
            if (!r.ok) toast(r.reason!, 'error'); else { toast(r.effect!, 'success'); onUpdate(); render(); }
          } : undefined,
        }) as HTMLButtonElement;
        if (!canAfford) upBtn.disabled = true;
        actBar.appendChild(upBtn);
      } else {
        actBar.appendChild(el('span', { class: 'es-maxed', text: '已满级' }));
      }
      actBar.appendChild(el('button', { class: 'btn btn-mini ghost', text: '更换', onclick: () => openEquipPicker(card.uid, slot) }));
      actBar.appendChild(el('button', { class: 'btn btn-mini ghost', text: '卸下', onclick: () => {
        unequip(card.uid, slot); toast('已卸下', 'info'); onUpdate(); render();
      } }));
      box.appendChild(actBar);
      return box;
    }
  }
  // 空槽
  box.classList.add('empty');
  box.appendChild(el('div', { class: 'es-empty' },
    el('span', { class: 'es-emoji ghost', text: slotMeta.emoji }),
    el('div', { class: 'es-name', text: slotMeta.name }),
    el('button', { class: 'btn btn-mini', text: '装备', onclick: () => openEquipPicker(card.uid, slot) }),
  ));
  return box;
}

// 装备选择器(子弹窗)
function openEquipPicker(cardUid: string, slot: EquipSlot) {
  const list = listEquipsBySlot(slot);
  const wrap = div('picker');
  wrap.appendChild(el('h3', { class: 'picker-title', text: `选择${SLOT_META[slot].name}` }));
  if (list.length === 0) {
    wrap.appendChild(el('div', { class: 'empty-hint', text: '还没有该部位的装备,去副本获取吧!' }));
    wrap.appendChild(el('button', { class: 'btn btn-secondary', text: '前往副本', onclick: () => { navigate('stage'); modal?.close(); } }));
  } else {
    const ul = el('div', { class: 'picker-list' });
    for (const { inst, tpl } of list) {
      const owner = equipOwner(inst.uid);
      const usedByOther = owner && owner !== cardUid;
      const item = el('div', { class: `picker-item tier-${tpl.tier}${usedByOther ? ' in-use' : ''}` });
      item.style.setProperty('--tier-color', TIER_META[tpl.tier].color);
      item.appendChild(el('div', { class: 'pi-head' },
        el('span', { class: 'pi-emoji', text: tpl.emoji }),
        el('div', { class: 'pi-meta' },
          el('div', { class: 'pi-name', text: `${tpl.name} +${inst.level}` }),
          el('div', { class: 'pi-sub', text: `${TIER_META[tpl.tier].short} ${usedByOther ? '(已被装备)' : ''}` }),
        ),
      ));
      const bb = el('div', { class: 'pi-bonus' });
      if (tpl.bonus.hp) bb.appendChild(el('span', { text: `❤️+${tpl.bonus.hp}` }));
      if (tpl.bonus.atk) bb.appendChild(el('span', { text: `⚔️+${tpl.bonus.atk}` }));
      if (tpl.bonus.def) bb.appendChild(el('span', { text: `🛡️+${tpl.bonus.def}` }));
      if (tpl.bonus.spd) bb.appendChild(el('span', { text: `💨+${tpl.bonus.spd}` }));
      item.appendChild(bb);
      item.appendChild(el('button', { class: 'btn btn-mini primary', text: '装备', onclick: () => {
        const r = equipCard(cardUid, inst.uid);
        if (r.ok) { toast('装备成功', 'success'); pickerModal?.close(); onUpdate(); render(); }
      } }));
      ul.appendChild(item);
    }
    wrap.appendChild(ul);
  }
  wrap.appendChild(el('button', { class: 'btn btn-ghost full', text: '取消', onclick: () => pickerModal?.close() }));
  pickerModal = showModal(wrap);
}
let pickerModal: { close: () => void } | null = null;

function doTrain(fn: () => TrainResult) {
  const r = fn();
  if (!r.ok) { toast(r.reason || '操作失败', 'error'); return; }
  if (r.effect) toast(r.effect, 'success');
  onUpdate();
  render();
}

function sectionTitle(title: string, sub: string): HTMLElement {
  return el('div', { class: 'section-title' },
    el('span', { class: 'st-text', text: title }),
    sub ? el('span', { class: 'st-sub', text: sub }) : null as any,
  );
}

function statRow(label: string, value: number, color: string): HTMLElement {
  return el('div', { class: 'stat-line' },
    el('span', { class: 'sl-label', text: label }),
    el('span', { class: 'sl-value', text: String(value), style: { color } }),
  );
}

function actionBtn(label: string, onclick: () => void, disabled = false): HTMLElement {
  const b = el('button', { class: 'btn btn-secondary', text: label, onclick: disabled ? undefined : onclick }) as HTMLButtonElement;
  if (disabled) b.disabled = true;
  return b;
}
