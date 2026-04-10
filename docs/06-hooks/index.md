<script setup>
import { hookListSteps, hookOrderSteps } from './steps-data.ts'
</script>

# Hooks 内部实现

<span class="tag tag--source">react-reconciler/src/ReactFiberHooks.js</span>

Hooks 是 React 16.8 引入的特性，但它的实现原理远比 API 层面复杂得多。

## Hooks 存储在哪里？

每个函数组件对应的 Fiber 节点有一个 `memoizedState` 字段。**Hooks 就以链表的形式存储在这个字段上**。

```javascript
// 每个 Hook 的数据结构
{
  memoizedState: any,    // Hook 存储的值（useState 的 state，useEffect 的 effect 对象...）
  baseState: any,        // 计算 state 的基础值（用于优先级打断时的恢复）
  baseQueue: Update | null,
  queue: UpdateQueue | null,  // 更新队列（useState 的 dispatch 触发的更新）
  next: Hook | null,     // 指向下一个 Hook
}
```

---

## Hook 链表可视化

<StepPlayer
  title="useState 链表：从 mount 到 update"
  :steps="hookListSteps"
/>

---

## 为什么 Hooks 不能在条件语句中调用？

<StepPlayer
  title="条件调用 Hook 导致链表错位"
  :steps="hookOrderSteps"
/>

---

## useState vs useReducer

`useState` 在源码层面就是 `useReducer` 的特殊情况：

```javascript
// useState 的 mount 实现
function mountState(initialState) {
  return mountReducer(basicStateReducer, initialState);
}

// basicStateReducer：如果 action 是函数就调用，否则直接返回
function basicStateReducer(state, action) {
  return typeof action === 'function' ? action(state) : action;
}

// 所以 setCount(prev => prev + 1) 和 setCount(count + 1) 都能工作
```

---

<InterviewCard question="Q34：Hooks 是如何存储的？解释 memoizedState 链表结构" :heat="5">

每个函数组件的 Fiber 节点有一个 `memoizedState` 字段，**指向该组件所有 Hook 组成的链表头**。

每个 Hook 对象结构：
```javascript
{
  memoizedState: any,   // Hook 的值
  queue: UpdateQueue,   // 更新队列（仅 useState/useReducer）
  next: Hook | null,    // 下一个 Hook
}
```

React 在 mount 时按调用顺序创建链表，在 update 时按相同顺序遍历链表。这就是为什么 Hook 调用顺序必须固定。

</InterviewCard>

<InterviewCard question="Q35：为什么 Hooks 不能在条件语句中调用？" :heat="5">

React 通过**调用顺序**来识别每个 Hook 对应链表中的哪个节点。

- Mount 时：按顺序创建 Hook 链表
- Update 时：按顺序从链表取 Hook

如果条件语句导致某次渲染跳过了某个 Hook，调用顺序就发生了变化，React 会把链表中的 Hook 错误地分配给后面的 Hook 调用，导致状态错乱。

React 在开发模式下会检测 Hook 数量变化并抛出错误：`Rendered more hooks than during the previous render`。

</InterviewCard>

<InterviewCard question="Q38：useReducer 和 useState 的关系" :heat="4">

在源码层面，**`useState` 是 `useReducer` 的语法糖**：

```javascript
// useState 就是用了一个内置 reducer 的 useReducer
function mountState(initialState) {
  return mountReducer(basicStateReducer, initialState);
}

// basicStateReducer：
function basicStateReducer(state, action) {
  return typeof action === 'function' ? action(state) : action;
}
```

所以 `setState(newValue)` 等价于 `dispatch(newValue)`，`setState(prev => prev + 1)` 等价于 `dispatch(prev => prev + 1)`。

</InterviewCard>
