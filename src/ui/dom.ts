// ============================================================
// 轻量 DOM 辅助: el() / div() / btn() 等
// ============================================================
export type Falsy = null | undefined | false;

export interface ElProps {
  class?: string;
  id?: string;
  text?: string;
  html?: string;
  onclick?: (e: MouseEvent) => void;
  style?: Partial<CSSStyleDeclaration> | Record<string, string>;
  dataset?: Record<string, string>;
  attr?: Record<string, string>;
  title?: string;
}

type Child = Node | string | Falsy;

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: ElProps | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props) {
    if (props.class) node.className = props.class;
    if (props.id) node.id = props.id;
    if (props.text != null) node.textContent = props.text;
    if (props.html != null) node.innerHTML = props.html;
    if (props.onclick) node.addEventListener('click', props.onclick as EventListener);
    if (props.title) node.title = props.title;
    if (props.style) {
      const s = props.style as Record<string, string>;
      for (const k of Object.keys(s)) {
        if (k.startsWith('--')) {
          node.style.setProperty(k, s[k]);
        } else {
          (node.style as any)[k] = s[k];
        }
      }
    }
    if (props.dataset) {
      for (const k of Object.keys(props.dataset)) node.dataset[k] = props.dataset[k];
    }
    if (props.attr) {
      for (const k of Object.keys(props.attr)) node.setAttribute(k, props.attr[k]);
    }
  }
  appendChildren(node, children);
  return node;
}

function appendChildren(node: HTMLElement, children: Child[]) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (typeof c === 'string' || typeof c === 'number') {
      node.appendChild(document.createTextNode(String(c)));
    } else {
      node.appendChild(c as Node);
    }
  }
}

export const div = (cls?: string, ...children: Child[]) => el('div', cls ? { class: cls } : null, ...children);
export const span = (cls: string, text?: string) => el('span', { class: cls, text });

export function btn(text: string, cls: string, onclick: (e: MouseEvent) => void, disabled = false): HTMLButtonElement {
  const b = el('button', { class: cls, text, onclick: disabled ? undefined : onclick });
  if (disabled) b.disabled = true;
  return b;
}

/** 清空元素所有子节点 */
export function clear(node: HTMLElement) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/** 简写: 设置文本 */
export function setText(node: HTMLElement, text: string) {
  node.textContent = text;
}
