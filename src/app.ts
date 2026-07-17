// ============================================================
// 应用主框架: 路由 / 顶栏 / 底部导航 / 重渲染
// ============================================================
import { store } from './state/store';
import { el, clear } from './ui/dom';
import { renderTopBar, updateStaminaSub } from './ui/topbar';
import { renderHome } from './screens/home';
import { renderCharacters } from './screens/characters';
import { renderGacha } from './screens/gacha';
import { renderStage } from './screens/stage';
import { renderTasks } from './screens/tasks';
import { renderGallery } from './screens/gallery';
import { dailySummary, achievementSummary } from './systems/tasks';
import { launchBattle } from './screens/battle';

export type ScreenId = 'home' | 'characters' | 'gacha' | 'stage' | 'tasks' | 'gallery';

let current: ScreenId = 'home';
let appRoot: HTMLElement;
let screenContainer: HTMLElement;
let navBar: HTMLElement;

const NAV_ITEMS: { id: ScreenId; icon: string; label: string }[] = [
  { id: 'home', icon: '🏰', label: '主城' },
  { id: 'characters', icon: '👥', label: '角色' },
  { id: 'gacha', icon: '🎲', label: '抽卡' },
  { id: 'stage', icon: '🗺️', label: '副本' },
  { id: 'tasks', icon: '📜', label: '任务' },
];

export function navigate(screen: ScreenId) {
  current = screen;
  renderScreen();
  renderNav();
  // 滚动到顶
  screenContainer.scrollTo({ top: 0 });
}

export function getCurrent(): ScreenId {
  return current;
}

function renderScreen() {
  clear(screenContainer);
  let node: HTMLElement;
  switch (current) {
    case 'home': node = renderHome(); break;
    case 'characters': node = renderCharacters(); break;
    case 'gacha': node = renderGacha(); break;
    case 'stage': node = renderStage(); break;
    case 'tasks': node = renderTasks(); break;
    case 'gallery': node = renderGallery(); break;
    default: node = renderHome();
  }
  screenContainer.appendChild(node);
}

function renderNav() {
  clear(navBar);
  const ds = dailySummary();
  const as = achievementSummary();
  for (const item of NAV_ITEMS) {
    let badge = 0;
    if (item.id === 'tasks') badge = ds.claimable + as.claimable;
    const btn = el('button', {
      class: `nav-item${current === item.id ? ' active' : ''}`,
      onclick: () => navigate(item.id),
    },
      el('span', { class: 'nav-icon', text: item.icon }),
      el('span', { class: 'nav-label', text: item.label }),
    );
    if (badge > 0) {
      btn.appendChild(el('span', { class: 'nav-badge', text: String(badge) }));
    }
    navBar.appendChild(btn);
  }
}

function renderAll() {
  clear(appRoot);
  const topbar = renderTopBar();
  screenContainer = el('div', { class: 'screen-container' });
  navBar = el('nav', { class: 'bottom-nav' });
  appRoot.appendChild(topbar);
  appRoot.appendChild(screenContainer);
  appRoot.appendChild(navBar);
  renderScreen();
  renderNav();
}

/** 仅刷新顶栏数值(轻量),用于频繁更新 */
function refreshTopBar() {
  const oldTopbar = appRoot.querySelector('.topbar');
  if (oldTopbar) {
    oldTopbar.replaceWith(renderTopBar());
  }
}

export function startApp(root: HTMLElement) {
  appRoot = root;
  renderAll();
  // 订阅 store 变化 -> 整屏重渲染
  store.subscribe(() => {
    refreshTopBar();
    renderScreen();
    renderNav();
  });
  // 顶栏体力倒计时每秒刷新
  setInterval(() => {
    store.tick();
    const sub = appRoot.querySelector('#stamina-sub');
    if (sub) updateStaminaSub(sub as HTMLElement);
  }, 1000);
}

// 暴露战斗入口供 stage 调用
export { launchBattle };
