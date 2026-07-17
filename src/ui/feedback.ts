// ============================================================
// UI 反馈: Toast 轻提示 / Modal 弹窗 / 确认框
// ============================================================
import { el, div } from './dom';

let toastTimer: number | undefined;

export function toast(message: string, type: 'info' | 'success' | 'error' = 'info', duration = 2200) {
  let host = document.getElementById('toast-host');
  if (!host) {
    host = el('div', { class: 'toast-host', attr: { id: 'toast-host' } });
    document.body.appendChild(host);
  }
  const t = el('div', { class: `toast toast-${type}`, text: message });
  host.appendChild(t);
  // 入场动画
  requestAnimationFrame(() => t.classList.add('show'));
  const remove = () => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 250);
  };
  setTimeout(remove, duration);
  void toastTimer;
}

const modalRoot = () => document.getElementById('modal-root')!;

export function showModal(content: HTMLElement, opts: { closable?: boolean; wide?: boolean } = {}): { close: () => void } {
  const { closable = true, wide = false } = opts;
  const overlay = el('div', { class: 'modal-overlay' });
  const box = el('div', { class: `modal-box${wide ? ' modal-wide' : ''}` });
  if (closable) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
  }
  box.appendChild(content);
  overlay.appendChild(box);
  modalRoot().appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add('show'));
  function close() {
    overlay.classList.remove('show');
    setTimeout(() => overlay.remove(), 220);
  }
  return { close };
}

export function alertBox(title: string, bodyHtml: string): { close: () => void } {
  const wrap = div('alert-box');
  wrap.appendChild(el('h3', { class: 'alert-title', text: title }));
  wrap.appendChild(el('div', { class: 'alert-body', html: bodyHtml }));
  wrap.appendChild(
    el('div', { class: 'alert-actions' }, el('button', { class: 'btn btn-primary', text: '确定' })),
  );
  const modal = showModal(wrap);
  wrap.querySelector('button')!.addEventListener('click', modal.close);
  return modal;
}

export function confirmBox(message: string, onYes: () => void, opts: { yesText?: string; danger?: boolean } = {}) {
  const wrap = div('confirm-box');
  wrap.appendChild(el('div', { class: 'confirm-msg', text: message }));
  const actions = el('div', { class: 'alert-actions' });
  const modal = showModal(wrap, { closable: true });
  const no = el('button', { class: 'btn btn-ghost', text: '取消', onclick: modal.close });
  const yes = el('button', { class: `btn ${opts.danger ? 'btn-danger' : 'btn-primary'}`, text: opts.yesText || '确认', onclick: () => { modal.close(); onYes(); } });
  actions.appendChild(no);
  actions.appendChild(yes);
  wrap.appendChild(actions);
}
