// 单图端到端测试: 生成一张样例立绘,验证 ComfyUI 流水线可用
import fs from 'node:fs';
import path from 'node:path';
import { generateOne } from './comfy-client.mjs';

const WORKFLOW_PATH = 'F:\\download\\anima-base-v1.0 (1).json';
const OUT_DIR = path.resolve('public/cards');
const OUT_PATH = path.join(OUT_DIR, '__test.png');

const prompt =
  'masterpiece, best quality, score_9, score_8_up, score_7_up, safe, highres, ' +
  '1boy, young handsome swordsman, white and teal robes, long flowing hair, ' +
  'holding a glowing cyan sword, wind element, green aura, floating leaves around, ' +
  'determined expression, full body, dynamic pose, simple background, looking at viewer';

const workflow = JSON.parse(fs.readFileSync(WORKFLOW_PATH, 'utf8'));

console.log('提交测试生成...');
const t0 = Date.now();
const res = await generateOne(workflow, {
  prompt,
  seed: 123456,
  outPath: OUT_PATH,
  timeoutMs: 240000,
});
const ms = Date.now() - t0;
const size = fs.statSync(OUT_PATH).size;
console.log(`✅ 完成 (${(ms / 1000).toFixed(1)}s, ${(size / 1024).toFixed(0)}KB)`);
console.log('文件:', res.outPath);
