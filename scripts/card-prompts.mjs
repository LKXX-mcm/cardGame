// ============================================================
// 全部 376 张卡牌的提示词规格 + 14 个怪物规格
//   - 前 10 张/阶: 手工卡(CURATED,精修外观)
//   - 其余: 程序化生成(元素/定位/阶级与 src/data/cardData.ts 严格一致)
// ============================================================

export const TIER_COUNTS = { 1: 100, 2: 80, 3: 64, 4: 48, 5: 36, 6: 28, 7: 20 };

// 与 cardData.ts 完全一致的分配公式
const ELEMENTS_LIST = ['fire', 'water', 'wind', 'thunder', 'earth', 'light', 'dark'];
const ROLES_LIST = ['attacker', 'defender', 'mage', 'support'];
const pad = (n) => String(n).padStart(2, '0');

// ---- 元素主题 / 角色姿态 / 阶级精致度 ----
const ELEMENT_THEME = {
  fire: 'red and orange palette, flame motifs, fire embers, fiery aura',
  water: 'blue and cyan palette, water droplets, flowing aquatic energy',
  wind: 'green and teal palette, floating leaves, swirling air currents',
  thunder: 'yellow palette, crackling lightning, electric sparks',
  earth: 'brown and gold palette, rocky textures, sturdy earthen energy',
  light: 'white and gold palette, radiant holy light, glowing halo',
  dark: 'dark purple and black palette, shadowy aura, ominous dark mist',
};
const ROLE_TAG = {
  attacker: 'battle-ready stance, wielding weapon, fierce determined',
  defender: 'sturdy protective stance, armored, imposing guardian',
  support: 'gentle elegant pose, soft glowing light, serene',
  mage: 'casting magic pose, glowing runes, mystical, holding a staff or talisman',
};
const TIER_STYLE = {
  1: 'simple villager clothing, plain design',
  2: 'detailed outfit, modest ornaments',
  3: 'detailed ornate outfit, refined design',
  4: 'highly detailed ornate attire, intricate patterns, elaborate',
  5: 'legendary ornate armor, glowing accents, intricate details, majestic',
  6: 'divine deity attire, intricate divine ornaments, ethereal glow, grand majestic, glowing',
  7: 'primordial cosmic god attire, hyper-detailed, transcendent, glowing divine aura, celestial radiance, supreme',
};
const HAIR_F = ['long black hair', 'flowing white hair', 'twin tails', 'long ponytail', 'long red hair', 'blue hair', 'long braided hair', 'wavy hair', 'bob cut', 'green hair'];
const HAIR_M = ['short black hair', 'short silver hair', 'messy hair', 'spiky hair', 'low ponytail', 'straight black hair', 'medium length hair', 'tied back hair', 'short brown hair', 'gray streaked hair'];
const ROLE_OUTFIT = {
  attacker: ['wielding a sword', 'holding a blade', 'with a polearm', 'dual wielding daggers', 'holding a greatsword', 'holding twin blades'],
  defender: ['in heavy armor', 'holding a shield', 'in plate armor', 'wearing an iron helm', 'in sturdy armor with shoulder plates'],
  mage: ['holding a magic staff', 'with a spellbook', 'surrounded by floating runes', 'holding a glowing talisman', 'casting a spell'],
  support: ['holding an elegant fan', 'with a lute', 'in flowing ceremonial robes', 'holding a scepter', 'in ornate ritual robes'],
};

