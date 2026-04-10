# 面试题索引

共 **83** 道 React 源码相关面试题（含 React 19 新特性），按模块归类。

热度说明：🔥 = 偶尔考到 / 🔥🔥🔥 = 高频 / 🔥🔥🔥🔥🔥 = 必考

---

## 模块 1：JSX & React Elements

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q2 | React element 是什么？与组件有什么区别？JSX 如何编译？ | 🔥🔥🔥 | [JSX 编译过程](/02-jsx-elements/jsx-transform) |
| Q6 | React 如何用 key 在 reconciliation 中追踪元素身份？ | 🔥🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |
| Q7 | Virtual DOM 和 Shadow DOM 的区别？ | 🔥🔥 | [JSX & Elements](/02-jsx-elements/) |

## 模块 2：Fiber 架构

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q9 | 什么是 React Fiber？为什么引入它？ | 🔥🔥🔥🔥🔥 | [Fiber 架构](/03-fiber-architecture/) |
| Q10 | Fiber 节点的数据结构，child/return/sibling 如何构成树？ | 🔥🔥🔥🔥 | [Fiber 节点结构](/03-fiber-architecture/fiber-node) |
| Q11 | 什么是双缓冲技术？current 树和 workInProgress 树的区别？ | 🔥🔥🔥🔥 | [双缓冲树](/03-fiber-architecture/double-buffering) |
| Q12 | Fiber 如何实现可中断渲染？ | 🔥🔥🔥🔥🔥 | [工作循环](/03-fiber-architecture/work-loop) |
| Q13 | 什么是时间切片？React 如何避免阻塞主线程？ | 🔥🔥🔥🔥 | [Concurrent Mode](/08-concurrent/) |
| Q14 | Render 阶段和 Commit 阶段的区别？为什么 Render 可中断但 Commit 不行？ | 🔥🔥🔥🔥🔥 | [Reconciliation](/04-reconciliation/) |
| Q15 | Commit 阶段的三个子阶段：beforeMutation、mutation、layout？ | 🔥🔥🔥🔥 | [Commit 阶段](/07-commit-phase/) |
| Q16 | 为什么 React 用 MessageChannel 而不是 requestIdleCallback？ | 🔥🔥🔥 | [MessageChannel 调度](/05-scheduler/message-channel) |
| Q17 | workLoopConcurrent 和 workLoopSync 的区别？ | 🔥🔥🔥 | [工作循环](/03-fiber-architecture/work-loop) |
| Q18 | effectList / subtreeFlags 是什么？如何收集和消费副作用？ | 🔥🔥🔥 | [Commit 阶段](/07-commit-phase/) |

## 模块 3：Reconciliation & Diff

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q3 | React Diff 算法如何工作？为什么是 O(n)？ | 🔥🔥🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |
| Q4 | Diff 算法遇到元素类型变化时如何处理？ | 🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |
| Q5 | 为什么不能用数组 index 作为 key？ | 🔥🔥🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |
| Q19 | React 默认渲染行为：父组件渲染时子组件一定重渲染吗？ | 🔥🔥🔥🔥 | [Reconciliation](/04-reconciliation/) |
| Q20 | React 组件重渲染的唯一触发条件是什么？ | 🔥🔥🔥🔥 | [Reconciliation](/04-reconciliation/) |
| Q21 | React 18 的自动批处理（automatic batching）是什么？ | 🔥🔥🔥 | [Reconciliation](/04-reconciliation/) |
| Q23 | 同一位置的组件类型变化时，React 如何处理状态？ | 🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |
| Q24 | React 如何保留或重置相同位置的组件状态？ | 🔥🔥🔥🔥 | [Diff 算法](/04-reconciliation/diff-algorithm) |

## 模块 4：Scheduler & 优先级

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q28 | React Scheduler 如何分配优先级？ | 🔥🔥🔥 | [Lanes 模型](/05-scheduler/lanes) |
| Q29 | 什么是 Lanes？如何替代旧的 expiration time 模型？ | 🔥🔥🔥🔥 | [Lanes 模型](/05-scheduler/lanes) |
| Q30 | startTransition 的作用？如何告诉 Scheduler 更新可被中断？ | 🔥🔥🔥🔥🔥 | [startTransition](/05-scheduler/start-transition) |
| Q31 | useDeferredValue 与 useTransition 的区别？ | 🔥🔥🔥🔥 | [startTransition](/05-scheduler/start-transition) |
| Q32 | React 如何防止低优先级更新被饿死（starvation）？ | 🔥🔥 | [Lanes 模型](/05-scheduler/lanes) |
| Q33 | MessageChannel 在 Scheduler 中的作用？ | 🔥🔥🔥 | [MessageChannel 调度](/05-scheduler/message-channel) |

