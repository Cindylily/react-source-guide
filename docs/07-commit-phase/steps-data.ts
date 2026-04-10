export const commitSteps = [
  {
    label: 'beforeMutation：DOM 变更前',
    desc: '在 DOM 变更前执行。主要工作：调用类组件的 <strong>getSnapshotBeforeUpdate</strong>，以及异步调度 useEffect 的清理和执行。',
    code: `function commitBeforeMutationEffects(root, firstChild) {
  let fiber = firstChild;
  while (fiber !== null) {
    if (fiber.flags & Snapshot) {
      const current = fiber.alternate;
      // 调用 getSnapshotBeforeUpdate
      commitBeforeMutationEffectOnFiber(current, fiber);
    }
    // 异步调度 useEffect（注意：是异步！）
    if (fiber.flags & Passive) {
      scheduleCallback(NormalSchedulerPriority, () => {
        flushPassiveEffects();
      });
    }
    fiber = fiber.nextEffect;
  }
}`,
    highlight: [4, 5, 6, 7, 9, 10, 11, 12],
  },
  {
    label: 'mutation：操作真实 DOM',
    desc: '根据 flags 标记操作真实 DOM。Placement 插入，Update 更新属性，Deletion 删除节点。同时执行 <strong>useLayoutEffect 的清理函数</strong>。',
    code: `function commitMutationEffects(root, finishedWork) {
  let fiber = finishedWork;
  while (fiber !== null) {
    const deletions = fiber.deletions;
    if (deletions !== null) {
      deletions.forEach(childToDelete => {
        commitDeletion(root, childToDelete, fiber);
      });
    }

    const flags = fiber.flags;
    if (flags & Placement) {
      commitPlacement(fiber);  // 插入 DOM
    }
    if (flags & Update) {
      commitWork(fiber.alternate, fiber);  // 更新 DOM 属性
      // 同时执行 useLayoutEffect 的 destroy
    }
    fiber = fiber.nextEffect;
  }
}`,
    highlight: [12, 13, 15, 16],
  },
  {
    label: 'layout：DOM 变更后',
    desc: 'DOM 已更新，执行 <strong>useLayoutEffect 的 create 函数</strong>（同步）和类组件的 componentDidMount/componentDidUpdate。此阶段 ref 也被赋值。',
    code: `function commitLayoutEffects(finishedWork, root) {
  let fiber = finishedWork;
  while (fiber !== null) {
    if (fiber.flags & (Update | Callback)) {
      const current = fiber.alternate;
      // 函数组件：执行 useLayoutEffect 的 create
      // 类组件：执行 componentDidMount / componentDidUpdate
      commitLifeCycles(root, current, fiber);
    }
    if (fiber.flags & Ref) {
      // 赋值 ref
      commitAttachRef(fiber);
    }
    fiber = fiber.nextEffect;
  }
  // layout 阶段结束后，切换 current 指针
  root.current = finishedWork;
}`,
    highlight: [6, 7, 8, 10, 11, 12, 16, 17],
  },
]