// ---- 手工卡(前 10 张/阶)性别 + 外观 ----
const CURATED = {
  c1_01: { g: '1boy', a: 'burly muscular woodcutter, bare chest, simple peasant pants, holding a large axe, sunburned skin, honest face' },
  c1_02: { g: '1girl', a: 'young herb gatherer girl, simple green peasant dress, carrying a basket of herbs, braided hair, gentle smile' },
  c1_03: { g: '1boy', a: 'stout blacksmith apprentice, soot-stained leather apron, muscular arms, holding a heavy hammer, bandana' },
  c1_04: { g: '1girl', a: 'tea house singer girl, simple pink hanfu, holding a folding fan, hairpin, demure' },
  c1_05: { g: '1boy', a: 'scruffy bandit thug, ragged dark clothes, headband, holding a crude dagger, sneaky grin, stubble' },
  c1_06: { g: '1girl', a: 'elderly blind woman, wrinkled face, gray hair bun, holding paper talismans, simple dark robes, mysterious' },
  c1_07: { g: '1boy', a: 'young constable officer, official black uniform with badge, holding a saber, alert stance, topknot' },
  c1_08: { g: '1girl', a: 'kind elderly midwife woman, gray hair, simple blue robes, holding a cloth bundle, warm gentle expression' },
  c1_09: { g: '1boy', a: 'street thug punk, bandaged hands, open vest, clenched fists, cocky smirk, messy hair' },
  c1_10: { g: '1boy', a: 'silent stoic guard, plain leather armor, small round shield, neutral expression, plain clothes' },
  c2_01: { g: '1boy', a: 'fallen lone swordsman, tattered cloak over worn robes, disheveled hair, holding a notched sword, melancholic' },
  c2_02: { g: '1girl', a: 'elegant madam in flowing red dress, ornate hairpin, holding a silk fan, seductive confident smile, makeup' },
  c2_03: { g: '1boy', a: 'young taoist disciple, blue taoist robe, topknot hair, holding yellow paper talismans, calm demeanor' },
  c2_04: { g: '1boy', a: 'drunken old swordsman, disheveled gray hair and beard, holding a wine gourd and a sword, swaying, merry' },
  c2_05: { g: '1boy', a: 'muscular escort agency leader, bare arms, leather vest, iron gauntlets, confident stance, scarred' },
  c2_06: { g: '1boy', a: 'refined blind young master, elegant white and blue robes, serene closed eyes, petals floating around, gentle' },
  c2_07: { g: '1boy', a: 'dark-faced stern judge, black official robes and hat, holding a judgment scroll, imposing, dark makeup' },
  c2_08: { g: '1girl', a: 'herbalist maiden, light green dress, carrying a medicine pouch and herbs, hair in a ponytail, kind' },
  c2_09: { g: '1boy', a: 'young man wreathed in crackling electricity, torn clothes, spiky hair, lightning arcing around him, intense' },
  c2_10: { g: '1girl', a: 'pale snow mountain girl, light blue dress, frost crystals on hair, cold breath, serene cold expression' },
  c3_01: { g: '1boy', a: 'elegant young swordsman, white and teal flowing robes, long hair, holding a glowing cyan sword, noble' },
  c3_02: { g: '1girl', a: 'agile hidden-weapon expert girl, dark fitted outfit, twin buns, holding throwing needles, sharp eyes' },
  c3_03: { g: '1boy', a: 'shaolin warrior monk, gray monk robes, prayer beads necklace, holding a wooden staff, bald, disciplined' },
  c3_04: { g: '1girl', a: 'sword-dance master woman, flowing red robes, dual swords, mid-dance graceful pose, ribbons swirling' },
  c3_05: { g: '1boy', a: 'carefree immortal bard, flowing robes, holding a flower basket, one foot bare, drunken joyful expression' },
  c3_06: { g: '1girl', a: 'ethereal ghost maiden, pale white hanfu, long black hair, translucent, melancholic, faint glow' },
  c3_07: { g: '1boy', a: 'master archer, leather bracer and quiver, drawing a longbow, focused eyes, rugged outfit' },
  c3_08: { g: '1boy', a: 'noble dragon prince, ornate blue scale-patterned armor, dragon-fin crest helmet, regal bearing, trident' },
  c3_09: { g: '1boy', a: 'mischievous flame boy prince, red outfit, fire wheels under feet, holding a flaming spear, wild grin' },
  c3_10: { g: '1girl', a: 'fierce rakshasa woman, ornate dark-red dress, elaborate headdress, holding a giant banana-leaf fan' },
  c4_01: { g: '1boy', a: 'mighty ancient warlord, ornate gold and red lacquered armor, two long pheasant-feather plumes on helmet, holding a heavy halberd, imposing' },
  c4_02: { g: '1boy', a: 'heroic white-robed general, shining silver plate armor, red cape, holding a long silver spear, valiant' },
  c4_03: { g: '1girl', a: 'peerless legendary beauty, elaborate layered hanfu, long flowing sleeves, ornate gold hairpin, graceful dance pose' },
  c4_04: { g: '1boy', a: 'brilliant strategist sage, flowing taoist robes, long beard, holding a feather fan, serene wise expression' },
  c4_05: { g: '1boy', a: 'handsome young general, elegant red-and-gold armor, holding a war fan, confident smirk, fiery aura' },
  c4_06: { g: '1girl', a: 'female warrior heroine, fitted lamellar armor, hair in topknot, holding a sword, determined brave expression' },
  c4_07: { g: '1boy', a: 'mighty bearded warrior god, long green robes over armor, long dark beard, holding a heavy guandao polearm, dignified red face' },
  c4_08: { g: '1girl', a: 'white snake spirit woman, elegant white hanfu with scale motifs, long white hair, serene graceful, faint serpentine aura' },
  c4_09: { g: '1boy', a: 'demon-hunting judge, rugged fierce face, thick beard, dark official robes, holding a demon-slaying sword' },
  c4_10: { g: '1boy', a: 'young monkey boy hero, monkey-like features, fur trim, holding a staff, energetic mischievous grin, wild hair' },
  c5_01: { g: '1boy', a: 'monkey king sun wukong, golden ornate armor, phoenix-feather cap, holding the ruyi golden staff, riding a cloud, wild heroic' },
  c5_02: { g: '1boy', a: 'third-eye warrior god, vertical third eye on forehead, ornate silver divine armor, holding a three-pointed halberd, majestic' },
  c5_03: { g: '1boy', a: 'youthful fire god nezha, red silk sash flying, wind-and-fire wheels, holding a fire-tipped spear, lotus motifs' },
  c5_04: { g: '1girl', a: 'nine-tailed fox demoness, fox ears and nine fluffy tails, ornate dark seductive dress, bewitching smile, glowing eyes' },
  c5_05: { g: '1girl', a: 'moon goddess, flowing white gown, long hair, jade rabbit companion, soft lunar glow, elegant serene' },
  c5_06: { g: '1boy', a: 'divine judge warrior, third eye, ornate golden divine armor, celestial cape, holding a halberd, righteous' },
  c5_07: { g: '1girl', a: 'white bone demoness, pale eerie beauty, bone and skull motifs on dress, skeletal arm accents, ghostly' },
  c5_08: { g: '1boy', a: 'thunder god, muscular, bare chest with thunder motifs, surrounded by lightning drums, crackling storm aura, fierce' },
  c5_09: { g: '1girl', a: 'bodhisattva guanyin, flowing white and gold robes, lotus flower, serene compassionate expression, golden halo' },
  c5_10: { g: '1boy', a: 'bull demon king, massive muscular build, bull horns, dark ornate armor, menacing, wielding a giant axe' },
  c6_01: { g: '1girl', a: 'mother goddess nuwa, ornate divine robes, holding a clay figure, ethereal divine glow, creating life, majestic' },
  c6_02: { g: '1boy', a: 'ancient sage god fuxi, long beard, holding the bagua trigram diagram, wise divine, ornate robes' },
  c6_03: { g: '1boy', a: 'torch dragon deity zhulong, serpentine dragon body with human face, glowing red and crimson scales, ancient primordial, majestic' },
  c6_04: { g: '1boy', a: 'supreme sky emperor, resplendent golden imperial robes, radiant crown, three-legged sun crow symbol, divine radiance' },
  c6_05: { g: '1girl', a: 'queen mother of the west, elaborate towering headdress, ornate regal robes, holding peaches of immortality, majestic mature' },
  c6_06: { g: '1boy', a: 'raging water god gonggong, wild hair, serpentine features, surging water torrents around, furious, ancient armor' },
  c6_07: { g: '1boy', a: 'fire god zhurong, engulfed in roaring flames, ancient bronze armor, fierce wild expression, blazing aura' },
  c6_08: { g: '1boy', a: 'headless warrior god xingtian, no head, eyes and mouth on bare chest, wielding a giant axe and shield, fierce' },
  c6_09: { g: '1girl', a: 'earth mother goddess, flowing earth-toned robes, vines and flowers, grounded serene expression, divine halo' },
  c6_10: { g: '1boy', a: 'supreme deity donghuang taiyi, flowing golden divine robes, radiant sun disk halo, ornate celestial ornaments' },
  c7_01: { g: '1boy', a: 'primordial creator giant pangu, colossal muscular body, long wild hair and beard, wielding a giant world-splitting axe, cosmic sky behind, transcendent' },
  c7_02: { g: 'amorphous eldritch deity', a: 'primordial chaos hundun, formless faceless cosmic entity, swirling void, no facial features, transcendent abstract, dark cosmic glow' },
  c7_03: { g: '1boy', a: 'supreme dao ancestor hongjun, transcendent flowing starry robes, taiji yin-yang symbol, long white beard, cosmic void aura' },
  c7_04: { g: '1boy', a: 'yuanshi tianzun supreme celestial god, resplendent layered golden divine robes, massive radiant halo, ornate cosmic ornaments' },
  c7_05: { g: '1boy', a: 'tongtian sect leader sage, ornate fiery red daoist robes, holding a legendary sword, four ethereal sword phantoms, imposing transcendent' },
  c7_06: { g: '1boy', a: 'taishang laojun elderly divine sage, long white beard, flowing white divine robes, holding a feather fan and taiji, serene transcendent' },
  c7_07: { g: 'mythical phoenix fenghuang', a: 'immortal divine phoenix, majestic fiery plumage, glowing wings, reborn in flames, ornate crest, celestial' },
  c7_08: { g: 'majestic ancestral chinese dragon', a: 'primordial divine dragon, long serpentine scaled body, flowing whiskers, glowing divine scales, soaring in cosmic clouds' },
  c7_09: { g: 'mythical divine qilin', a: 'primordial qilin beast deity, ornate scaled body, antlered, mane of fire, benevolent majestic, glowing aura' },
  c7_10: { g: '1boy', a: 'dao ancestor cosmic embodiment, transcendent robes woven with starry void, glowing celestial symbols, supreme ethereal being' },
};