## 模块 5：Hooks 内部实现

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q34 | Hooks 如何存储？解释 memoizedState 链表结构 | 🔥🔥🔥🔥🔥 | [Hooks 概述](/06-hooks/) |
| Q35 | 为什么 Hooks 不能在条件语句中调用？ | 🔥🔥🔥🔥🔥 | [Hooks 概述](/06-hooks/) |
| Q36 | useState 内部如何工作？mount 和 update dispatcher 的区别？ | 🔥🔥🔥🔥 | [useState / useReducer](/06-hooks/use-state) |
| Q37 | 什么是 hook dispatcher？ | 🔥🔥🔥 | [useState / useReducer](/06-hooks/use-state) |
| Q38 | useReducer 和 useState 在源码层面的关系？ | 🔥🔥🔥🔥 | [Hooks 概述](/06-hooks/) |
| Q39 | useEffect 闭包如何捕获 props 和 state？ | 🔥🔥🔥🔥🔥 | [useEffect](/06-hooks/use-effect) |
| Q40 | useEffect 和 useLayoutEffect 的区别？ | 🔥🔥🔥🔥🔥 | [useEffect](/06-hooks/use-effect) |
| Q41 | useRef 如何跨渲染保持可变值？ | 🔥🔥🔥 | [useState / useReducer](/06-hooks/use-state) |
| Q42 | useMemo 内部如何工作？ | 🔥🔥🔥🔥 | [useMemo / useCallback](/06-hooks/use-memo) |
| Q43 | useCallback 和 useMemo 的实现关系？ | 🔥🔥🔥🔥 | [useMemo / useCallback](/06-hooks/use-memo) |
| Q44 | useContext 变化时为什么所有消费者都重渲染？ | 🔥🔥🔥🔥 | [useState / useReducer](/06-hooks/use-state) |

## 模块 6：Commit 阶段

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q15 | Commit 三个子阶段各做什么？ | 🔥🔥🔥🔥 | [Commit 概述](/07-commit-phase/) |
| Q40b | useLayoutEffect 在 Commit 哪个阶段执行？ | 🔥🔥🔥🔥🔥 | [layout 阶段](/07-commit-phase/layout) |

## 模块 7：Concurrent Mode

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| Q52 | 什么是 Concurrent Mode？与同步渲染的架构区别？ | 🔥🔥🔥🔥🔥 | [Concurrent Mode](/08-concurrent/) |
| Q53 | Suspense 内部如何工作？"抛出 Promise"是什么意思？ | 🔥🔥🔥🔥 | [Suspense 机制](/08-concurrent/suspense) |
| Q13b | 时间切片如何工作？ | 🔥🔥🔥🔥 | [可中断渲染](/08-concurrent/interruptible) |
| Q14b | 为什么 Render 阶段可中断但 Commit 阶段不行？ | 🔥🔥🔥🔥🔥 | [可中断渲染](/08-concurrent/interruptible) |

## 模块 8：React 19 新特性 <Badge type="tip" text="可选" />

| # | 题目 | 热度 | 对应章节 |
|---|------|:----:|---------|
| R1 | React 19 中 ref 为什么可以作为普通 prop 传递？forwardRef 发生了什么？ | 🔥🔥🔥🔥 | [ref as prop](/10-react19/#ref-作为普通-prop) |
| R2 | use() Hook 是什么？与 useEffect 有什么本质区别？ | 🔥🔥🔥🔥🔥 | [use() Hook](/10-react19/#use-hook) |
| R3 | Server Actions 的工作原理？与传统 API 调用有什么不同？ | 🔥🔥🔥 | [Server Actions](/10-react19/#server-actions) |
| R4 | React Compiler 如何实现自动 memoization？与手动 useMemo 的区别？ | 🔥🔥🔥🔥 | [React Compiler](/10-react19/#react-compiler) |
| R5 | useOptimistic 的原理？如何实现乐观更新？ | 🔥🔥🔥 | [useOptimistic](/10-react19/#useoptimistic) |
| R6 | React 19 的 Actions 模式是什么？useActionState 如何工作？ | 🔥🔥🔥 | [Actions 模式](/10-react19/#actions-模式) |
| R7 | React 19 对 hydration 错误处理做了哪些改进？ | 🔥🔥 | [其他改进](/10-react19/#其他改进) |

---

> 热度基于国内外主流面试平台（掘金、牛客、Glassdoor、LeetCode Discuss）的题目出现频率综合评估。
