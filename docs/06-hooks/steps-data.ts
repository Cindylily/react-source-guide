export const hookListSteps = [
  {
    label: '组件首次渲染（mount）',
    desc: '函数组件第一次执行时，每调用一次 Hook，React 就创建一个 Hook 对象，追加到链表末尾。<strong>Fiber.memoizedState 指向链表头部。</strong>',
    code: `function Counter() {
  const [count, setCount] = useState(0);   // Hook #1
  const [name, setName] = useState('');    // Hook #2
  useEffect(() => { ... }, [count]);       // Hook #3
  return <div>{count}</div>;
}

// Fiber.memoizedState 结构：
// Hook#1 { memoizedState: 0, next: Hook#2 }
//   => Hook#2 { memoizedState: '', next: Hook#3 }
//     => Hook#3 { memoizedState: effect对象, next: null }`,
    highlight: [2, 3, 4, 9, 10, 11],
  },
  {
    label: 'Mount 阶段：mountState 源码',
    desc: '<strong>mountState</strong> 在 mount 时被调用。它创建一个新的 Hook 对象，初始化 queue（更新队列），并把 dispatch 函数绑定到这个 queue 上。',
    code: `function mountState(initialState) {
  // 创建新 Hook，追加到链表
  const hook = mountWorkInProgressHook();

  if (typeof initialState === 'function') {
    initialState = initialState();
  }

  hook.memoizedState = hook.baseState = initialState;

  // 创建更新队列
  const queue = {
    pending: null,
    dispatch: null,
    lastRenderedReducer: basicStateReducer,
    lastRenderedState: initialState,
  };
  hook.queue = queue;

  // 创建 dispatch 函数，绑定到当前 Fiber 和 queue
  const dispatch = (queue.dispatch = dispatchSetState.bind(
    null,
    currentlyRenderingFiber,
    queue,
  ));

  return [hook.memoizedState, dispatch];
}`,
    highlight: [3, 10, 12, 20, 21, 22, 23],
  },
  {
    label: '调用 setCount(1)',
    desc: 'dispatch 函数被调用时，React 创建一个 <strong>Update 对象</strong>，加入 queue.pending（环形链表）。然后调度一次更新。',
    code: `function dispatchSetState(fiber, queue, action) {
  const lane = requestUpdateLane(fiber);

  const update = {
    lane,
    action,          // 传入的新值或更新函数
    hasEagerState: false,
    eagerState: null,
    next: null,
  };

  // 加入 queue.pending（环形链表）
  const pending = queue.pending;
  if (pending === null) {
    update.next = update; // 自己指向自己
  } else {
    update.next = pending.next;
    pending.next = update;
  }
  queue.pending = update;

  scheduleUpdateOnFiber(fiber, lane, eventTime);
}`,
    highlight: [4, 5, 6, 12, 22],
  },
  {
    label: '再次渲染（update）：updateState 源码',
    desc: '组件重新渲染时，React 切换到 <strong>update dispatcher</strong>，调用 updateState。它从链表中取出当前 Hook（按调用顺序），处理 queue 中的所有 Update，计算新的 state。',
    code: `function updateState(initialState) {
  // updateState 本质是 updateReducer
  return updateReducer(basicStateReducer, initialState);
}

function updateReducer(reducer, initialArg) {
  // 从链表中取出当前 Hook（按顺序）
  const hook = updateWorkInProgressHook();
  const queue = hook.queue;

  let newState = baseState;
  do {
    const action = update.action;
    // basicStateReducer: (state, action) => action
    newState = reducer(newState, action);
    update = update.next;
  } while (update !== null && update !== first);

  hook.memoizedState = newState;
  return [hook.memoizedState, queue.dispatch];
}`,
    highlight: [2, 7, 11, 12, 13, 15, 18],
  },
]

export const hookOrderSteps = [
  {
    label: '正常情况：3 个 Hook，顺序固定',
    desc: '每次渲染，React 按<strong>调用顺序</strong>从链表中依次取 Hook。顺序固定，一一对应。',
    code: `// 每次渲染都调用这 3 个 Hook
function MyComponent({ show }) {
  const [a] = useState(1);   // 取链表第 1 个 Hook
  const [b] = useState(2);   // 取链表第 2 个 Hook
  const [c] = useState(3);   // 取链表第 3 个 Hook
}

// 链表：Hook{a=1} => Hook{b=2} => Hook{c=3}`,
    highlight: [3, 4, 5],
  },
  {
    label: '条件调用：第一个 Hook 被跳过',
    desc: '如果 show 变为 false，第一个 Hook 被跳过，<strong>链表位置没变，但调用顺序变了</strong>。React 会把链表第 1 个位置（原来的 a）错误地返回给 b，导致数据混乱。',
    code: `function MyComponent({ show }) {
  // 条件调用 Hook！
  if (show) {
    const [a] = useState(1); // show=false 时跳过
  }
  const [b] = useState(2);   // 错误！取到了链表第 1 个（a 的值 1）
  const [c] = useState(3);   // 错误！取到了链表第 2 个（b 的值 2）
}

// 链表没变：Hook{a=1} => Hook{b=2} => Hook{c=3}
// 但 b 拿到了 1，c 拿到了 2，数据错乱！`,
    highlight: [3, 4, 6, 7],
  },
]