// ---- 手工卡的元素/定位/阶级(与 cardData.ts RAW 一致) ----
const CURATED_META = {
  c1_01: { e: 'earth', r: 'defender', t: 1 }, c1_02: { e: 'wind', r: 'support', t: 1 }, c1_03: { e: 'earth', r: 'attacker', t: 1 }, c1_04: { e: 'water', r: 'support', t: 1 }, c1_05: { e: 'wind', r: 'attacker', t: 1 },
  c1_06: { e: 'light', r: 'mage', t: 1 }, c1_07: { e: 'thunder', r: 'attacker', t: 1 }, c1_08: { e: 'water', r: 'defender', t: 1 }, c1_09: { e: 'fire', r: 'attacker', t: 1 }, c1_10: { e: 'earth', r: 'defender', t: 1 },
  c2_01: { e: 'wind', r: 'attacker', t: 2 }, c2_02: { e: 'fire', r: 'support', t: 2 }, c2_03: { e: 'light', r: 'mage', t: 2 }, c2_04: { e: 'water', r: 'attacker', t: 2 }, c2_05: { e: 'earth', r: 'attacker', t: 2 },
  c2_06: { e: 'wind', r: 'support', t: 2 }, c2_07: { e: 'dark', r: 'defender', t: 2 }, c2_08: { e: 'earth', r: 'support', t: 2 }, c2_09: { e: 'thunder', r: 'attacker', t: 2 }, c2_10: { e: 'water', r: 'mage', t: 2 },
  c3_01: { e: 'wind', r: 'attacker', t: 3 }, c3_02: { e: 'wind', r: 'attacker', t: 3 }, c3_03: { e: 'light', r: 'defender', t: 3 }, c3_04: { e: 'fire', r: 'attacker', t: 3 }, c3_05: { e: 'water', r: 'support', t: 3 },
  c3_06: { e: 'dark', r: 'mage', t: 3 }, c3_07: { e: 'light', r: 'attacker', t: 3 }, c3_08: { e: 'water', r: 'defender', t: 3 }, c3_09: { e: 'fire', r: 'mage', t: 3 }, c3_10: { e: 'wind', r: 'defender', t: 3 },
  c4_01: { e: 'fire', r: 'attacker', t: 4 }, c4_02: { e: 'thunder', r: 'attacker', t: 4 }, c4_03: { e: 'water', r: 'support', t: 4 }, c4_04: { e: 'light', r: 'mage', t: 4 }, c4_05: { e: 'fire', r: 'mage', t: 4 },
  c4_06: { e: 'wind', r: 'attacker', t: 4 }, c4_07: { e: 'earth', r: 'defender', t: 4 }, c4_08: { e: 'water', r: 'mage', t: 4 }, c4_09: { e: 'dark', r: 'defender', t: 4 }, c4_10: { e: 'wind', r: 'attacker', t: 4 },
  c5_01: { e: 'wind', r: 'attacker', t: 5 }, c5_02: { e: 'thunder', r: 'attacker', t: 5 }, c5_03: { e: 'fire', r: 'attacker', t: 5 }, c5_04: { e: 'dark', r: 'mage', t: 5 }, c5_05: { e: 'light', r: 'mage', t: 5 },
  c5_06: { e: 'thunder', r: 'defender', t: 5 }, c5_07: { e: 'dark', r: 'attacker', t: 5 }, c5_08: { e: 'thunder', r: 'mage', t: 5 }, c5_09: { e: 'light', r: 'support', t: 5 }, c5_10: { e: 'earth', r: 'defender', t: 5 },
  c6_01: { e: 'earth', r: 'support', t: 6 }, c6_02: { e: 'light', r: 'mage', t: 6 }, c6_03: { e: 'dark', r: 'attacker', t: 6 }, c6_04: { e: 'light', r: 'attacker', t: 6 }, c6_05: { e: 'light', r: 'support', t: 6 },
  c6_06: { e: 'water', r: 'defender', t: 6 }, c6_07: { e: 'fire', r: 'mage', t: 6 }, c6_08: { e: 'earth', r: 'attacker', t: 6 }, c6_09: { e: 'earth', r: 'defender', t: 6 }, c6_10: { e: 'light', r: 'mage', t: 6 },
  c7_01: { e: 'earth', r: 'attacker', t: 7 }, c7_02: { e: 'dark', r: 'mage', t: 7 }, c7_03: { e: 'light', r: 'support', t: 7 }, c7_04: { e: 'light', r: 'mage', t: 7 }, c7_05: { e: 'fire', r: 'mage', t: 7 },
  c7_06: { e: 'light', r: 'defender', t: 7 }, c7_07: { e: 'fire', r: 'attacker', t: 7 }, c7_08: { e: 'water', r: 'defender', t: 7 }, c7_09: { e: 'earth', r: 'defender', t: 7 }, c7_10: { e: 'wind', r: 'mage', t: 7 },
};

