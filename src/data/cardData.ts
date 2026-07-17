// ============================================================
// 角色卡数据: 7 阶级 × 10 张 = 70 张角色卡
// ============================================================
import { CardTemplate, Tier, Element, Role } from '../types';

// 阶级元信息(名称 / 主色 / 描边 / 光晕)
export const TIER_META: Record<
  Tier,
  { name: string; short: string; color: string; glow: string; border: string; bg: string }
> = {
  1: { name: '凡品', short: 'N', color: '#9ca3af', glow: 'rgba(156,163,175,.5)', border: '#6b7280', bg: 'linear-gradient(160deg,#3a3f4a,#262a32)' },
  2: { name: '良品', short: 'R', color: '#4ade80', glow: 'rgba(74,222,128,.5)', border: '#22c55e', bg: 'linear-gradient(160deg,#1e3a2a,#143020)' },
  3: { name: '稀有', short: 'SR', color: '#38bdf8', glow: 'rgba(56,189,248,.55)', border: '#0ea5e9', bg: 'linear-gradient(160deg,#14304a,#0c2036)' },
  4: { name: '史诗', short: 'SSR', color: '#c084fc', glow: 'rgba(192,132,252,.6)', border: '#a855f7', bg: 'linear-gradient(160deg,#3a1a52,#241036)' },
  5: { name: '传说', short: 'UR', color: '#fbbf24', glow: 'rgba(251,191,36,.65)', border: '#f59e0b', bg: 'linear-gradient(160deg,#4a3410,#2e2008)' },
  6: { name: '神话', short: 'LR', color: '#fb7185', glow: 'rgba(251,113,133,.7)', border: '#f43f5e', bg: 'linear-gradient(160deg,#4a1428,#2e0c18)' },
  7: { name: '创世', short: 'GR', color: '#f0abfc', glow: 'rgba(240,171,252,.8)', border: '#e879f9', bg: 'linear-gradient(135deg,#3a0f4f,#4f0f2a,#0f2a4f)' },
};

export const ELEMENT_META: Record<Element, { name: string; emoji: string; color: string }> = {
  fire: { name: '火', emoji: '🔥', color: '#ff6b3d' },
  water: { name: '水', emoji: '💧', color: '#3d9eff' },
  wind: { name: '风', emoji: '🍃', color: '#4dd9a0' },
  thunder: { name: '雷', emoji: '⚡', color: '#ffd93d' },
  earth: { name: '地', emoji: '⛰️', color: '#c08a4d' },
  light: { name: '光', emoji: '✨', color: '#ffe066' },
  dark: { name: '暗', emoji: '🌑', color: '#9b59ff' },
};

export const ROLE_META: Record<Role, { name: string; emoji: string }> = {
  attacker: { name: '攻击', emoji: '⚔️' },
  defender: { name: '防御', emoji: '🛡️' },
  support: { name: '辅助', emoji: '💠' },
  mage: { name: '法术', emoji: '🔮' },
};

// 元素克制关系(攻击被克制方造成 1.5 倍,被克制方攻击则 0.75 倍)
export const ELEMENT_COUNTERS: Record<Element, Element> = {
  fire: 'wind', // 火克风
  wind: 'earth', // 风克地
  earth: 'water', // 地克水
  water: 'fire', // 水克火
  thunder: 'water', // 雷克水
  light: 'dark', // 光克暗
  dark: 'light', // 暗克光
};

// 阶级基础属性(角色定位会在此基础上微调)
const TIER_BASE: Record<Tier, { hp: number; atk: number; def: number; spd: number; power: number }> = {
  1: { hp: 620, atk: 85, def: 42, spd: 60, power: 120 },
  2: { hp: 940, atk: 125, def: 62, spd: 66, power: 150 },
  3: { hp: 1450, atk: 185, def: 92, spd: 73, power: 180 },
  4: { hp: 2150, atk: 265, def: 132, spd: 81, power: 215 },
  5: { hp: 3250, atk: 385, def: 192, spd: 91, power: 255 },
  6: { hp: 4850, atk: 555, def: 285, spd: 101, power: 300 },
  7: { hp: 7300, atk: 810, def: 425, spd: 116, power: 360 },
};

