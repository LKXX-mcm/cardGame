// 单张怪物立绘测试
import fs from 'node:fs';
import { generateOne } from './comfy-client.mjs';
import { allEnemySpecs } from './card-prompts.mjs';

const WORKFLOW_PATH = 'F:\\download\\anima-base-v1.0 (1).json';
const wf = JSON.parse(fs.readFileSync(WORKFLOW_PATH, 'utf8'));
const spec = allEnemySpecs().find((s) => s.id === 'dark_boss');
const t = Date.now();
await generateOne(wf, { prompt: spec.prompt, seed: 42, outPath: 'public/enemies/__etest.png', timeoutMs: 240000 });
console.log('怪物测试 OK', ((Date.now() - t) / 1000).toFixed(1) + 's', (fs.statSync('public/enemies/__etest.png').size / 1024).toFixed(0) + 'KB');
