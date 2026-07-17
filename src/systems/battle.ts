// ============================================================
// 战斗系统: 速度回合制 + 能量 + 技能 + 元素克制 + 减益/治疗
// 每个事件附带全单位状态快照,供 UI 回放血条/能量/死亡动画。
// ============================================================
import { BattleUnit, EnemyUnit, Element, OwnedCard } from '../types';
import { getCard, ELEMENT_COUNTERS, ELEMENT_META } from '../data/cardData';
import { computeStats } from './stats';

export interface UnitSnap {
  uid: string;
  hp: number;
  maxHp: number;
  energy: number;
  alive: boolean;
}

export interface BattleEvent {
  type: 'info' | 'attack' | 'skill' | 'heal' | 'buff' | 'dead' | 'result';
  text: string;
  actorUid?: string;
  actorSide?: 'player' | 'enemy';
  targetUid?: string;
  dmg?: number; // 伤害(或治疗量)
  crit?: boolean;
  heals?: { uid: string; amount: number }[];
  snapshot: UnitSnap[]; // 该事件发生后的全单位状态
}

export interface BattleLog {
  events: BattleEvent[];
  result: 'win' | 'lose';
  rounds: number;
}

interface RuntimeUnit extends BattleUnit {
  defBuffMult: number;
  defBuffTurns: number;
  atkDebuffMult: number;
  atkDebuffTurns: number;
}

export function buildPlayerUnit(card: OwnedCard): BattleUnit {
  const tpl = getCard(card.templateId);
  const s = computeStats(card);
  return {
    uid: card.uid,
    templateId: card.templateId,
    name: tpl.name,
    emoji: tpl.emoji,
    element: tpl.element,
    side: 'player',
    level: card.level,
    stars: card.stars,
    maxHp: s.hp,
    hp: s.hp,
    atk: s.atk,
    def: s.def,
    spd: s.spd,
    skillPower: s.skillPower,
    skillName: tpl.skill.name,
    skillType: tpl.skill.type,
    energy: 0,
    alive: true,
  };
}