// 角色定位修正
const ROLE_MOD: Record<Role, (b: { hp: number; atk: number; def: number; spd: number }) => void> = {
  attacker: (b) => { b.atk = Math.round(b.atk * 1.3); b.def = Math.round(b.def * 0.9); b.hp = Math.round(b.hp * 0.95); },
  defender: (b) => { b.def = Math.round(b.def * 1.5); b.hp = Math.round(b.hp * 1.4); b.atk = Math.round(b.atk * 0.82); },
  mage: (b) => { b.atk = Math.round(b.atk * 1.2); b.hp = Math.round(b.hp * 0.85); b.spd = Math.round(b.spd * 1.08); },
  support: (b) => { b.hp = Math.round(b.hp * 1.1); b.spd = Math.round(b.spd * 1.15); b.atk = Math.round(b.atk * 0.9); },
};

// 技能名称池(按定位)
const SKILL_NAMES: Record<Role, string[]> = {
  attacker: ['破甲一击', '裂空斩', '狂怒连打', '致命突刺', '横扫千军', '饮血狂袭'],
  defender: ['不动如山', '铜墙铁壁', '反震怒吼', '磐石冲撞', '不动金身'],
  support: ['回春术', '庇护之光', '振奋战歌', '净化祈愿', '神恩赐福'],
  mage: ['天火陨落', '寒冰禁锢', '雷霆审判', '幽冥蚀骨', '星陨术'],
};

