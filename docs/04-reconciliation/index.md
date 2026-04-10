<script setup>
import { reconcileSteps, diffSteps } from './steps-data.ts'
</script>

# Reconciliation & Diff 算法

<span class="tag tag--source">react-reconciler/src/ReactFiberBeginWork.js</span>
<span class="tag tag--source">react-reconciler/src/ReactChildFiber.js</span>

Reconciliation（协调）是 React Render 阶段的核心工作：**对比新旧 Fiber 树，找出需要变更的节点**。

## Render 阶段工作流

<StepPlayer
  title="beginWork → completeWork 完整流程"
  :steps="reconcileSteps"
/>

---

## Diff 算法的三个原则

React 的 Diff 基于两个假设，将复杂度从 O(n³) 降到 O(n)：

1. **不同类型的元素产生不同的树**
2. **通过 key 标识哪些子元素在不同渲染中保持稳定**

<StepPlayer
  title="Diff 算法三种情况"
  :steps="diffSteps"
/>

---

<InterviewCard question="Q3：React 的 Diff 算法是如何工作的？为什么是 O(n) 而不是 O(n³)？" :heat="5">

传统树 Diff 是 O(n³)，因为需要比较所有节点对。React 基于两个假设将其优化为 O(n)：

1. **类型假设**：不同类型的元素产生完全不同的树，直接销毁重建，不做跨层级比较
2. **key 假设**：通过 key 标识列表中稳定的子元素

**三种情况**：
- 类型不同 → 销毁旧树，创建新树（不递归对比子树）
- 类型相同 → 复用节点，只更新属性，递归 Diff 子节点
- 列表 → 用 key 建立映射，找出可复用节点，标记移动/新增/删除

这样每个节点最多被访问一次，复杂度 O(n)。

</InterviewCard>

<InterviewCard question="Q5：为什么不能用数组 index 作为 key？" :heat="5">

用 index 作为 key 时，React 按位置匹配新旧节点。当列表发生**删除、插入、重排**时：

```jsx
// 旧列表：[A(key=0), B(key=1), C(key=2)]
// 删除第一项后：[B(key=0), C(key=1)]
// React 认为：key=0 的节点从 A 变成了 B（属性更新）
//             key=1 的节点从 B 变成了 C（属性更新）
//             key=2 的节点被删除
// 实际上应该：A 被删除，B 和 C 保持不变
```

**后果**：
1. 不必要的 DOM 更新（本来不需要更新的节点被更新）
2. 组件状态错位（key 相同但实际是不同组件，状态没有重置）
3. 输入框内容、动画状态等出现 bug

**正确做法**：用数据的唯一标识（id、uuid 等）作为 key。

</InterviewCard>
