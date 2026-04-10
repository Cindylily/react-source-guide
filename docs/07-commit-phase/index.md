<script setup>
import { commitSteps } from './steps-data.ts'
</script>

# Commit 阶段

<span class="tag tag--source">packages/react-reconciler/src/ReactFiberCommitWork.js</span>

Commit 阶段是 React 渲染的最后一步，**不可中断**。它将 Render 阶段收集的所有副作用（effectList）同步应用到真实 DOM。

## 三个子阶段

<StepPlayer
  title="Commit 三阶段详解"
  :steps="commitSteps"
/>

## useEffect vs useLayoutEffect 执行时机

```
Render 阶段（可中断）
    ↓
Commit 阶段（不可中断）
    ├── beforeMutation：调度 useEffect（异步）
    ├── mutation：执行 useLayoutEffect destroy（同步）
    └── layout：执行 useLayoutEffect create（同步）
           ↓
        浏览器绘制
           ↓
        useEffect destroy → useEffect create（异步，宏任务）
```

<InterviewCard question="Q15：Commit 三个子阶段各做什么？" :heat="4">

- **beforeMutation**：DOM 变更前。调用 `getSnapshotBeforeUpdate`，异步调度 `useEffect`
- **mutation**：操作真实 DOM（插入、更新、删除）。执行 `useLayoutEffect` 的清理函数
- **layout**：DOM 已更新。执行 `useLayoutEffect` 的 create 函数，执行 `componentDidMount/Update`，赋值 ref，切换 `root.current`

**为什么 Commit 不可中断**：Commit 阶段直接操作 DOM，如果中断会导致用户看到不完整的 UI（撕裂）。

</InterviewCard>

<InterviewCard question="Q40：useEffect 和 useLayoutEffect 的区别？何时用 useLayoutEffect？" :heat="5">

| | useEffect | useLayoutEffect |
|---|---|---|
| 执行时机 | 浏览器绘制**后**，异步 | DOM 更新**后**、绘制**前**，同步 |
| 是否阻塞绘制 | 否 | 是 |
| SSR | 支持（服务端不执行） | 警告（服务端不执行） |

**何时用 useLayoutEffect**：
- 需要在 DOM 更新后立即读取布局信息（`getBoundingClientRect`）
- 需要在浏览器绘制前同步修改 DOM，避免闪烁
- 例如：tooltip 定位、动画初始状态设置

大多数情况用 `useEffect`，只有需要同步读写 DOM 时才用 `useLayoutEffect`。

</InterviewCard>
