<script setup>
import { fiberTreeNodes } from './fiber-tree-data.ts'
import { doubleBufferingSteps } from './steps-data.ts'
</script>

# Fiber 架构

<span class="tag tag--source">react-reconciler/src/ReactFiber.js</span>

Fiber 是 React 16 引入的核心架构重写。它解决了旧 Stack Reconciler 的根本问题：**渲染过程不可中断**。

## 为什么需要 Fiber？

旧的 Stack Reconciler 使用递归遍历组件树，一旦开始就无法暂停。当组件树很大时，JS 线程长时间占用，导致页面卡顿。

**Fiber 的核心思路**：把递归改成链表 + 循环，让渲染变成可以随时暂停、恢复的"时间片"任务。

---

## Fiber 节点是什么？

每个 React 组件/DOM 元素对应一个 Fiber 节点。Fiber 节点就是一个普通的 JS 对象，包含了这个节点所有需要的信息。

下面是一个真实的 Fiber 节点结构（简化版）：

```javascript
// packages/react-reconciler/src/ReactFiber.js
function FiberNode(tag, pendingProps, key, mode) {
  // ===== 静态数据结构字段 =====
  this.tag = tag;              // Fiber 类型：函数组件=0, 类组件=1, HostRoot=3...
  this.key = key;              // React key
  this.elementType = null;     // 对应 ReactElement.type（组件函数/类/字符串）
  this.type = null;            // 实际类型（LazyComponent 解析后）
  this.stateNode = null;       // 对应的真实 DOM 节点或组件实例

  // ===== 构成树结构的指针 =====
  this.return = null;          // 指向父 Fiber
  this.child = null;           // 指向第一个子 Fiber
  this.sibling = null;         // 指向下一个兄弟 Fiber
  this.index = 0;              // 在兄弟中的位置

  // ===== 动态工作单元字段 =====
  this.pendingProps = pendingProps;  // 本次渲染的新 props
  this.memoizedProps = null;         // 上次渲染完成的 props
  this.updateQueue = null;           // 更新队列（setState 等）
  this.memoizedState = null;         // 上次渲染完成的 state（Hooks 链表挂在这里）
  this.dependencies = null;          // Context 依赖

  // ===== 副作用标记 =====
  this.flags = NoFlags;        // 副作用类型：Placement, Update, Deletion...
  this.subtreeFlags = NoFlags; // 子树中的副作用汇总
  this.deletions = null;       // 需要删除的子节点

  // ===== 优先级 =====
  this.lanes = NoLanes;
  this.childLanes = NoLanes;

  // ===== 双缓冲指针 =====
  this.alternate = null;       // 指向另一棵树中对应的 Fiber 节点
}
```

---

## Fiber 树的三种指针

Fiber 树不是真正的树，而是通过三个指针构成的**链表树**：

<FiberTree :nodes="fiberTreeNodes" />

> 点击节点查看完整字段。**橙色节点**为 workInProgress 树，**蓝色节点**为 current 树，**绿点**表示有副作用待处理。

---

## 双缓冲机制

React 同时维护两棵 Fiber 树，通过 `alternate` 指针互相连接：

<StepPlayer
  title="双缓冲树：从首次渲染到状态更新"
  :steps="doubleBufferingSteps"
/>

---

<InterviewCard question="Q9：什么是 React Fiber？为什么要引入它？" :heat="5">

**问题**：React Fiber 是 React 16 引入的核心架构重写，解决了旧 Stack Reconciler 的根本限制。

**旧架构的问题**：Stack Reconciler 使用同步递归遍历组件树。一旦开始，必须执行完毕，无法暂停。当组件树很大时，JS 线程被长时间占用（超过 16ms），导致浏览器无法响应用户输入，页面卡顿。

**Fiber 的解决方案**：
1. **数据结构变化**：把树结构改成链表（child/return/sibling 指针），让遍历可以用循环代替递归
2. **工作单元化**：每个 Fiber 节点是一个独立的"工作单元"，可以在处理完一个节点后暂停
3. **时间切片**：利用 `MessageChannel` 在每帧空闲时间执行工作，超时则让出线程

**一句话总结**：Fiber 把同步不可中断的递归渲染，改成了异步可中断的链表遍历。

</InterviewCard>

<InterviewCard question="Q10：描述 Fiber 节点的数据结构，child/return/sibling 指针如何构成树？" :heat="4">

Fiber 节点是一个普通 JS 对象，关键指针：

- `child`：指向**第一个子节点**
- `return`：指向**父节点**（不叫 parent 是因为历史原因，completeWork 时需要"返回"父节点）
- `sibling`：指向**下一个兄弟节点**

对于一个 `<App><Header /><Main /></App>` 结构：
- App.child → Header
- Header.sibling → Main
- Header.return → App
- Main.return → App

React 用**深度优先**遍历这个链表树：先沿 child 向下，到叶节点后沿 sibling 横移，再沿 return 向上。

</InterviewCard>

<InterviewCard question="Q11：什么是双缓冲技术？current 树和 workInProgress 树的区别？" :heat="4">

React 同时维护两棵 Fiber 树：

- **current 树**：当前屏幕上显示的 UI 对应的 Fiber 树
- **workInProgress 树**：正在构建的新 Fiber 树，对应下一次渲染的结果

两棵树通过每个节点的 `alternate` 字段互相连接：
```
current.alternate === workInProgress
workInProgress.alternate === current
```

**为什么需要双缓冲**：
1. 渲染过程中用户仍然看到旧 UI（current 树），不会出现中间状态
2. 如果渲染被中断，直接丢弃 workInProgress 树，不影响当前显示
3. 复用 alternate 节点，减少内存分配

Commit 阶段结束后，`root.current = workInProgress`，两棵树身份互换。

</InterviewCard>
