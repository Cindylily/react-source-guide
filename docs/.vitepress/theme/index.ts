import DefaultTheme from 'vitepress/theme'
import { App } from 'vue'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import './custom.css'

import FiberTree from './components/FiberTree.vue'
import StepPlayer from './components/StepPlayer.vue'
import WorkflowDiagram from './components/WorkflowDiagram.vue'
import InterviewCard from './components/InterviewCard.vue'
import CodeDemo from './components/CodeDemo.vue'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }: { app: App }) {
    app.component('FiberTree', FiberTree)
    app.component('StepPlayer', StepPlayer)
    app.component('WorkflowDiagram', WorkflowDiagram)
    app.component('InterviewCard', InterviewCard)
    app.component('CodeDemo', CodeDemo)
  },
}
