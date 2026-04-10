export const concurrentSteps = [
  {
    label: '同步渲染（Legacy 模式）',
    desc: '旧的 ReactDOM.render() 使用同步渲染。一旦开始，必须执行到底，期间浏览器无法响应用户输入。',
    code: `// Legacy 模式：同步，不可中断
function workLoopSync() {
  while (workInProgress !== null) {
    // 没有 shouldYield() 检查！
    performUnitOfWork(workInProgress);
  }
}

// 整个渲染过程占用 JS 线程
// 如果组件树很大，用户点击/输入会被延迟响应`,
    highlight: [2, 3, 4, 5],
  },
  {
    label: '并发渲染（Concurrent 模式）',
    desc: 'createRoot() 使用并发渲染。每处理完一个 Fiber 节点，检查 <strong>shouldYield()</strong>。时间片（5ms）用完就暂停，让浏览器处理更高优先级的任务。',
    code: `// Concurrent 模式：可中断
function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {
    //                              ^^^^^^^^^^^
    //                              每次检查是否需要让出
    performUnitOfWork(workInProgress);
  }
}

function shouldYield() {
  const currentTime = getCurrentTime();
  return currentTime >= deadline; // deadline = 当前时间 + 5ms
}`,
    highlight: [3, 10, 11, 12],
  },
  {
    label: '高优先级更新打断低优先级',
    desc: '用户在 Transition 更新进行中触发了输入事件（高优先级）。React 中断当前渲染，先处理输入，再重新开始 Transition 渲染。',
    code: `startTransition(() => {
  setList(heavyList); // 低优先级：Transition Lane
});

// 用户输入（高优先级：SyncLane）
setInputValue(e.target.value);

// React 的处理：
// 1. 开始渲染 heavyList（Transition）
// 2. 检测到 SyncLane 更新（用户输入）
// 3. 中断 heavyList 渲染（workInProgress 树被丢弃）
// 4. 先渲染 inputValue 更新（用户立即看到输入）
// 5. 重新开始 heavyList 渲染（基于最新 inputValue）`,
    highlight: [2, 5, 11, 12, 13, 14],
  },
]

export const suspenseSteps = [
  {
    label: '组件抛出 Promise',
    desc: '当组件需要等待异步数据时，它 <strong>throw 一个 Promise</strong>。React 在 beginWork 中捕获这个 throw，不是错误，而是"我需要等待"的信号。',
    code: `// 数据获取库的简化实现
function fetchData(url) {
  if (cache.has(url)) return cache.get(url); // 已有数据，直接返回

  // 没有数据：抛出 Promise！
  const promise = fetch(url).then(res => {
    cache.set(url, res.data);
  });
  throw promise; // 这就是 Suspense 的核心

}

function UserProfile({ id }) {
  const user = fetchData('/api/user/' + id); // 可能 throw Promise
  return user.name;
}`,
    highlight: [9, 13],
  },
  {
    label: 'React 捕获 Promise，显示 fallback',
    desc: 'React 在 renderWithHooks 中用 try/catch 捕获 throw 的 Promise。找到最近的 Suspense 边界，渲染其 fallback，并在 Promise resolve 后重新渲染。',
    code: `// react-reconciler/src/ReactFiberBeginWork.js（简化）
function renderWithHooks(current, workInProgress, Component, props) {
  try {
    // 调用函数组件，可能 throw Promise
    const children = Component(props);
    return children;
  } catch (thrownValue) {
    if (typeof thrownValue.then === 'function') {
      // 不是错误，是 Suspense 信号
      // 找到最近的 Suspense 边界
      throwException(root, returnFiber, sourceFiber, thrownValue, renderLanes);
      return workInProgress;
    }
    throw thrownValue; // 真正的错误，向上传递
  }
}`,
    highlight: [4, 7, 8, 10, 11],
  },
  {
    label: 'Promise resolve 后重新渲染',
    desc: 'Promise resolve 时，React 重新调度这个 Suspense 边界下的渲染。这次组件能拿到数据，正常渲染，替换 fallback。',
    code: `function throwException(root, returnFiber, sourceFiber, value, renderLanes) {
  let workInProgress = returnFiber;
  while (workInProgress !== null) {
    if (workInProgress.tag === SuspenseComponent) {
      // 标记这个 Suspense 需要渲染 fallback
      workInProgress.flags |= ShouldCapture;

      // 监听 Promise resolve，重新触发渲染
      value.then(
        () => retryDehydratedSuspense(workInProgress),
        () => retryDehydratedSuspense(workInProgress),
      );
      return;
    }
    workInProgress = workInProgress.return;
  }
}`,
    highlight: [4, 5, 6, 8, 9, 10, 11],
  },
]
