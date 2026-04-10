export const reconcileSteps = [
  {
    label: '工作循环开始',
    desc: 'React 从 HostRoot 开始，进入 <strong>workLoop</strong>。每次循环处理一个 Fiber 节点（工作单元）。Concurrent 模式下，每处理完一个节点会检查是否需要让出时间片。',
    code: `function workLoopConcurrent() {
  // 每次循环前检查是否需要让出（时间片用完）
  while (workInProgress !== null && !shouldYield()) {
    performUnitOfWork(workInProgress);
  }
}

function performUnitOfWork(unitOfWork) {
  const current = unitOfWork.alternate; // 对应的 current Fiber
  let next = beginWork(current, unitOfWork, renderLanes);

  if (next === null) {
    // 没有子节点，向上回溯
    completeUnitOfWork(unitOfWork);
  } else {
    workInProgress = next; // 继续处理子节点
  }
}`,
    highlight: [3, 9, 10, 13, 15],
  },
  {
    label: 'beginWork：处理当前节点',
    desc: '<strong>beginWork</strong> 根据 Fiber 的 tag 类型分发处理。对于函数组件，调用函数获取新的子 ReactElement；对于 HostComponent，处理 props 变更。最终调用 reconcileChildren 对比子节点。',
    code: `function beginWork(current, workInProgress, renderLanes) {
  switch (workInProgress.tag) {
    case FunctionComponent: {
      const Component = workInProgress.type;
      const props = workInProgress.pendingProps;
      // 调用函数组件，获取返回的 JSX（ReactElement）
      return updateFunctionComponent(current, workInProgress, Component, props, renderLanes);
    }
    case ClassComponent:
      return updateClassComponent(current, workInProgress, ...args);
    case HostComponent:
      return updateHostComponent(current, workInProgress, renderLanes);
    case HostRoot:
      return updateHostRoot(current, workInProgress, renderLanes);
  }
}`,
    highlight: [2, 3, 6, 7],
  },
  {
    label: 'reconcileChildren：Diff 核心',
    desc: '<strong>reconcileChildren</strong> 对比当前 Fiber 的旧子节点和新的 ReactElement，生成新的 workInProgress 子 Fiber。这里会打上 Placement/Update/Deletion 标记。',
    code: `function reconcileChildren(current, workInProgress, nextChildren, renderLanes) {
  if (current === null) {
    // mount：直接创建子 Fiber，不需要 Diff
    workInProgress.child = mountChildFibers(workInProgress, null, nextChildren, renderLanes);
  } else {
    // update：需要 Diff，复用或新建 Fiber
    workInProgress.child = reconcileChildFibers(
      workInProgress,
      current.child,  // 旧的子 Fiber 链表
      nextChildren,   // 新的 ReactElement
      renderLanes
    );
  }
}`,
    highlight: [3, 4, 7, 8, 9, 10],
  },
  {
    label: 'completeWork：向上回溯',
    desc: '当一个节点没有子节点时，进入 <strong>completeWork</strong>。对于 HostComponent，创建真实 DOM 节点（首次）或标记属性变更（更新）。然后把子节点的 flags 冒泡到父节点的 subtreeFlags。',
    code: `function completeWork(current, workInProgress, renderLanes) {
  switch (workInProgress.tag) {
    case HostComponent: {
      if (current !== null && workInProgress.stateNode != null) {
        // update：对比 props，收集需要更新的属性
        updateHostComponent(current, workInProgress, type, newProps, rootContainerInstance);
      } else {
        // mount：创建真实 DOM 节点
        const instance = createInstance(type, newProps);
        appendAllChildren(instance, workInProgress, false, false);
        workInProgress.stateNode = instance;
      }
    }
  }
  // 把子树的 flags 冒泡到父节点
  bubbleProperties(workInProgress);
}`,
    highlight: [5, 6, 9, 10, 11, 14],
  },
]

export const diffSteps = [
  {
    label: '情况一：元素类型不同',
    desc: '如果新旧节点的 <strong>type 不同</strong>，React 直接销毁旧树，创建新树。旧节点的所有子节点和状态都会丢失。',
    code: `// 旧：div > Counter
// 新：p > Counter
// 因为 div !== p，React 会：
// 1. 卸载 div 及其所有子节点（包括 Counter 的状态）
// 2. 重新创建 p 和新的 Counter 实例

function reconcileSingleElement(returnFiber, currentFirstChild, element) {
  while (child !== null) {
    if (child.key === element.key) {
      if (child.elementType === element.type) {
        // 类型相同：复用
        return existingChild;
      } else {
        // 类型不同：删除旧节点
        deleteRemainingChildren(returnFiber, child);
        break;
      }
    }
  }
  const created = createFiberFromElement(element);
  return created;
}`,
    highlight: [10, 11, 12, 13, 14, 15],
  },
  {
    label: '情况二：相同类型，更新属性',
    desc: '如果新旧节点 <strong>type 相同</strong>，React 复用 DOM 节点，只更新变化的属性。组件实例或 Hook 状态都会保留。',
    code: `// 旧：<div className="old" style={{color: 'red'}}>
// 新：<div className="new" style={{color: 'blue'}}>
// React 复用 div DOM 节点，只更新变化的属性：
// - className: "old" => "new"
// - style.color: "red" => "blue"

function prepareUpdate(domElement, type, oldProps, newProps) {
  return diffProperties(domElement, type, oldProps, newProps);
  // 返回 [key1, val1, key2, val2, ...] 格式的更新数组
}
// 这个数组存在 workInProgress.updateQueue 上
// 在 commit mutation 阶段被应用到真实 DOM`,
    highlight: [7, 8, 9],
  },
  {
    label: '情况三：列表 Diff 与 key',
    desc: '对于子节点列表，React 先遍历新旧列表，用 key 建立映射，找出可复用的节点。没有 key 时按 index 匹配，有 key 时按 key 匹配。',
    code: `// 旧：[A, B, C]
// 新：[C, A, B]  顺序变了

// 没有 key 时（按 index 匹配）：
// index 0: A => C（类型不同，删 A 建 C）
// index 1: B => A（类型不同，删 B 建 A）
// index 2: C => B（类型不同，删 C 建 B）
// 结果：3 次销毁 + 3 次创建，性能差

// 有 key 时：
// key=C 存在于旧列表，复用，移动到 index 0
// key=A 存在于旧列表，复用，移动到 index 1
// key=B 存在于旧列表，复用，移动到 index 2
// 结果：0 次销毁，3 次移动，性能好`,
    highlight: [10, 11, 12, 13],
  },
]
