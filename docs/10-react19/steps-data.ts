export const refSteps = [
  {
    label: 'React 18：必须用 forwardRef',
    desc: '旧方式需要用 <strong>forwardRef</strong> 高阶函数包裹，才能把 ref 转发到内部 DOM 节点。',
    code: `// React 18 写法
import { forwardRef } from 'react';

// 必须用 forwardRef 包裹
const MyInput = forwardRef(function MyInput(props, ref) {
  return <input ref={ref} {...props} />;
});

// 使用
function Form() {
  const inputRef = useRef(null);
  return <MyInput ref={inputRef} placeholder="输入..." />;
}`,
    highlight: [4, 5, 6],
  },
  {
    label: 'React 19：ref 是普通 prop',
    desc: 'React 19 中，<strong>ref 直接从 props 中解构</strong>，不需要 forwardRef。内部实现上，React 不再对 ref 做特殊处理，它就是一个普通的 prop key。',
    code: `// React 19 写法
// 不需要 forwardRef！
function MyInput({ ref, ...props }) {
  return <input ref={ref} {...props} />;
}

// 使用方式完全一样
function Form() {
  const inputRef = useRef(null);
  return <MyInput ref={inputRef} placeholder="输入..." />;
}

// 源码变化：
// React 18：reconcileChildren 时对 ref 特殊处理，不传入 props
// React 19：ref 直接包含在 props 对象中，无特殊处理`,
    highlight: [3, 4],
  },
]

export const useHookSteps = [
  {
    label: '用法一：读取 Context',
    desc: '与 useContext 的区别：<strong>use() 可以在条件语句中调用</strong>，因为它不依赖 Hook 链表的固定顺序。',
    code: `import { use } from 'react';

// useContext 只能在顶层调用
function OldWay({ show }) {
  const theme = useContext(ThemeContext); // 不能放在 if 里
}

// use() 可以有条件地调用
function NewWay({ show }) {
  if (!show) return null;
  // 可以在条件之后调用
  const theme = use(ThemeContext);
  return <div style={{ color: theme.primary }}>...</div>;
}`,
    highlight: [10, 11, 12],
  },
  {
    label: '用法二：在渲染中 unwrap Promise',
    desc: '<strong>use(promise)</strong> 会在渲染期间等待 Promise。配合 Suspense 使用：Promise pending 时显示 fallback，resolve 后重新渲染。',
    code: `import { use, Suspense } from 'react';

// 在组件外创建 Promise（不要在组件内创建！）
const userPromise = fetchUser(userId);

function UserProfile() {
  // use() 在 Promise resolve 前会挂起（throw Promise）
  // Suspense 捕获后显示 fallback
  const user = use(userPromise);
  return user.name;
}

function App() {
  return (
    <Suspense fallback="加载中...">
      <UserProfile />
    </Suspense>
  );
}`,
    highlight: [9, 14, 15, 16],
  },
  {
    label: '源码层面：use() 的实现',
    desc: 'use() 不是普通 Hook（不在 memoizedState 链表上），而是一个特殊的内置函数。对于 Promise，它内部调用 <strong>thenable tracking</strong> 机制。',
    code: `// react-reconciler/src/ReactFiberHooks.js（简化）
function useImpl(usable) {
  if (usable !== null && typeof usable === 'object') {
    // 处理 Promise（thenable）
    if (typeof usable.then === 'function') {
      const thenable = usable;
      switch (thenable.status) {
        case 'fulfilled':
          return thenable.value; // 已 resolve，直接返回值
        case 'rejected':
          throw thenable.reason; // 已 reject，抛出错误
      }
      // pending：throw Promise，触发 Suspense
      throw thenable;
    }
    // 处理 Context
    if (isContext(usable)) {
      return readContext(usable);
    }
  }
}`,
    highlight: [5, 9, 11, 13, 17, 18],
  },
]

export const serverActionSteps = [
  {
    label: '定义 Server Action',
    desc: '在文件顶部添加 <strong>"use server"</strong> 指令，标记为 Server Action。构建时，React 会把这个函数替换为一个 RPC 调用。',
    code: `// actions.ts
'use server'; // 文件级指令：所有导出函数都是 Server Actions

export async function createTodo(formData) {
  const text = formData.get('text');
  // 这段代码只在服务端运行
  await db.todos.create({ text, userId: getSession().userId });
  revalidatePath('/todos');
}`,
    highlight: [2, 4, 6, 7, 8],
  },
  {
    label: '客户端调用',
    desc: '客户端直接 import 并调用 Server Action，就像调用本地函数。但实际上，React 把它序列化为一个 HTTP POST 请求，发送到服务端执行。',
    code: `// TodoForm.tsx（客户端组件）
'use client';
import { createTodo } from './actions';

export function TodoForm() {
  return (
    // form 的 action 直接绑定 Server Action
    <form action={createTodo}>
      <input name="text" placeholder="新待办..." />
      <button type="submit">添加</button>
    </form>
  );
}

// 底层：React 把 createTodo 序列化为
// POST /rsc-action?id=xxxxx  { formData }`,
    highlight: [3, 8],
  },
]

export const compilerSteps = [
  {
    label: '手动 memoization（React 18）',
    desc: '开发者需要手动判断哪些值需要缓存，容易遗漏或过度优化。',
    code: `// 手动写法（容易出错）
function ProductList({ products, onAddToCart }) {
  const expensiveList = useMemo(() =>
    products.filter(p => p.inStock).sort((a, b) => a.price - b.price),
    [products]
  );

  const handleAdd = useCallback((id) => {
    onAddToCart(id);
  }, [onAddToCart]);

  return expensiveList.map(p =>
    <ProductItem key={p.id} product={p} onAdd={handleAdd} />
  );
}`,
    highlight: [3, 4, 5, 8, 9, 10],
  },
  {
    label: 'React Compiler 自动优化',
    desc: '编译器静态分析组件，自动识别哪些计算和引用需要缓存。开发者写普通代码，编译器生成优化后的代码。',
    code: `// 你写的代码（简洁）
function ProductList({ products, onAddToCart }) {
  const expensiveList = products
    .filter(p => p.inStock)
    .sort((a, b) => a.price - b.price);

  const handleAdd = (id) => {
    onAddToCart(id);
  };

  return expensiveList.map(p =>
    <ProductItem key={p.id} product={p} onAdd={handleAdd} />
  );
}

// 编译器自动生成（类似）：
// const t0 = useMemo(() => products.filter(...).sort(...), [products]);
// const t1 = useCallback((id) => onAddToCart(id), [onAddToCart]);`,
    highlight: [3, 4, 5, 7, 8, 9, 16, 17],
  },
  {
    label: '编译器的工作原理',
    desc: '编译器基于 <strong>值的不变性分析</strong>：追踪每个变量在什么条件下会变化，只有当依赖变化时才重新计算。',
    code: `// 编译器分析流程（伪代码）：

// 1. 构建数据流图
//    products => expensiveList（依赖 products）
//    onAddToCart => handleAdd（依赖 onAddToCart）
//    expensiveList, handleAdd => JSX（依赖两者）

// 2. 识别稳定性
//    props.products：每次渲染可能变化
//    props.onAddToCart：每次渲染可能变化

// 3. 插入缓存
//    expensiveList = cache(products, () => ...)
//    handleAdd = cache(onAddToCart, () => ...)

// 编译器使用的内部 API：
// $[index]  React 内部的 memo slot
// c(index, value) 检查并缓存值`,
    highlight: [13, 14],
  },
]
