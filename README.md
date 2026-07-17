# 星辰契约 · 卡牌养成游戏

一款纯 TypeScript + Vite 实现的单机卡牌养成游戏,数据使用 LocalStorage 本地存档,无需后端。

## 运行

```bash
npm install
npm run dev      # 启动开发服务器 (默认 http://localhost:5173)
npm run build    # 生产构建到 dist/
npm run preview  # 预览构建产物
```

## 游戏特性

| 系统 | 说明 |
|------|------|
| **7 大阶级** | 凡品 N / 良品 R / 稀有 SR / 史诗 SSR / 传说 UR / 神话 LR / 创世 GR,每阶 10 张共 **70 张**独特角色卡 |
| **抽卡** | 单抽 / 十连,概率公示,软保底(每 10 抽 SSR+)与硬保底(每 90 抽 UR+),十连翻牌动画 |
| **重复升星** | 重复抽到的角色转化为升星碎片,凑齐碎片 + 宝石可提升 **1~6 星**;满星后再抽溢出转化为宝石 |
| **养成升级** | 经验药水投喂升级(1~60 级)、升星、技能升级(影响倍率) |
| **多部位装备** | 武器 / 头盔 / 护甲 / 靴子 / 饰品 5 个部位,可装卸、强化(+1~+15) |
| **副本战斗** | 15 章节 × 6 关,含 Boss 关;速度回合制战斗,能量条 / 元素克制 / 暴击 / 治疗 / 减益,带回放动画与跳过 |
| **每日任务** | 5 个每日任务,每日 0 点自动重置进度与奖励 |
| **成就任务** | 14 个永久成就(收藏 / 通关 / 抽卡累计 / 满级满星 等) |
| **体力系统** | 自动恢复(每 5 分钟 +1),副本消耗 |
| **图鉴** | 全卡图鉴,未解锁显示剪影 |

## 项目结构

```
src/
├── types.ts              # 全部类型定义
├── config.ts             # 可调数值常量
├── data/                 # 静态数据(角色卡 / 装备 / 副本 / 任务)
│   ├── cardData.ts       #   70 张角色卡 + 阶级/元素/概率表
│   ├── equipData.ts      #   5 部位装备
│   ├── stageData.ts      #   15 章程序化副本
│   └── taskData.ts       #   每日 + 成就任务
├── state/store.ts        # 中央状态(单例 + 发布订阅 + 存档)
├── systems/              # 游戏逻辑(无 UI)
│   ├── stats.ts          #   战力/属性计算
│   ├── gacha.ts          #   抽卡
│   ├── training.ts       #   升级/升星/升技能
│   ├── equipment.ts      #   装备
│   ├── battle.ts         #   战斗引擎(带状态快照的事件流)
│   ├── stage.ts          #   副本结算
│   └── tasks.ts          #   任务进度/领取
├── ui/                   # UI 辅助(dom / topbar / card / feedback)
├── screens/              # 各界面(home/characters/gacha/stage/tasks/gallery/battle/characterDetail)
├── app.ts                # 路由 + 顶栏 + 底部导航
├── main.ts               # 入口
└── style.css             # 全局样式(阶级配色 / 卡牌质感 / 动画)
```

## 存档

游戏进度自动保存到浏览器的 `localStorage`(键名 `card_ascension_save_v1`)。主界面底部提供「重置存档」入口。

## 角色立绘(ComfyUI 批量生成)

70 张角色立绘为透明背景 PNG,存放在 `public/cards/{id}.png`,由 ComfyUI(`anima-base-v1.0` 模型 + RMBG 去背景)批量生成,游戏内卡牌/抽卡/战斗界面优先加载立绘,加载失败自动回退 emoji。

重新生成立绘(需可访问的 ComfyUI 实例与工作流):

```bash
# 生成单张测试
node scripts/gen-test.mjs
# 批量生成全部(支持断点续跑、失败重试)
node scripts/gen-all.mjs                # 跳过已存在
node scripts/gen-all.mjs --force        # 全部重新生成
node scripts/gen-all.mjs --only=c3_01,c5_04   # 只生成指定卡
```

- ComfyUI 地址与工作流路径在 `scripts/comfy-client.mjs` / `scripts/gen-all.mjs` 顶部配置(`WORKFLOW_PATH`、`DEFAULT_BASE`)。
- 提示词清单在 [scripts/card-prompts.mjs](scripts/card-prompts.mjs):每张卡含「主体 + 外观关键词」,元素色调 / 角色姿态 / 阶级精致度由 `buildPrompt()` 自动叠加,确保与游戏内元素颜色一致、精致度随阶级递增。
- 卡牌 id → 元素/定位/阶级映射(`CARD_META`)需与 `src/data/cardData.ts` 保持同步。

