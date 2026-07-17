// ============================================================
// 批量生成全部角色立绘(376) + 怪物立绘(14),透明背景
// - 断点续跑: 已存在且非空跳过
// - 单张失败重试 3 次,仍失败记录后继续
// 用法:
//   node scripts/gen-all.mjs              # 续跑(跳过已存在)
//   node scripts/gen-all.mjs --force      # 全部重生
//   node scripts/gen-all.mjs --only=c5_01,c5_02   # 仅指定卡牌
//   node scripts/gen-all.mjs --enemies    # 仅怪物
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { generateOne } from './comfy-client.mjs';
import { allCardSpecs, allEnemySpecs, buildPrompt, seedFor } from './card-prompts.mjs';

const WORKFLOW_PATH = 'F:\\download\\anima-base-v1.0 (1).json';
const CARDS_DIR = path.resolve('public/cards');
const ENEMIES_DIR = path.resolve('public/enemies');
const FORCE = process.argv.includes('--force');
const ENEMIES_ONLY = process.argv.includes('--enemies');
const ONLY = (() => {
  const a = process.argv.find((x) => x.startsWith('--only='));
  if (!a) return null;
  return new Set(a.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean));
})();

const workflow = JSON.parse(fs.readFileSync(WORKFLOW_PATH, 'utf8'));
fs.mkdirSync(CARDS_DIR, { recursive: true });
fs.mkdirSync(ENEMIES_DIR, { recursive: true });

const results = { ok: [], skipped: [], failed: [] };
const t0 = Date.now();

async function runJob(label, outDir, id, prompt, seed) {
  const outPath = path.join(outDir, `${id}.png`);
  const exists = fs.existsSync(outPath) && fs.statSync(outPath).size > 1024;
  if (exists && !FORCE) {
    results.skipped.push(id);
    return 'skip';
  }
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const ts = Date.now();
      await generateOne(workflow, { prompt, seed: seed + attempt - 1, outPath, timeoutMs: 240000 });
      const kb = (fs.statSync(outPath).size / 1024).toFixed(0);
      console.log(`${label} ✅ ${id}  (${((Date.now() - ts) / 1000).toFixed(1)}s, ${kb}KB)`);
      results.ok.push(id);
      return 'ok';
    } catch (e) {
      console.log(`${label} ⚠️  ${id} 第${attempt}次失败: ${e.message}`);
      await sleep(3000);
    }
  }
  console.log(`${label} ❌ ${id} 放弃`);
  results.failed.push(id);
  return 'fail';
}

// 1) 卡牌
const cards = allCardSpecs();
let i = 0;
for (const spec of cards) {
  i++;
  const label = `[卡 ${String(i).padStart(3, '0')}/${cards.length}]`;
  if (ONLY && !ONLY.has(spec.id)) continue;
  if (ENEMIES_ONLY) break;
  await runJob(label, CARDS_DIR, spec.id, buildPrompt(spec), seedFor(spec.id));
}

// 2) 怪物
if (!ONLY) {
  const enemies = allEnemySpecs();
  let j = 0;
  for (const spec of enemies) {
    j++;
    const label = `[怪 ${j}/${enemies.length}]`;
    if (ENEMIES_ONLY === false && process.argv.includes('--nocards') === false) { /* ok */ }
    await runJob(label, ENEMIES_DIR, spec.id, spec.prompt, seedFor(spec.id));
  }
}

const sec = ((Date.now() - t0) / 1000).toFixed(0);
console.log('\n========== 完成 ==========');
console.log(`耗时 ${sec}s | 成功 ${results.ok.length} | 跳过 ${results.skipped.length} | 失败 ${results.failed.length}`);
if (results.failed.length) console.log('失败:', results.failed.join(', '));
fs.writeFileSync(path.join(CARDS_DIR, '_gen-summary.json'), JSON.stringify({ ...results, sec: Number(sec), at: new Date().toISOString() }, null, 2));

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
