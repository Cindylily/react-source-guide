# JSX & React Elements

<span class="tag tag--source">packages/react/src/jsx/ReactJSXElement.js</span>

## JSX 是什么？

JSX 是 JavaScript 的语法扩展，由 Babel/SWC 编译成 `React.createElement()` 或新的 `jsx()` 调用。

```jsx
// 你写的 JSX
const element = <div className="hello">Hello, {name}!</div>;

// 编译后（React 17+ 新 JSX Transform）
import { jsx as _jsx } from 'react/jsx-runtime';
const element = _jsx('div', { className: 'hello', children: `Hello, ${name}!` });

// 编译后（旧版 Classic Transform）
const element = React.createElement('div', { className: 'hello' }, `Hello, ${name}!`);
```

## ReactElement 结构

`React.createElement` 返回一个普通 JS 对象，这就是 **ReactElement**：

```javascript
{
  $$typeof: Symbol(react.element),  // 防 XSS 标记
  type: 'div',                      // 字符串（原生元素）或组件函数/类
  key: null,
  ref: null,
  props: {
    className: 'hello',
    children: 'Hello, World!'
  },
  _owner: null,
}
```

::: tip ReactElement vs Fiber
- **ReactElement** 是 JSX 编译的结果，轻量的 JS 对象，描述"想要什么"
- **Fiber** 是 React 内部的工作单元，包含状态、副作用等，描述"正在做什么"

每次渲染都会创建新的 ReactElement，但 Fiber 节点会尽量复用。
:::

<InterviewCard question="Q2：React element 是什么？与 React 组件有什么区别？">

**React Element**：JSX 编译的结果，是一个描述 UI 的普通 JS 对象。不可变，每次渲染都新建。

**React Component**：一个函数或类，接受 props，返回 React Element。

关系：Component 是工厂，Element 是产品。`<MyComponent />` 会调用 `MyComponent` 函数，返回一个描述 DOM 结构的 Element 树。

`$$typeof: Symbol(react.element)` 字段用于防止 XSS：服务端返回的 JSON 对象无法包含 Symbol，所以伪造的 Element 会被识别。

</InterviewCard>