/** 生成所有卡牌的提示词规格 */
export function allCardSpecs() {
  const out = [];
  for (let t = 1; t <= 7; t++) {
    const count = TIER_COUNTS[t];
    for (let i = 0; i < count; i++) {
      const id = `c${t}_${pad(i + 1)}`;
      if (i < 10 && CURATED[id]) {
        const c = CURATED[id];
        const m = CURATED_META[id];
        out.push({ id, tier: t, element: m.e, role: m.r, gender: c.g, appearance: c.a });
      } else {
        const element = ELEMENTS_LIST[i % 7];
        const role = ROLES_LIST[i % 4];
        const gender = i % 2 === 0 ? '1girl' : '1boy';
        const hairPool = gender === '1girl' ? HAIR_F : HAIR_M;
        const hair = hairPool[(i * 3 + t) % hairPool.length];
        const outfit = ROLE_OUTFIT[role][i % ROLE_OUTFIT[role].length];
        out.push({ id, tier: t, element, role, gender, appearance: `${hair}, ${outfit}, detailed fantasy character design` });
      }
    }
  }
  return out;
}

/** 拼装最终正向提示词 */
export function buildPrompt(spec) {
  return [
    'masterpiece, best quality, score_9, score_8_up, score_7_up, safe, highres,',
    spec.gender + ',',
    spec.appearance + ',',
    ELEMENT_THEME[spec.element] + ',',
    ROLE_TAG[spec.role] + ',',
    TIER_STYLE[spec.tier] + ',',
    'full body, dynamic pose, clean lineart, simple background, looking at viewer',
  ].join(' ');
}