export function buildEnemyUnit(e: EnemyUnit, idx: number): BattleUnit {
  return {
    uid: `enemy_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    templateId: 'enemy',
    name: e.name,
    emoji: e.emoji,
    element: e.element,
    side: 'enemy',
    level: 0,
    stars: 0,
    maxHp: e.hp,
    hp: e.hp,
    atk: e.atk,
    def: e.def,
    spd: e.spd,
    skillPower: 150,
    skillName: '狂暴一击',
    skillType: 'single',
    energy: 0,
    alive: true,
    isBoss: e.isBoss,
  };
}

function elementMul(atk: Element, def: Element): { mul: number; counter: boolean; countered: boolean } {
  const counter = ELEMENT_COUNTERS[atk] === def;
  const countered = ELEMENT_COUNTERS[def] === atk;
  let mul = 1;
  if (counter) mul = 1.5;
  else if (countered) mul = 0.75;
  return { mul, counter, countered };
}

const effAtk = (u: RuntimeUnit) => u.atk * u.atkDebuffMult;
const effDef = (u: RuntimeUnit) => u.def * u.defBuffMult;

function snap(units: RuntimeUnit[]): UnitSnap[] {
  return units.map((u) => ({ uid: u.uid, hp: Math.max(0, Math.round(u.hp)), maxHp: u.maxHp, energy: Math.round(u.energy), alive: u.alive }));
}

export function runBattle(playerUnits: BattleUnit[], enemyUnits: BattleUnit[]): BattleLog {
  const units: RuntimeUnit[] = [...playerUnits, ...enemyUnits].map((u) => ({
    ...u,
    defBuffMult: 1,
    defBuffTurns: 0,
    atkDebuffMult: 1,
    atkDebuffTurns: 0,
  }));
  const events: BattleEvent[] = [];
  const push = (e: Omit<BattleEvent, 'snapshot'>) => events.push({ ...e, snapshot: snap(units) });

  push({ type: 'info', text: `⚔️ 战斗开始!我方 ${playerUnits.length} 人 vs 敌方 ${enemyUnits.length} 人` });

  let rounds = 0;
  const MAX_ROUNDS = 60;
  let result: 'win' | 'lose' = 'lose';

  while (rounds < MAX_ROUNDS) {
    rounds++;
    const aliveAll = units.filter((u) => u.alive);
    aliveAll.sort((a, b) => b.spd - a.spd || Math.random() - 0.5);

    for (const actor of aliveAll) {
      if (!actor.alive) continue;
      const enemies = units.filter((u) => u.alive && u.side !== actor.side);
      const allies = units.filter((u) => u.alive && u.side === actor.side);
      if (enemies.length === 0) break;

      const useSkill = actor.energy >= 100;
      if (useSkill) actor.energy = 0;
      else actor.energy = Math.min(100, actor.energy + 35);

      const target = [...enemies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];

      if (useSkill) castSkill(actor, target, allies, enemies, push);
      else basicAttack(actor, target, push);

      if (actor.defBuffTurns > 0 && --actor.defBuffTurns === 0) actor.defBuffMult = 1;
      if (actor.atkDebuffTurns > 0 && --actor.atkDebuffTurns === 0) actor.atkDebuffMult = 1;

      for (const u of units) {
        if (u.alive && u.hp <= 0) {
          u.hp = 0;
          u.alive = false;
          push({ type: 'dead', text: `${u.emoji} ${u.name} 倒下了!`, actorUid: u.uid, actorSide: u.side });
        }
      }
    }

    const playerAlive = units.some((u) => u.alive && u.side === 'player');
    const enemyAlive = units.some((u) => u.alive && u.side === 'enemy');
    if (!enemyAlive) { result = 'win'; break; }
    if (!playerAlive) { result = 'lose'; break; }
  }

  push({ type: 'result', text: result === 'win' ? '🏆 胜利!' : '💀 失败...' });
  return { events, result, rounds };
}

function basicAttack(actor: RuntimeUnit, target: RuntimeUnit, push: (e: Omit<BattleEvent, 'snapshot'>) => void) {
  dealDamage(actor, target, 1, false, push, { kind: 'attack' });
}

interface DmgOpts { kind: 'attack' | 'skill'; pierce?: boolean; execute?: boolean; lifesteal?: boolean; }

/** 统一伤害结算(处理元素克制/暴击/无视防御/斩杀/吸血) */
function dealDamage(actor: RuntimeUnit, target: RuntimeUnit, mul: number, forceCrit: boolean, push: (e: Omit<BattleEvent, 'snapshot'>) => void, opts: DmgOpts) {
  const { mul: eMul, counter, countered } = elementMul(actor.element, target.element);
  const base = effAtk(actor) * mul * eMul;
  let mitigation = opts.pierce ? 0 : effDef(target) * 0.5;
  const crit = forceCrit || Math.random() < (opts.kind === 'skill' ? 0.2 : 0.15);
  let dmg = Math.max(1, Math.round((base - mitigation) * (crit ? 1.6 : 1)));
  const lowHp = target.hp / target.maxHp < 0.3;
  if (opts.execute && lowHp) dmg *= 2;
  target.hp -= dmg;

  const tags: string[] = [];
  if (counter) tags.push('克制!');
  else if (countered) tags.push('被克');
  if (opts.pierce) tags.push('破甲');
  if (opts.execute && lowHp) tags.push('斩杀!');
  if (opts.lifesteal) tags.push('吸血');

  push({
    type: opts.kind,
    text: `${actor.emoji} ${actor.name} ${opts.kind === 'skill' ? '施放【' + actor.skillName + '】→' : '攻击'} ${target.name} 造成 ${dmg} 伤害${crit ? ' 💥暴击' : ''}${tags.length ? ' (' + tags.join(' ') + ')' : ''}`,
    actorUid: actor.uid, actorSide: actor.side, targetUid: target.uid, dmg, crit,
  });

  if (opts.lifesteal) {
    const heal = Math.round(dmg * 0.5);
    const before = actor.hp;
    actor.hp = Math.min(actor.maxHp, actor.hp + heal);
    const got = Math.round(actor.hp - before);
    if (got > 0) {
      push({ type: 'heal', text: `${actor.emoji} ${actor.name} 吸血回复 ${got}`, actorUid: actor.uid, actorSide: actor.side, heals: [{ uid: actor.uid, amount: got }], dmg: got });
    }
  }
}

function castSkill(actor: RuntimeUnit, target: RuntimeUnit, allies: RuntimeUnit[], enemies: RuntimeUnit[], push: (e: Omit<BattleEvent, 'snapshot'>) => void) {
  const type = actor.skillType;
  const powerMul = actor.skillPower / 100;
  const lead = (extra: string) => `${actor.emoji} ${actor.name} 施放【${actor.skillName}】${extra}`;

  switch (type) {
    case 'heal_team': {
      const heal = Math.round(effAtk(actor) * powerMul);
      const heals: { uid: string; amount: number }[] = [];
      for (const a of allies) {
        const before = a.hp;
        a.hp = Math.min(a.maxHp, a.hp + heal);
        const got = Math.round(a.hp - before);
        if (got > 0) heals.push({ uid: a.uid, amount: got });
      }
      const total = heals.reduce((s, h) => s + h.amount, 0);
      // 清除全队减益
      for (const a of allies) { a.atkDebuffMult = 1; a.atkDebuffTurns = 0; }
      push({ type: 'heal', text: `${lead('')},治疗全队 ${total} 生命并清除减益!`, actorUid: actor.uid, actorSide: actor.side, heals, dmg: total });
      return;
    }
    case 'aoe': {
      push({ type: 'info', text: `${lead(' — 全体攻击!')}` });
      for (const e of enemies) dealDamage(actor, e, powerMul * 0.7, false, push, { kind: 'skill' });
      return;
    }
    case 'multi': {
      push({ type: 'info', text: `${lead(' — 连续攻击!')}` });
      dealDamage(actor, target, powerMul * 0.62, false, push, { kind: 'skill' });
      if (target.alive) dealDamage(actor, target, powerMul * 0.62, false, push, { kind: 'skill' });
      return;
    }
    case 'execute':
      dealDamage(actor, target, powerMul, false, push, { kind: 'skill', execute: true });
      return;
    case 'lifesteal':
      dealDamage(actor, target, powerMul, false, push, { kind: 'skill', lifesteal: true });
      return;
    case 'shield': {
      dealDamage(actor, target, powerMul * 0.85, false, push, { kind: 'skill' });
      actor.defBuffMult = 1.5; actor.defBuffTurns = 2;
      push({ type: 'buff', text: `${actor.emoji} ${actor.name} 进入防御姿态,防御提升!`, actorUid: actor.uid, actorSide: actor.side });
      return;
    }
    case 'debuff': {
      dealDamage(actor, target, powerMul, false, push, { kind: 'skill' });
      target.atkDebuffMult = 0.75; target.atkDebuffTurns = 2;
      push({ type: 'buff', text: `${target.emoji} ${target.name} 攻击被削弱!`, actorUid: target.uid, actorSide: target.side });
      return;
    }
    case 'pierce':
      dealDamage(actor, target, powerMul, false, push, { kind: 'skill', pierce: true });
      return;
    case 'single':
    default:
      dealDamage(actor, target, powerMul, false, push, { kind: 'skill' });
      return;
  }
}

export { ELEMENT_META };
