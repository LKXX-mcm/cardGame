// ============================================================
// 立绘加载工具: 优先用 ComfyUI 生成的透明 PNG,加载失败回退 emoji
// ============================================================
import { el } from './dom';

/** 卡牌立绘资源地址(放在 public/cards/{id}.png) */
export function artUrl(id: string): string {
  return `${import.meta.env.BASE_URL}cards/${id}.png`;
}

/**
 * 创建一个立绘节点: <img> 加载透明 PNG;失败则显示 emoji 文本回退。
 * @param id 卡牌模板 id
 * @param fallbackEmoji 回退用的 emoji
 * @param glow 可选发光色(drop-shadow)
 */
export function createArt(id: string, fallbackEmoji: string, glow?: string): HTMLElement {
  const wrap = el('div', { class: 'art-wrap' });
  const img = el('img', {
    class: 'art-img',
    attr: { src: artUrl(id), alt: '', loading: 'lazy', decoding: 'async' },
  });
  if (glow) img.style.filter = `drop-shadow(0 4px 10px ${glow}) drop-shadow(0 0 8px ${glow})`;
  let fallen = false;
  img.addEventListener('error', () => {
    if (fallen) return;
    fallen = true;
    img.remove();
    wrap.classList.add('art-fallback');
    wrap.appendChild(el('span', { class: 'art-emoji', text: fallbackEmoji }));
  });
  wrap.appendChild(img);
  return wrap;
}
