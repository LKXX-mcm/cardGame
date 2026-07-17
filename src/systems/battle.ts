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
  type: 'info' | 'attack' | 'skill' | 'heal' | 'dead' | 'result';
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
    energy: 0,
    alive: true,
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

      if (useSkill) castSkill(actor, target, allies, push);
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
  const { mul, counter, countered } = elementMul(actor.element, target.element);
  const base = effAtk(actor) * mul;
  const mitigation = effDef(target) * 0.5;
  const crit = Math.random() < 0.15;
  const dmg = Math.max(1, Math.round((base - mitigation) * (crit ? 1.6 : 1)));
  target.hp -= dmg;
  push({
    type: 'attack',
    text: `${actor.emoji} ${actor.name} 攻击 ${target.name}${counter ? '(克制!)' : countered ? '(被克)' : ''} 造成 ${dmg} 伤害${crit ? ' 💥暴击' : ''}`,
    actorUid: actor.uid, actorSide: actor.side, targetUid: target.uid, dmg, crit,
  });
}

function castSkill(actor: RuntimeUnit, target: RuntimeUnit, allies: RuntimeUnit[], push: (e: Omit<BattleEvent, 'snapshot'>) => void) {
  const tpl = getCard(actor.templateId);
  const role = tpl ? tpl.role : 'attacker';
  const powerMul = actor.skillPower / 100;

  if (role === 'support') {
    const heal = Math.round(effAtk(actor) * powerMul);
    const heals: { uid: string; amount: number }[] = [];
    for (const a of allies) {
      const before = a.hp;
      a.hp = Math.min(a.maxHp, a.hp + heal);
      const got = Math.round(a.hp - before);
      if (got > 0) heals.push({ uid: a.uid, amount: got });
    }
    const total = heals.reduce((s, h) => s + h.amount, 0);
    push({ type: 'heal', text: `${actor.emoji} ${actor.name} 释放【${actor.skillName}】,治疗全队 ${total} 生命!`, actorUid: actor.uid, actorSide: actor.side, heals, dmg: total });
    return;
  }

  const { mul, counter } = elementMul(actor.element, target.element);
  const base = effAtk(actor) * powerMul * mul;
  let mitigation = effDef(target) * 0.5;
  if (role === 'attacker') mitigation *= 0.8;
  const crit = Math.random() < 0.2;
  const dmg = Math.max(1, Math.round((base - mitigation) * (crit ? 1.6 : 1)));
  target.hp -= dmg;

  if (role === 'mage') { target.atkDebuffMult = 0.85; target.atkDebuffTurns = 2; }
  if (role === 'defender') { actor.defBuffMult = 1.3; actor.defBuffTurns = 2; }

  const tag = role === 'mage' ? '(削弱)' : role === 'defender' ? '(蓄势)' : '';
  push({
    type: 'skill',
    text: `${actor.emoji} ${actor.name} 施放【${actor.skillName}】→ ${target.name}${counter ? '(克制!)' : ''} 造成 ${dmg} 伤害${crit ? ' 💥暴击' : ''}${tag}`,
    actorUid: actor.uid, actorSide: actor.side, targetUid: target.uid, dmg, crit,
  });
}

export { ELEMENT_META };
