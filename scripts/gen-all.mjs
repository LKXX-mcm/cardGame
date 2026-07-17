// ============================================================
// 批量生成全部 70 张角色立绘(透明背景)到 public/cards/
// - 顺序生成,避免给远端队列过大压力
// - 断点续跑: 已存在且非空的图片跳过
// - 单张失败自动重试 2 次,仍失败则记录到 errors 继续下一张
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { generateOne } from './comfy-client.mjs';
import { MANIFEST, buildPrompt, seedFor } from './card-prompts.mjs';

const WORKFLOW_PATH = 'F:\\download\\anima-base-v1.0 (1).json';
const OUT_DIR = path.resolve('public/cards');
const FORCE = process.argv.includes('--force'); // --force 忽略已存在文件,全部重生成
const ONLY = (() => {
  // 支持 --only=c3_01,c3_02 只跑指定卡
  const a = process.argv.find((x) => x.startsWith('--only='));
  if (!a) return null;
  return new Set(a.split('=')[1].split(',').map((s) => s.trim()).filter(Boolean));
})();

const workflow = JSON.parse(fs.readFileSync(WORKFLOW_PATH, 'utf8'));
fs.mkdirSync(OUT_DIR, { recursive: true });

const results = { ok: [], skipped: [], failed: [] };
const t0 = Date.now();

for (let i = 0; i < MANIFEST.length; i++) {
  const card = MANIFEST[i];
  const idx = `[${String(i + 1).padStart(2, '0')}/${MANIFEST.length}]`;
  if (ONLY && !ONLY.has(card.id)) continue;
  const outPath = path.join(OUT_DIR, `${card.id}.png`);
  const exists = fs.existsSync(outPath) && fs.statSync(outPath).size > 1024;
  if (exists && !FORCE) {
    results.skipped.push(card.id);
    console.log(`${idx} ⏭  跳过(已存在) ${card.id}`);
    continue;
  }
  const prompt = buildPrompt(card);
  const seed = seedFor(card.id);
  let done = false;
  for (let attempt = 1; attempt <= 3 && !done; attempt++) {
    try {
      const ts = Date.now();
      await generateOne(workflow, { prompt, seed: seed + attempt - 1, outPath, timeoutMs: 240000 });
      const kb = (fs.statSync(outPath).size / 1024).toFixed(0);
      console.log(`${idx} ✅ ${card.id}  (${((Date.now() - ts) / 1000).toFixed(1)}s, ${kb}KB)`);
      results.ok.push(card.id);
      done = true;
    } catch (e) {
      console.log(`${idx} ⚠️  ${card.id} 第${attempt}次失败: ${e.message}`);
      await sleep(3000);
    }
  }
  if (!done) {
    console.log(`${idx} ❌ ${card.id} 放弃`);
    results.failed.push(card.id);
  }
}

const sec = ((Date.now() - t0) / 1000).toFixed(0);
console.log('\n========== 完成 ==========');
console.log(`耗时 ${sec}s | 成功 ${results.ok.length} | 跳过 ${results.skipped.length} | 失败 ${results.failed.length}`);
if (results.failed.length) console.log('失败列表:', results.failed.join(', '));
fs.writeFileSync(path.join(OUT_DIR, '_gen-summary.json'), JSON.stringify({ ...results, sec: Number(sec), at: new Date().toISOString() }, null, 2));
// 删除测试文件
const testFile = path.join(OUT_DIR, '__test.png');
if (fs.existsSync(testFile)) fs.unlinkSync(testFile);

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
