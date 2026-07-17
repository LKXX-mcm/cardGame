// ============================================================
// ComfyUI API 客户端: 提交工作流 / 轮询结果 / 下载图片
// 仅用 Node 内置 fetch,无第三方依赖。
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const DEFAULT_BASE = 'https://cf.image-edit-bot.top';

/** 提交工作流到队列,返回 prompt_id */
export async function submit(workflow, baseUrl = DEFAULT_BASE, clientId = 'cardgen') {
  const body = { prompt: workflow, client_id: clientId };
  const res = await fetch(`${baseUrl}/prompt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`提交失败 HTTP ${res.status}: ${text.slice(0, 500)}`);
  }
  const json = JSON.parse(text);
  if (json.error) {
    throw new Error(`工作流错误: ${typeof json.error === 'string' ? json.error : JSON.stringify(json.error).slice(0, 500)}`);
  }
  if (!json.prompt_id) throw new Error(`未返回 prompt_id: ${text.slice(0, 300)}`);
  return json.prompt_id;
}

/** 轮询直到任务完成,返回 history 条目 */
export async function wait(promptId, opts = {}) {
  const { baseUrl = DEFAULT_BASE, timeoutMs = 180000, pollMs = 2500 } = opts;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await fetch(`${baseUrl}/history/${promptId}`);
    if (res.ok) {
      const hist = await res.json();
      const entry = hist[promptId];
      if (entry) {
        // 有 outputs 或状态结束
        const status = entry.status || {};
        const nodeErrs = status.messages?.filter?.((m) => m[0] === 'execution_error') || [];
        if (nodeErrs.length) {
          throw new Error('节点执行错误: ' + JSON.stringify(nodeErrs[0]).slice(0, 500));
        }
        if (entry.outputs && Object.keys(entry.outputs).length > 0) {
          return entry;
        }
        if (status.completed === false && status.status_str && !status.status_str.includes('success')) {
          // 仍在执行 / 排队,继续等
        }
      }
    }
    await sleep(pollMs);
  }
  throw new Error(`超时(${timeoutMs}ms)未获取到结果 prompt_id=${promptId}`);
}

/** 从 history 条目里找出 SaveImage 节点的输出图片 */
export function extractImage(entry, saveNodeId = '56') {
  const node = entry.outputs?.[saveNodeId];
  if (!node || !node.images || !node.images.length) return null;
  return node.images[0]; // {filename, subfolder, type}
}

/** 下载图片到本地路径 */
export async function download(imgInfo, outPath, baseUrl = DEFAULT_BASE) {
  const { filename, subfolder = '', type = 'output' } = imgInfo;
  const params = new URLSearchParams({ filename, type });
  if (subfolder) params.set('subfolder', subfolder);
  const res = await fetch(`${baseUrl}/view?${params.toString()}`);
  if (!res.ok || !res.body) throw new Error(`下载失败 HTTP ${res.status}`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(outPath));
  return outPath;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** 完整生成一张图: 改提示词/种子 -> 提交 -> 等待 -> 下载 */
export async function generateOne(workflow, opts) {
  const { prompt, seed, outPath, baseUrl = DEFAULT_BASE, positiveNodeId = '6', seedNodeId = '3', saveNodeId = '56', clientId = 'cardgen', timeoutMs } = opts;
  // 深拷贝并改写节点
  const wf = JSON.parse(JSON.stringify(workflow));
  wf[positiveNodeId].inputs.text = prompt;
  // seed 可能很大,转字符串安全
  wf[seedNodeId].inputs.seed = seed;
  const promptId = await submit(wf, baseUrl, clientId);
  const entry = await wait(promptId, { baseUrl, ...(timeoutMs ? { timeoutMs } : {}) });
  const img = extractImage(entry, saveNodeId);
  if (!img) throw new Error('未找到输出图片(可能 RMBG 未产出)');
  await download(img, outPath, baseUrl);
  return { promptId, img, outPath };
}
