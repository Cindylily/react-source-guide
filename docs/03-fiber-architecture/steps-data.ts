export const doubleBufferingSteps = [
  {
    label: '首次渲染开始',
    desc: 'React 创建 <strong>HostRoot Fiber</strong>，这是整棵树的根节点。此时只有 current 树（蓝色）。',
    code: `// 首次渲染：createRoot()
const root = createFiberRoot(containerInfo);
// root.current = HostRoot Fiber
// root.current.alternate = null（还没有 wip 树）`,
    highlight: [2, 3, 4],
  },
  {
    label: '创建 workInProgress 树',
    desc: '开始 Render 阶段时，React 为每个 current Fiber 创建一个对应的 <strong>workInProgress Fiber</strong>（橙色）。两者通过 alternate 互指。',
    code: `function createWorkInProgress(current, pendingProps) {
  let workInProgress = current.alternate;

  if (workInProgress === null) {
    // 首次：创建新节点
    workInProgress = createFiber(current.tag, pendingProps, current.key, current.mode);
    workInProgress.alternate = current;
    current.alternate = workInProgress;
  } else {
    // 复用：重置部分字段
    workInProgress.pendingProps = pendingProps;
    workInProgress.flags = NoFlags;
  }
  return workInProgress;
}`,
    highlight: [4, 5, 6, 7, 8],
  },
  {
    label: 'Render 阶段在 wip 树上工作',
    desc: '所有的 <strong>beginWork / completeWork</strong> 都在 workInProgress 树上进行，current 树完全不动，用户看到的仍是旧 UI。',
    code: `// 整个 Render 阶段都操作 workInProgress
function performUnitOfWork(unitOfWork) {
  // unitOfWork 是 workInProgress Fiber
  const current = unitOfWork.alternate; // 拿到对应的 current

  // beginWork 处理当前节点，返回子节点
  let next = beginWork(current, unitOfWork, renderLanes);

  unitOfWork.memoizedProps = unitOfWork.pendingProps;

  if (next === null) {
    // 没有子节点，执行 completeWork
    completeUnitOfWork(unitOfWork);
  }
}`,
    highlight: [3, 4, 7],
  },
  {
    label: 'Commit 阶段：切换 current 指针',
    desc: 'Commit 阶段将副作用应用到 DOM 后，<strong>把 root.current 指向 workInProgress 树</strong>。原来的 current 树变成下次更新的 workInProgress 树。这就是"双缓冲"名字的由来。',
    code: `function commitRoot(root) {
  // ... 执行所有副作用（DOM 操作、生命周期等）

  // 关键一行：切换 current 指针
  root.current = finishedWork; // finishedWork 就是 workInProgress 树的根

  // 现在：
  // - 原 workInProgress 树 => 成为新的 current 树
  // - 原 current 树 => 成为下次更新的 workInProgress 树（通过 alternate 复用）
}`,
    highlight: [5],
  },
]