/** 由 id 确定性生成种子 */
export function seedFor(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h) % 1000000000;
}

// ---- 怪物立绘规格(每元素 1 普通 + 1 Boss,共 14 张) ----
const ENEMY_THEME = {
  fire: { mob: 'small fire imp demon, glowing ember eyes, engulfed in flames, mischievous creature', boss: 'massive fire demon lord boss, towering infernal beast, blazing horns, molten cracks, menacing, epic' },
  water: { mob: 'aquatic fish-man creature, scaly blue skin, water dripping, feral monster', boss: 'colossal sea leviathan boss, giant water serpent dragon, tidal aura, menacing, epic' },
  wind: { mob: 'wind sprite spirit, floating airy creature, leaf-like appendages, ethereal monster', boss: 'giant storm roc boss, colossal wind bird demon, swirling cyclones, majestic menacing' },
  thunder: { mob: 'thunder spark elemental, crackling electric creature, floating sparks, glowing monster', boss: 'mighty thunder beast boss, colossal lightning ram creature, storm aura, fierce, epic' },
  earth: { mob: 'rock golem, earthen stone creature, mossy surface, sturdy monster', boss: 'colossal earth titan boss, giant mountain golem, rocky armor plating, massive, epic' },
  light: { mob: 'corrupted light angel, fallen divine being, tattered wings, eerie glow, monster', boss: 'fallen seraphim boss, towering six-winged divine figure, radiant but ominous, epic' },
  dark: { mob: 'shadow wraith, dark ghostly creature, smoky body, sinister glowing eyes, monster', boss: 'shadow demon lord boss, towering dark demon, shadowy aura, terrifying, epic' },
};

/** 所有怪物规格: {id(文件名), folder, prompt} */
export function allEnemySpecs() {
  const out = [];
  for (const el of ELEMENTS_LIST) {
    const th = ENEMY_THEME[el];
    out.push({
      id: el, folder: 'enemies',
      prompt: `masterpiece, best quality, score_9, score_8_up, highres, monster creature, ${th.mob}, ${ELEMENT_THEME[el]}, full body, dynamic pose, simple background`,
    });
    out.push({
      id: `${el}_boss`, folder: 'enemies',
      prompt: `masterpiece, best quality, score_9, score_8_up, highres, fearsome boss monster, ${th.boss}, ${ELEMENT_THEME[el]}, dark dramatic aura, full body, menacing pose, simple background`,
    });
  }
  return out;
}
