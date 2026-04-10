import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'React 源码学习手册',
  description: '结构化 · 可视化 · 交互式 · 面试题驱动',
  lang: 'zh-CN',
  ignoreDeadLinks: true,
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '开始学习', link: '/01-overview/' },
      { text: '面试题索引', link: '/09-interview-index/' },
      {
        text: '源码模块',
        items: [
          { text: 'JSX & Elements', link: '/02-jsx-elements/' },
          { text: 'Fiber 架构', link: '/03-fiber-architecture/' },
          { text: 'Reconciliation', link: '/04-reconciliation/' },
          { text: 'Scheduler', link: '/05-scheduler/' },
          { text: 'Hooks 实现', link: '/06-hooks/' },
          { text: 'Commit 阶段', link: '/07-commit-phase/' },
          { text: 'Concurrent Mode', link: '/08-concurrent/' },
          { text: 'React 19 新特性 ✨', link: '/10-react19/' },
        ],
      },
    ],
    sidebar: {
      '/01-overview/': [
        {
          text: '总览',
          items: [{ text: '学习路径与全流程图', link: '/01-overview/' }],
        },
      ],
      '/02-jsx-elements/': [
        {
          text: 'JSX & React Elements',
          items: [
            { text: '概述', link: '/02-jsx-elements/' },
            { text: 'JSX 编译过程', link: '/02-jsx-elements/jsx-transform' },
            { text: 'ReactElement 结构', link: '/02-jsx-elements/react-element' },
          ],
        },
      ],
      '/03-fiber-architecture/': [
        {
          text: 'Fiber 架构',
          items: [
            { text: '概述', link: '/03-fiber-architecture/' },
            { text: 'Fiber 节点结构', link: '/03-fiber-architecture/fiber-node' },
            { text: '双缓冲树', link: '/03-fiber-architecture/double-buffering' },
            { text: '工作循环', link: '/03-fiber-architecture/work-loop' },
          ],
        },
      ],
      '/04-reconciliation/': [
        {
          text: 'Reconciliation & Diff',
          items: [
            { text: '概述', link: '/04-reconciliation/' },
            { text: 'beginWork', link: '/04-reconciliation/begin-work' },
            { text: 'Diff 算法', link: '/04-reconciliation/diff-algorithm' },
            { text: 'completeWork', link: '/04-reconciliation/complete-work' },
          ],
        },
      ],
      '/05-scheduler/': [
        {
          text: 'Scheduler & 优先级',
          items: [
            { text: '概述', link: '/05-scheduler/' },
            { text: 'Lanes 模型', link: '/05-scheduler/lanes' },
            { text: 'MessageChannel 调度', link: '/05-scheduler/message-channel' },
            { text: 'startTransition', link: '/05-scheduler/start-transition' },
          ],
        },
      ],
      '/06-hooks/': [
        {
          text: 'Hooks 内部实现',
          items: [
            { text: '概述', link: '/06-hooks/' },
            { text: 'Hook 链表结构', link: '/06-hooks/hook-linked-list' },
            { text: 'useState / useReducer', link: '/06-hooks/use-state' },
            { text: 'useEffect', link: '/06-hooks/use-effect' },
            { text: 'useMemo / useCallback', link: '/06-hooks/use-memo' },
          ],
        },
      ],
      '/07-commit-phase/': [
        {
          text: 'Commit 阶段',
          items: [
            { text: '概述', link: '/07-commit-phase/' },
            { text: 'beforeMutation', link: '/07-commit-phase/before-mutation' },
            { text: 'mutation', link: '/07-commit-phase/mutation' },
            { text: 'layout', link: '/07-commit-phase/layout' },
          ],
        },
      ],
      '/08-concurrent/': [
        {
          text: 'Concurrent Mode',
          items: [
            { text: '概述', link: '/08-concurrent/' },
            { text: '可中断渲染', link: '/08-concurrent/interruptible' },
            { text: 'Suspense 机制', link: '/08-concurrent/suspense' },
          ],
        },
      ],
      '/09-interview-index/': [
        {
          text: '面试题索引',
          items: [{ text: '按模块归类（含热度）', link: '/09-interview-index/' }],
        },
      ],
      '/10-react19/': [
        {
          text: 'React 19 新特性',
          items: [
            { text: '概述与对比', link: '/10-react19/' },
            { text: 'ref as prop', link: '/10-react19/#ref-作为普通-prop' },
            { text: 'use() Hook', link: '/10-react19/#use-hook' },
            { text: 'Actions 模式', link: '/10-react19/#actions-模式' },
            { text: 'Server Actions', link: '/10-react19/#server-actions' },
            { text: 'React Compiler', link: '/10-react19/#react-compiler' },
            { text: 'useOptimistic', link: '/10-react19/#useoptimistic' },
            { text: '其他改进', link: '/10-react19/#其他改进' },
          ],
        },
      ],
    },
    outline: { level: [2, 3], label: '本页目录' },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/facebook/react' },
    ],
    footer: {
      message: '基于 React 源码深度解析',
    },
    search: { provider: 'local' },
  },
  markdown: {
    lineNumbers: true,
  },
})
