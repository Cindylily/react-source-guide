<div align="center">

# ⚛️ React 源码学习手册

**结构化 · 可视化 · 交互式 · 面试题驱动**

基于 React 18 源码深度解析，涵盖 React 19 新特性

![VitePress](https://img.shields.io/badge/VitePress-1.6-646CFF?logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-18%2F19-61DAFB?logo=react&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vue.js&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

[开始学习](#快速开始) · [内容模块](#内容模块) · [面试题索引](#面试题)

</div>

---

## 为什么做这个？

网上的 React 源码文章要么太浅（只讲概念），要么太深（直接贴源码）。真正缺的是**一边看代码、一边看效果、一边能暂停思考**的学习方式。

这本手册把 React 18/19 的核心源码拆解成可以逐步演示的交互式内容——每个渲染阶段都能暂停，每棵 Fiber 树都能点开看字段，每道面试题都有源码作为答案依据。

---

## 特性

| 功能 | 说明 |
|------|------|
| 🎬 **步骤播放器** | 渲染流程逐步演示，支持暂停 / 继续 / 上一步，代码高亮与可视化图同步联动 |
| 🌳 **Fiber 树可视化** | SVG 交互图，点击节点查看 tag / flags / alternate 等完整字段，current / workInProgress 颜色区分 |
| 🔥 **面试题热度** | 83 道题按热度 🔥~🔥🔥🔥🔥🔥 标注，结合源码给出答案，不是背八股 |
| 📦 **源码路径对应** | 每章标注对应的 React 源码文件，方便对照阅读 |
| 🔗 **模块关联** | 每道面试题链接到对应源码章节，答案有出处 |
| ✨ **React 19 专章** | ref as prop、use()、Server Actions、React Compiler、useOptimistic 等 |

---

## 内容模块

```
模块 1：JSX & React Elements     react/src/jsx/ReactJSXElement.js
模块 2：Fiber 架构               react-reconciler/src/ReactFiber.js
模块 3：Reconciliation & Diff    react-reconciler/src/ReactFiberBeginWork.js
模块 4：Scheduler & 优先级       scheduler/src/Scheduler.js + ReactFiberLane.js
模块 5：Hooks 内部实现           react-reconciler/src/ReactFiberHooks.js
模块 6：Commit 阶段              react-reconciler/src/ReactFiberCommitWork.js
模块 7：Concurrent Mode          react-reconciler/src/ReactFiberWorkLoop.js
模块 8：React 19 新特性 ✨       可选学习
```

---

## 面试题

共 **83 道** React 源码相关面试题，按模块归类，标注出现频率热度：

- 🔥🔥🔥🔥🔥 **必考**：Fiber 是什么、可中断渲染原理、Diff O(n)、index 作 key 的问题、Hooks 链表结构、useEffect vs useLayoutEffect、Concurrent Mode、startTransition...
- 🔥🔥🔥🔥 **高频**：双缓冲机制、Lanes 优先级、useState 源码、useMemo 原理、ref as prop...
- 🔥🔥🔥 **常考**：MessageChannel 调度、Server Actions、React Compiler...

---

## 技术栈

- **[VitePress](https://vitepress.dev/)** — 文档框架
- **[Vue 3](https://vuejs.org/)** — 交互组件（Fiber 树、步骤播放器等）
- **SVG** — Fiber 树可视化渲染

---

## 快速开始

```bash
git clone https://github.com/Cindylily/react-source-guide.git
cd react-source-guide
npm install
npm run dev
```

访问 [http://localhost:5173](http://localhost:5173) 即可开始学习。

---

## 贡献

欢迎提 Issue 或 PR，包括但不限于：

- 补充缺失的子页面内容
- 修正源码解释中的错误
- 新增面试题或更新热度标注
- 完善 React 19 模块内容

---

<div align="center">

如果这个项目对你有帮助，欢迎点个 ⭐

</div>
