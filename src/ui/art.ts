// ============================================================
// 立绘加载工具: 优先用 ComfyUI 生成的透明 PNG,加载失败回退 emoji
// ============================================================
import { el } from './dom';

/** 立绘资源地址(默认 public/cards/{id}.png,怪物在 public/enemies/) */
export function artUrl(id: string, folder = 'cards'): string {
  return `${import.meta.env.BASE_URL}${folder}/${id}.png`;
}

/**
 * 创建一个立绘节点: <img> 加载透明 PNG;失败则显示 emoji 文本回退。
 * @param id 资源名(卡牌模板 id 或怪物名)
 * @param fallbackEmoji 回退用的 emoji
 * @param glow 可选发光色(drop-shadow)
 * @param folder 资源目录,默认 cards
 */
export function createArt(id: string, fallbackEmoji: string, glow?: string, folder = 'cards'): HTMLElement {
  const wrap = el('div', { class: 'art-wrap' });
  const img = el('img', {
    class: 'art-img',
    attr: { src: artUrl(id, folder), alt: '', loading: 'lazy', decoding: 'async' },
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