// 原始卡牌数据 [名字, 称号, emoji, 元素, 定位, 背景]
// prettier-ignore
const RAW: [string, string, string, Element, Role, string][][] = [
  // ===== Tier 1 凡品 =====
  [
    ['阿牛', '力大无穷的樵夫', '🪓', 'earth', 'defender', '山村中力气最大的汉子,一斧能劈开顽石。'],
    ['柳青青', '采药少女', '🌿', 'wind', 'support', '常年在深山采药,通晓百草之性。'],
    ['铁蛋', '铁匠学徒', '🔨', 'earth', 'attacker', '铁匠铺里挥锤的学徒,拳头比铁还硬。'],
    ['小翠', '茶馆歌女', '🎵', 'water', 'support', '茶馆里的歌喉,能抚平旅人疲惫。'],
    ['王二狗', '山贼喽啰', '🗡️', 'wind', 'attacker', '落草为寇的小喽啰,刀法却颇为狠辣。'],
    ['周阿婆', '卖符老妪', '📜', 'light', 'mage', '街角卖符的瞎眼阿婆,据说真有两把刷子。'],
    ['赵小六', '衙门捕快', '⚔️', 'thunder', 'attacker', '县衙里最年轻的捕快,刀快眼明。'],
    ['孙婆婆', '接生稳婆', '💧', 'water', 'defender', '十里八乡的稳婆,见惯了生死。'],
    ['痞子阿飞', '街头混混', '🥊', 'fire', 'attacker', '街头打滚的混混,打架从不讲规矩。'],
    ['哑巴阿福', '沉默护卫', '🛡️', 'earth', 'defender', '不说话的忠厚护卫,挡在最前面。'],
  ],
  // ===== Tier 2 良品 =====
  [
    ['林风', '落魄剑客', '⚔️', 'wind', 'attacker', '曾名动江湖的剑客,如今隐于市井。'],
    ['苏红袖', '红袖坊主', '💃', 'fire', 'support', '红袖坊的当家人,长袖善舞,八面玲珑。'],
    ['玄一道童', '道观弟子', '☯️', 'light', 'mage', '云游四方的小道士,学得半部符箓。'],
    ['醉仙老张', '醉酒剑师', '🍶', 'water', 'attacker', '终日醉醺醺的老头,酒醒时分外可怕。'],
    ['铁掌金三', '镖局头领', '✊', 'earth', 'attacker', '威远镖局的三当家,铁掌碎碑。'],
    ['花满楼', '花间公子', '🌸', 'wind', 'support', '虽目盲却心若明镜的花间公子。'],
    ['黑面判官', '阴差小吏', '⚖️', 'dark', 'defender', '阴司派驻阳间的判官小吏。'],
    ['白芷', '药谷传人', '🌱', 'earth', 'support', '药谷白家的独女,医术了得。'],
    ['雷震子', '落雷少年', '⚡', 'thunder', 'attacker', '雷雨天降生的少年,引雷入体。'],
    ['冰儿', '雪山少女', '❄️', 'water', 'mage', '长于雪山的少女,指尖生寒。'],
  ],
  // ===== Tier 3 稀有 =====
  [
    ['慕容白', '燕家剑传人', '🗡️', 'wind', 'attacker', '以彼之道还施彼身的燕地剑客。'],
    ['唐小婉', '唐门暗器高手', '🎯', 'wind', 'attacker', '唐门最机灵的小师妹,暗器百发百中。'],
    ['法海小徒', '少林武僧', '📿', 'light', 'defender', '少林寺的武僧,金刚不坏之身。'],
    ['公孙大娘', '剑舞宗师', '💃', 'fire', 'attacker', '一舞剑器动四方的剑舞宗师。'],
    ['蓝采和', '八仙之仙', '🎵', 'water', 'support', '八仙之一,行歌市中,醉态可掬。'],
    ['聂小倩', '幽魂女鬼', '👻', 'dark', 'mage', '兰若寺中徘徊的幽魂,柔弱而危险。'],
    ['后羿传人', '神射手', '🏹', 'light', 'attacker', '传承神射血脉的猎人,百步穿杨。'],
    ['敖丙', '龙宫三太子', '🐉', 'water', 'defender', '东海龙宫的三太子,身负龙族之力。'],
    ['红孩儿', '火焰山王子', '🔥', 'fire', 'mage', '牛魔王之子,三昧真火随身。'],
    ['铁扇仙', '芭蕉洞主', '🌀', 'wind', 'defender', '手持芭蕉扇的罗刹女,一扇熄八百里火。'],
  ],
  // ===== Tier 4 史诗 =====
  [
    ['吕奉先', '三国战神', '🏇', 'fire', 'attacker', '人中吕布,马中赤兔,三国第一猛将。'],
    ['赵子龙', '常山赵云', '🐎', 'thunder', 'attacker', '七进七出长坂坡的白袍将军。'],
    ['貂蝉', '倾国美人', '🌸', 'water', 'support', '闭月之貌,连环计中搅乱天下的女子。'],
    ['诸葛亮', '卧龙先生', '🪶', 'light', 'mage', '未出茅庐已定三分的天才军师。'],
    ['周瑜', '美周郎', '🔥', 'fire', 'mage', '羽扇纶巾,谈笑间樯橹灰飞烟灭。'],
    ['花木兰', '巾帼英雄', '⚔️', 'wind', 'attacker', '替父从军十二载的传奇女将。'],
    ['关云长', '武圣关公', '🟥', 'earth', 'defender', '过五关斩六将的武圣,义薄云天。'],
    ['白素贞', '白蛇夫人', '🐍', 'water', 'mage', '修炼千年的白蛇,水漫金山。'],
    ['钟馗', '驱魔判官', '⚖️', 'dark', 'defender', '专食恶鬼的捉鬼判官。'],
    ['孙悟空(幼)', '石猴降世', '🐵', 'wind', 'attacker', '花果山刚出世的石猴,初露桀骜。'],
  ],
  // ===== Tier 5 传说 =====
  [
    ['孙悟空', '齐天大圣', '🐵', 'wind', 'attacker', '大闹天宫的齐天大圣,七十二变。'],
    ['二郎神', '显圣真君', '👁️', 'thunder', 'attacker', '三眼灵光的天庭战神,哮天犬随行。'],
    ['哪吒', '三太子', '🔥', 'fire', 'attacker', '脚踏风火轮,手持火尖枪的少年神。'],
    ['九尾妲己', '狐族女王', '🦊', 'dark', 'mage', '九尾天狐,倾覆商朝的祸世妖姬。'],
    ['嫦娥', '广寒仙子', '🌙', 'light', 'mage', '偷食灵药飞升月宫的仙子。'],
    ['杨戬', '司法天神', '⚡', 'thunder', 'defender', '执掌天条的司法天神。'],
    ['白骨夫人', '白骨精', '💀', 'dark', 'attacker', '白骨成精,专吃唐僧肉的妖魔。'],
    ['雷神', '司雷之神', '⚡', 'thunder', 'mage', '执掌雷电的怒目之神。'],
    ['观音', '大慈大悲', '🪷', 'light', 'support', '救苦救难的观世音菩萨。'],
    ['牛魔王', '平天大圣', '🐂', 'earth', 'defender', '七大圣之首,力大无穷的平天大圣。'],
  ],
  // ===== Tier 6 神话 =====
  [
    ['女娲', '造人始祖', '🌍', 'earth', 'support', '抟土造人,炼石补天的人族之母。'],
    ['伏羲', '八卦之祖', '☯️', 'light', 'mage', '推演八卦,开华夏文明之源。'],
    ['烛龙', '昼夜之龙', '🐉', 'dark', 'attacker', '睁眼为昼,闭眼为夜的钟山之神。'],
    ['帝俊', '天帝之尊', '☀️', 'light', 'attacker', '上古天庭的最高神祇。'],
    ['西王母', '瑶池金母', '🍑', 'light', 'support', '掌管不死药的昆仑之主。'],
    ['共工', '水神怒触', '🌊', 'water', 'defender', '怒触不周山的水神,洪水滔天。'],
    ['祝融', '火神焚天', '🔥', 'fire', 'mage', '掌管火的南方天帝之臣。'],
    ['刑天', '无头战神', '⚔️', 'earth', 'attacker', '头颅被斩仍舞干戚的不屈战神。'],
    ['后土', '大地之母', '🌱', 'earth', 'defender', '掌管大地的幽冥之主。'],
    ['东皇太一', '楚地至高神', '🔆', 'light', 'mage', '楚地祭祀的最高天神。'],
  ],
  // ===== Tier 7 创世 =====
  [
    ['盘古', '开天辟地', '🪓', 'earth', 'attacker', '一斧劈开混沌的创世巨神。'],
    ['混沌', '无相始祖', '🌀', 'dark', 'mage', '先于天地存在的无相之祖。'],
    ['鸿钧', '大道化身', '☯️', 'light', 'support', '合乎大道的玄玄上人,众圣之师。'],
    ['元始天尊', '三清之首', '🌟', 'light', 'mage', '玉清元始天尊,开天阐教。'],
    ['通天教主', '截教之主', '🔥', 'fire', 'mage', '上清通天,有教无类的截教圣人。'],
    ['太上老君', '道德天尊', '☯️', 'light', 'defender', '太清太上,化胡为佛的道德天尊。'],
    ['凤皇', '不死神凰', '🔥', 'fire', 'attacker', '浴火重生的百鸟之王。'],
    ['祖龙', '万龙之祖', '🐉', 'water', 'defender', '统御万龙的远古龙祖。'],
    ['始麒麟', '万兽之祖', '🦄', 'earth', 'defender', '走兽之宗,仁德瑞兽。'],
    ['道祖', '天道意志', '🌌', 'wind', 'mage', '以大道为躯的至高存在。'],
  ],
];

