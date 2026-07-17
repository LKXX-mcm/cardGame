// ============================================================
// 入口: 初始化应用
// ============================================================
import { store } from './state/store';
import { startApp } from './app';
import './style.css';

// 启动时 tick 一次(恢复体力 / 每日重置检测)
store.tick();

const root = document.getElementById('app');
if (root) {
  startApp(root);
}
