// ============================================================
// 中央状态管理器: 单例 + 发布订阅 + LocalStorage 存档
// ============================================================
import { PlayerState, OwnedCard, Tier, CardTemplate } from '../types';
import { SAVE_KEY, GAME_VERSION, STARTING_GOLD, STARTING_DIAMONDS, STARTING_EXP_POTION, STARTING_GEMS, STAMINA_MAX } from '../config';
import { getAllCards } from '../data/cardData';

export function genUid(prefix = 'u'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

type Listener = () => void;

class GameStore {
  state: PlayerState;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = this.load() ?? this.createNew();
    this.tick();
  }

  // ---------- 存档 ----------
  createNew(): PlayerState {
    const now = Date.now();
    // 新手赠送两张卡:一张固定良品 + 一张固定稀有
    const cards = getAllCards();
    // 卡牌 id 为零填充格式 (如 c2_05 / c3_01),按 id 查找;找不到则回退到该阶级第一张
    const findStarter = (id: string, tier: Tier): CardTemplate => {
      const byId = cards.find((c) => c.id === id);
      if (byId) return byId;
      const byTier = cards.find((c) => c.tier === tier);
      if (!byTier) throw new Error('角色卡数据为空');
      return byTier;
    };
    const starter1 = findStarter('c2_05', 2); // 花满楼
    const starter2 = findStarter('c3_01', 3); // 慕容白
    const ownedCards: OwnedCard[] = [starter1, starter2].map((t) => ({
      uid: genUid('card'),
      templateId: t.id,
      level: 1,
      exp: 0,
      stars: 1,
      shards: 0,
      equips: {},
      skillLevel: 1,
    }));
    const state: PlayerState = {
      version: GAME_VERSION,
      createdAt: now,
      gold: STARTING_GOLD,
      diamonds: STARTING_DIAMONDS,
      expPotion: STARTING_EXP_POTION,
      gems: STARTING_GEMS,
      stamina: STAMINA_MAX,
      staminaMax: STAMINA_MAX,
      lastStaminaTick: now,
      lastDailyReset: now,
      ownedCards,
      ownedEquips: [],
      team: [ownedCards[0].uid, ownedCards[1].uid],
      stageProgress: {},
      highestChapter: 1,
      metrics: {},
      claimedTasks: {},
      dailyTaskProgress: {},
      claimedAchievements: [],
      pity: { normal: 0, premium: 0 },
      settings: { music: true, sfx: true },
    };
    this.state = state;
    this.save();
    return state;
  }

  load(): PlayerState | null {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PlayerState;
      if (!parsed || parsed.version !== GAME_VERSION) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('存档失败', e);
    }
  }

  reset() {
    localStorage.removeItem(SAVE_KEY);
    this.state = this.createNew();
    this.emit();
  }

  // ---------- 订阅 ----------
  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    this.save();
    this.listeners.forEach((fn) => fn());
  }

  /** 在修改 state 后调用,持久化并通知 UI */
  commit() {
    this.emit();
  }

  // ---------- 工具 ----------
  getCard(uid: string): OwnedCard | undefined {
    return this.state.ownedCards.find((c) => c.uid === uid);
  }

  addMetric(key: string, n = 1) {
    this.state.metrics[key] = (this.state.metrics[key] || 0) + n;
  }

  setMetric(key: string, val: number) {
    this.state.metrics[key] = val;
  }

  getMetric(key: string): number {
    return this.state.metrics[key] || 0;
  }

  // ---------- 体力与每日重置 ----------
  tick() {
    const now = Date.now();
    // 体力恢复
    if (this.state.stamina < this.state.staminaMax) {
      const elapsed = now - this.state.lastStaminaTick;
      const SEC = 5 * 60;
      const gained = Math.floor(elapsed / (SEC * 1000));
      if (gained > 0) {
        this.state.stamina = Math.min(this.state.staminaMax, this.state.stamina + gained);
        this.state.lastStaminaTick += gained * SEC * 1000;
      }
    } else {
      this.state.lastStaminaTick = now;
    }
    // 每日重置(按本地日期变化判断)
    if (!isSameDay(this.state.lastDailyReset, now)) {
      this.doDailyReset(now);
    }
  }

  doDailyReset(now = Date.now()) {
    this.state.lastDailyReset = now;
    // 清空每日任务进度与领取记录
    for (const key of Object.keys(this.state.dailyTaskProgress)) {
      this.state.dailyTaskProgress[key] = 0;
    }
    // 每日任务的 metric 重置(daily* 前缀)
    for (const key of Object.keys(this.state.metrics)) {
      if (key.startsWith('daily')) {
        this.state.metrics[key] = 0;
      }
    }
    // 清除每日任务的领取标记(key 以 d_ 开头)
    for (const key of Object.keys(this.state.claimedTasks)) {
      if (key.startsWith('d_')) delete this.state.claimedTasks[key];
    }
    // 重置每日任务进度记录为 0
    this.state.dailyTaskProgress = {};
  }
}

function isSameDay(a: number, b: number): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

export const store = new GameStore();

// 每分钟 tick 一次(恢复体力 / 检测每日重置)
setInterval(() => store.tick(), 60000);
