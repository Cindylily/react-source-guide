# 总览：React 渲染全流程

在深入各个模块之前，先建立一张完整的地图。

## React 渲染的三大阶段

<WorkflowDiagram :stages="[
  {
    id: 'trigger',
    label: '触发更新',
    desc: '用户交互、setState、forceUpdate 等触发一次更新，Scheduler 根据优先级决定何时开始渲染',
    color: 'schedule',
    children: [
      { id: 'setState', label: 'setState', desc: '类组件状态更新', link: '/06-hooks/use-state' },
      { id: 'useState', label: 'useState dispatch', desc: 'Hook 状态更新', link: '/06-hooks/use-state' },
      { id: 'render', label: 'ReactDOM.render', desc: '首次渲染', link: '/03-fiber-architecture/' },
    ]
  },
  {
    id: 'reconcile',
    label: 'Render 阶段',
    desc: '可中断。React 遍历 Fiber 树，执行 beginWork / completeWork，收集副作用',
    color: 'render',
    children: [
      { id: 'beginWork', label: 'beginWork', desc: '处理当前 Fiber 节点', link: '/04-reconciliation/begin-work' },
      { id: 'diff', label: 'Diff 算法', desc: '新旧子节点对比', link: '/04-reconciliation/diff-algorithm' },
      { id: 'completeWork', label: 'completeWork', desc: '生成 DOM，收集 effectList', link: '/04-reconciliation/complete-work' },
    ]
  },
  {
    id: 'commit',
    label: 'Commit 阶段',
    desc: '不可中断。将 effectList 中的副作用同步到真实 DOM，执行生命周期和 Effect',
    color: 'commit',
    children: [
      { id: 'beforeMutation', label: 'beforeMutation', desc: '执行 getSnapshotBeforeUpdate', link: '/07-commit-phase/before-mutation' },
      { id: 'mutation', label: 'mutation', desc: '操作真实 DOM', link: '/07-commit-phase/mutation' },
      { id: 'layout', label: 'layout', desc: '执行 useLayoutEffect / componentDidMount', link: '/07-commit-phase/layout' },
    ]
  }
]" />

> 点击各阶段节点查看说明，点击子节点跳转对应章节。

---

## 学习路径建议

```
模块 1：JSX & Elements     ← 理解 React 的基本数据结构
    ↓
模块 2：Fiber 架构         ← 理解 React 的核心数据结构（最重要）
    ↓
模块 3：Reconciliation     ← 理解 Render 阶段如何工作
    ↓
模块 4：Scheduler          ← 理解优先级和可中断渲染的基础
    ↓
模块 5：Hooks 实现         ← 理解日常 API 的底层
    ↓
模块 6：Commit 阶段        ← 理解副作用如何落地到 DOM
    ↓
模块 7：Concurrent Mode    ← 综合以上所有知识
```

## 源码包对应关系

| 本手册模块 | React 源码包 | 核心文件 |
|-----------|------------|---------|
| JSX & Elements | `packages/react` | `ReactElement.js`, `jsx-runtime.js` |
| Fiber 架构 | `packages/react-reconciler` | `ReactFiber.js` |
| Reconciliation | `packages/react-reconciler` | `ReactFiberBeginWork.js`, `ReactChildFiber.js` |
| Scheduler | `packages/scheduler` | `Scheduler.js`, `ReactFiberLane.js` |
| Hooks | `packages/react-reconciler` | `ReactFiberHooks.js` |
| Commit | `packages/react-reconciler` | `ReactFiberCommitWork.js` |
| Concurrent | `packages/react-reconciler` | `ReactFiberWorkLoop.js` |

---

## 如何使用本手册

每个模块页面包含：

1. **概念解释** — 用图和文字说清楚是什么
2. **步骤播放器** — 一步步演示执行过程，可随时暂停
3. **Fiber 树可视化** — 点击节点查看内部字段
4. **源码片段** — 关键代码配合注释
5. **面试题** — 折叠展开，结合本章内容回答

> 建议按顺序学习，但每个模块也可独立阅读。