let _cards: CardTemplate[] | null = null;

/** 生成全部角色卡模板(惰性、确定性) */
export function getAllCards(): CardTemplate[] {
  if (_cards) return _cards;
  const result: CardTemplate[] = [];
  let skillCounter = 0;
  (Object.keys(RAW) as unknown as number[]).forEach((tierIdxStr, i) => {
    const tier = (i + 1) as Tier;
    const list = RAW[i];
    list.forEach((row, idx) => {
      const [name, title, emoji, element, role, lore] = row;
      const base = { ...TIER_BASE[tier] };
      const power = base.power;
      ROLE_MOD[role](base);
      const pool = SKILL_NAMES[role];
      const skillName = pool[(idx + skillCounter) % pool.length];
      skillCounter++;
      result.push({
        id: `c${tier}_${String(idx + 1).padStart(2, '0')}`,
        name,
        title,
        tier,
        element,
        role,
        emoji,
        color: ELEMENT_META[element].color,
        base: { hp: base.hp, atk: base.atk, def: base.def, spd: base.spd },
        skill: {
          name: skillName,
          desc: roleSkillDesc(role, skillName, power),
          power,
          cost: 60,
        },
        lore,
      });
    });
  });
  _cards = result;
  return result;
}

function roleSkillDesc(role: Role, name: string, power: number): string {
  const pct = Math.round(power);
  switch (role) {
    case 'attacker': return `${name}:对单体造成 ${pct}% 攻击力的伤害,无视目标 20% 防御。`;
    case 'mage': return `${name}:对单体造成 ${pct}% 攻击力的法术伤害,并降低其 15% 攻击。`;
    case 'defender': return `${name}:对单体造成 ${pct}% 伤害,并提升自身 30% 防御 2 回合。`;
    case 'support': return `${name}:治疗全队 ${pct}% 攻击力的生命,并清除减益。`;
  }
}

export function getCard(id: string): CardTemplate {
  return getAllCards().find((c) => c.id === id)!;
}

/** 抽卡概率表(按阶级),索引 1..7 */
export const GACHA_RATES: Record<Tier, number> = {
  1: 40,
  2: 30,
  3: 16,
  4: 9,
  5: 3.5,
  6: 1.2,
  7: 0.3,
};
