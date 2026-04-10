<script setup>
import { schedulerSteps } from './steps-data.ts'
</script>

# Scheduler & 优先级

<span class="tag tag--source">packages/scheduler/src/Scheduler.js</span>
<span class="tag tag--source">packages/react-reconciler/src/ReactFiberLane.js</span>

## 为什么需要 Scheduler？

React 需要根据更新的来源决定优先级：用户点击应该立即响应，数据加载可以稍后处理。Scheduler 是独立的调度包，负责按优先级排队和执行任务。

## Lanes 优先级模型

React 18 用 **Lanes（车道）** 替代了旧的 expiration time 模型。Lanes 是一个 31 位的位掩码，每个 bit 代表一种优先级：

```javascript
// packages/react-reconciler/src/ReactFiberLane.js
export const NoLanes = 0b0000000000000000000000000000000;
export const SyncLane = 0b0000000000000000000000000000001;       // 最高优先级（用户输入）
export const InputContinuousLane = 0b0000000000000000000000000000100;
export const DefaultLane = 0b0000000000000000000000000010000;    // 普通更新
export const TransitionLane1 = 0b0000000000000000000000001000000; // startTransition
export const IdleLane = 0b0100000000000000000000000000000;       // 最低优先级
```

**位运算的优势**：可以用一次位运算同时处理多个优先级，合并、检测、移除都是 O(1)。

## MessageChannel 调度机制

<StepPlayer
  title="Scheduler 如何用 MessageChannel 实现时间切片"
  :steps="schedulerSteps"
/>

<InterviewCard question="Q29：什么是 Lanes？如何替代旧的 expiration time 模型？" :heat="4">

**旧模型（expiration time）**：每个更新有一个过期时间戳，数字越大优先级越低。缺点：无法表示"同时存在多个不同优先级的更新"，合并计算复杂。

**新模型（Lanes）**：用 31 位二进制位图，每个 bit 代表一种优先级通道。

优势：
- **批量操作**：`lanes & mask` 一次检查多个优先级
- **合并**：`lanes1 | lanes2` 合并两个更新集合
- **移除**：`lanes & ~lane` 移除某个优先级
- **表达力强**：可以同时标记多个并发更新

</InterviewCard>

<InterviewCard question="Q30：startTransition 如何工作？" :heat="5">

`startTransition` 把回调中的 `setState` 标记为 **TransitionLane**（低优先级）：

```javascript
startTransition(() => {
  setSearchResults(results); // 这个更新被标记为 Transition 优先级
});
```

TransitionLane 的优先级低于 SyncLane（用户输入）。如果用户在 Transition 更新进行中输入了新内容，React 会：
1. 中断当前 Transition 渲染
2. 先处理用户输入（高优先级）
3. 再重新开始 Transition 渲染（可能基于新的输入）

这就是"并发特性"的核心：高优先级更新可以打断低优先级更新。

</InterviewCard>
