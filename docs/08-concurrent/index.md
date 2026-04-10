<script setup>
import { concurrentSteps, suspenseSteps } from './steps-data.ts'
</script>

# Concurrent Mode

<span class="tag tag--source">packages/react-reconciler/src/ReactFiberWorkLoop.js</span>

Concurrent Mode 是 React 18 的核心特性，让 React 能够**同时准备多个版本的 UI**，并根据优先级决定显示哪个。

## 可中断渲染

<StepPlayer
  title="同步渲染 vs 并发渲染"
  :steps="concurrentSteps"
/>

## Suspense：抛出 Promise

<StepPlayer
  title="Suspense 内部机制"
  :steps="suspenseSteps"
/>

<InterviewCard question="Q52：什么是 Concurrent Mode？与同步渲染的架构区别？" :heat="5">

**同步渲染**：一次渲染必须从头执行到尾，无法中断。适合简单应用，但大型组件树会卡顿。

**Concurrent Mode**：
1. 渲染可以被中断、暂停、恢复或放弃
2. 多个更新可以同时存在，按优先级调度
3. 用户交互（高优先级）可以打断数据更新（低优先级）

**核心 API**：
- `createRoot()` 开启并发模式
- `startTransition()` 标记低优先级更新
- `useDeferredValue()` 延迟某个值的更新
- `Suspense` 声明式等待异步数据

</InterviewCard>

<InterviewCard question="Q53：Suspense 内部如何工作？'抛出 Promise'是什么意思？" :heat="4">

Suspense 的工作原理是利用 JavaScript 的 `throw` 机制传递"等待信号"：

1. **组件 throw 一个 Promise**：表示"我需要等待这个 Promise resolve"
2. **React 捕获**：在 beginWork 的 try/catch 中捕获，识别为 Suspense 信号而非错误
3. **显示 fallback**：找到最近的 `<Suspense>` 边界，渲染其 `fallback` prop
4. **监听 Promise**：在 Promise resolve 时重新调度渲染
5. **重新渲染**：这次组件能拿到数据，正常渲染，替换 fallback

这个模式让数据获取库（如 React Query、SWR）可以与 Suspense 集成，实现声明式的加载状态。

</InterviewCard>
