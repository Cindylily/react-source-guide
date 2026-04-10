# React 19 新特性

<script setup>
import { refSteps, useHookSteps, serverActionSteps, compilerSteps } from './steps-data.ts'
</script>

::: tip 可选学习模块
本模块基于 **React 19**（2024年12月正式发布）。内容与前面 React 18 源码模块相互独立，可按需学习。
:::

React 19 的核心主题是**简化**：减少样板代码，让常见模式变成内置能力。

---

## ref 作为普通 prop

**React 18 及以前**：函数组件无法直接接收 `ref`，必须用 `forwardRef` 包裹。

**React 19**：`ref` 成为普通 prop，直接解构即可。

<StepPlayer
  title="forwardRef → 直接接收 ref"
  :steps="refSteps"
/>

<InterviewCard question="R1：React 19 中 ref 为什么可以作为普通 prop 传递？forwardRef 发生了什么？" :heat="4">

**原因**：React 19 改变了 Fiber reconciliation 中对 `ref` 的处理方式。

React 18 源码中，`ref` 在创建 Fiber 时被单独提取出来（`coerceRef`），不放入 `pendingProps`，所以函数组件的 props 参数里没有 `ref`。

React 19 去掉了这个特殊处理，`ref` 直接作为普通 prop 传递，函数组件可以像其他 prop 一样接收它。

**forwardRef 的命运**：React 19 中 `forwardRef` 仍然可用（向后兼容），但已被标记为 deprecated，会在未来版本移除。官方建议直接用 `ref` prop。

</InterviewCard>

---

## use() Hook

`use()` 是 React 19 引入的新 Hook，可以在**渲染期间**读取 Promise 或 Context 的值。

<StepPlayer
  title="use() Hook 的两种用法"
  :steps="useHookSteps"
/>

<InterviewCard question="R2：use() Hook 是什么？与 useEffect 有什么本质区别？" :heat="5">

**use() 的本质**：在渲染期间同步读取异步数据源（Promise / Context）的工具。

**与 useEffect 的根本区别**：

| | use() | useEffect |
|---|---|---|
| 执行时机 | 渲染期间（同步） | 渲染后（异步） |
| 用途 | 读取值 | 执行副作用 |
| 是否在链表中 | 否（特殊处理） | 是 |
| 条件调用 | ✅ 允许 | ❌ 不允许 |
| 服务端 | ✅ 支持 | ❌ 不执行 |

**实现原理**：`use(promise)` 检查 Promise 的状态（fulfilled/rejected/pending）。如果 pending，throw 这个 Promise，触发最近的 Suspense 显示 fallback；resolve 后重新渲染，这次直接返回值。

</InterviewCard>

---

## Actions 模式

React 19 引入了 **Actions** 的概念：处理异步状态变化（加载、错误、乐观更新）的标准化模式。

```javascript
// 旧方式：手动管理 loading/error 状态
function UpdateName() {
  const [name, setName] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit() {
    setIsPending(true);
    try {
      await updateName(name);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsPending(false);
    }
  }
}

// React 19：useActionState 自动管理
function UpdateName() {
  const [error, submitAction, isPending] = useActionState(
    async (prevState, formData) => {
      const name = formData.get('name');
      const error = await updateName(name);
      if (error) return error; // 返回错误状态
      return null;
    },
    null // 初始 state
  );

  return (
    <form action={submitAction}>
      <input name="name" />
      {isPending && <Spinner />}
      {error && <p>{error}</p>}
      <button disabled={isPending}>提交</button>
    </form>
  );
}
```

---

## Server Actions

Server Actions 让客户端组件可以直接调用服务端函数，无需手写 API 路由。

<StepPlayer
  title="Server Actions 工作流程"
  :steps="serverActionSteps"
/>

<InterviewCard question="R3：Server Actions 的工作原理？与传统 API 调用有什么不同？" :heat="3">

**传统方式**：前端定义 fetch 函数 → 后端定义 API 路由 → 前端调用 → 处理响应。需要维护两套代码。

**Server Actions 原理**：
1. 构建时，编译器识别 `"use server"` 标记的函数，生成唯一 ID
2. 客户端的函数引用被替换为一个 RPC stub（发送 POST 请求的函数）
3. 调用时，React 序列化参数（支持 FormData、普通对象等），发送到框架的 Action 端点
4. 服务端根据 ID 找到对应函数执行，返回结果（RSC Payload 格式）
5. React 用返回的 RSC Payload 更新 UI（可触发 revalidation）

**与传统 API 的区别**：
- 无需手写 API 路由和 fetch 函数
- 类型安全（TypeScript 跨越服务端/客户端）
- 自动集成 Suspense 和错误边界
- 但：只能在支持的框架（Next.js App Router 等）中使用

</InterviewCard>

---

## React Compiler

React Compiler（原名 React Forget）是一个**编译时优化工具**，自动为组件和 Hook 添加 memoization，无需手动写 `useMemo` / `useCallback` / `memo`。

<StepPlayer
  title="React Compiler 自动 memoization"
  :steps="compilerSteps"
/>

<InterviewCard question="R4：React Compiler 如何实现自动 memoization？与手动 useMemo 的区别？" :heat="4">

**原理**：React Compiler 是一个 Babel/SWC 插件，在构建时对组件代码做静态分析：
1. 构建**数据流图**，追踪每个变量的依赖关系
2. 分析哪些值在渲染间可能变化（props、state、context）
3. 自动插入缓存调用（内部使用 `useMemoCache` Hook）

**与手动 useMemo 的区别**：

| | 手动 useMemo | React Compiler |
|---|---|---|
| 时机 | 运行时检查依赖 | 编译时静态分析 |
| 粒度 | 开发者决定 | 编译器自动判断，粒度更细 |
| 出错风险 | 依赖数组遗漏 | 无依赖数组，不会遗漏 |
| 代码量 | 大量样板代码 | 零样板 |

**限制**：只能优化符合 React 规则的代码（纯函数、不修改 props 等）。违反规则的组件会被跳过优化。

</InterviewCard>

---

## useOptimistic

`useOptimistic` 让 UI 在异步操作完成前就显示预期结果，操作失败时自动回滚。

```javascript
import { useOptimistic, useActionState } from 'react';

function TodoList({ todos }) {
  // useOptimistic(当前真实状态, 更新函数)
  const [optimisticTodos, addOptimisticTodo] = useOptimistic(
    todos,
    (currentTodos, newTodo) => [...currentTodos, { ...newTodo, pending: true }]
  );

  const [, submitAction] = useActionState(async (_, formData) => {
    const text = formData.get('text');
    // 立即更新 UI（乐观）
    addOptimisticTodo({ id: Date.now(), text });
    // 等待服务端
    await createTodo(text);
    // 成功：optimisticTodos 自动替换为真实数据
    // 失败：optimisticTodos 自动回滚到 todos
  }, null);

  return (
    <>
      {optimisticTodos.map(todo => (
        <li key={todo.id} style={{ opacity: todo.pending ? 0.5 : 1 }}>
          {todo.text}
        </li>
      ))}
      <form action={submitAction}>
        <input name="text" /><button>添加</button>
      </form>
    </>
  );
}
```

<InterviewCard question="R5：useOptimistic 的原理？如何实现乐观更新？" :heat="3">

`useOptimistic` 的内部实现基于**两层状态**：
- **真实状态**（passthrough state）：来自父组件的 props，代表服务端确认的数据
- **乐观状态**（optimistic state）：在 Action 进行期间，将用户操作立即 apply 到 UI

**工作流程**：
1. 调用 `addOptimisticTodo(newItem)` 时，React 立即用 `updateFn(currentState, newItem)` 计算新状态并渲染
2. 底层是一个特殊的 Fiber 更新，标记为 `optimistic`
3. 当关联的 Action（异步操作）完成时：
   - 成功：父组件传入新的真实 todos，乐观状态被真实状态替换
   - 失败：React 丢弃乐观更新，回滚到原始 todos

**关键点**：乐观更新只在 Action 的生命周期内有效，不是持久化的状态。

</InterviewCard>

---

## 其他改进

### 更好的 hydration 错误提示

React 19 大幅改进了 hydration mismatch 错误信息，从模糊的"Expected server HTML to contain..."变成精确指出哪个属性不匹配：

```
Hydration failed because the server rendered HTML didn't match the client.
  <div>
-   className="server-class"   ← 服务端
+   className="client-class"   ← 客户端
```

### ref 清理函数

```javascript
// React 19：ref 回调可以返回清理函数
<div ref={(node) => {
  // 挂载时执行
  const observer = new ResizeObserver(...);
  observer.observe(node);

  // 返回清理函数（卸载时自动执行）
  return () => observer.disconnect();
}} />
```

### useDeferredValue 初始值

```javascript
// React 19 新增第二个参数：初始值
const deferredValue = useDeferredValue(value, initialValue);
// 首次渲染用 initialValue，后续更新才 defer
```

<InterviewCard question="R7：React 19 对 hydration 错误处理做了哪些改进？" :heat="2">

React 18 的 hydration 错误只会告诉你"服务端和客户端 HTML 不匹配"，但不会指出具体哪里不同，调试困难。

React 19 的改进：
1. **精确 diff**：展示服务端和客户端的具体差异（类似 git diff）
2. **错误恢复**：hydration 失败时，React 19 会尝试恢复，而不是直接崩溃整棵树
3. **第三方脚本容忍**：对浏览器扩展或第三方脚本注入的 DOM 节点更宽容

</InterviewCard>

---

## React 18 vs React 19 对比速查

| 特性 | React 18 | React 19 |
|------|---------|---------|
| ref 转发 | 需要 `forwardRef` | 直接作为 prop |
| 异步数据读取 | 只能在 useEffect | `use(promise)` 在渲染中 |
| 表单处理 | 手动管理 loading/error | `useActionState` |
| 乐观更新 | 手动实现 | `useOptimistic` |
| Memoization | 手动 `useMemo/useCallback` | React Compiler 自动 |
| 服务端函数 | 需要 API 路由 | Server Actions |
| Context 读取 | 只能 `useContext` | `use(Context)` 支持条件调用 |
