<template>
  <div class="step-player">
    <!-- 头部：标题 + 控制按钮 -->
    <div class="step-player__header">
      <span class="step-player__title">{{ title }}</span>
      <div class="step-player__controls">
        <button class="step-player__btn" @click="prev" :disabled="currentStep === 0">◀</button>
        <span class="step-counter">{{ currentStep + 1 }} / {{ steps.length }}</span>
        <button class="step-player__btn" @click="next" :disabled="currentStep === steps.length - 1">▶</button>
        <button class="step-player__btn step-player__btn--play" @click="togglePlay">
          {{ playing ? '⏸ 暂停' : '▶ 自动播放' }}
        </button>
      </div>
    </div>

    <!-- 步骤进度点 -->
    <div class="step-player__progress">
      <template v-for="(step, i) in steps" :key="i">
        <div
          class="step-dot"
          :class="{ active: i === currentStep, done: i < currentStep }"
          @click="goTo(i)"
          :title="step.label"
        />
        <div v-if="i < steps.length - 1" class="step-line" :class="{ done: i < currentStep }" />
      </template>
    </div>

    <!-- 主体：代码 + 可视化 -->
    <div class="step-player__body" :class="{ 'step-player__body--full': !currentStepData.visual }">
      <div v-if="currentStepData.code" class="step-player__code">
        <div v-html="renderedCode" class="language-javascript" />
      </div>
      <div v-if="currentStepData.visual" class="step-player__visual">
        <component :is="currentStepData.visual" v-bind="currentStepData.visualProps || {}" />
      </div>
    </div>

    <!-- 当前步骤说明 -->
    <div class="step-player__desc" v-html="currentStepData.desc" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'

interface Step {
  label: string
  desc: string
  code?: string
  /** 高亮的行号数组，从 1 开始 */
  highlight?: number[]
  visual?: any
  visualProps?: Record<string, any>
}

const props = defineProps<{
  title?: string
  steps: Step[]
  autoInterval?: number
}>()

const currentStep = ref(0)
const playing = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const currentStepData = computed(() => props.steps[currentStep.value] || {})

const renderedCode = computed(() => {
  const code = currentStepData.value.code || ''
  const highlights = currentStepData.value.highlight || []
  if (!code) return ''

  const lines = code.split('\n')
  const html = lines.map((line, i) => {
    const lineNum = i + 1
    const isHighlighted = highlights.includes(lineNum)
    const escapedLine = line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
    return `<span class="line${isHighlighted ? ' highlighted' : ''}">${escapedLine || ' '}</span>`
  }).join('\n')

  return `<pre><code>${html}</code></pre>`
})

function prev() {
  if (currentStep.value > 0) currentStep.value--
}

function next() {
  if (currentStep.value < props.steps.length - 1) currentStep.value++
  else stopPlay()
}

function goTo(i: number) {
  currentStep.value = i
}

function togglePlay() {
  playing.value ? stopPlay() : startPlay()
}

function startPlay() {
  playing.value = true
  const interval = props.autoInterval ?? 2000
  timer = setInterval(() => {
    if (currentStep.value < props.steps.length - 1) {
      currentStep.value++
    } else {
      stopPlay()
    }
  }, interval)
}

function stopPlay() {
  playing.value = false
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

onUnmounted(() => stopPlay())
</script>

<style scoped>
.language-javascript pre {
  margin: 0;
  padding: 16px;
  font-size: 13px;
  line-height: 1.6;
  overflow: auto;
  height: 100%;
}

:deep(.line.highlighted) {
  background: rgba(97, 218, 251, 0.12);
  border-left: 3px solid #61dafb;
  padding-left: 13px;
  margin-left: -16px;
  padding-right: 16px;
  display: block;
}

:deep(.line) {
  display: block;
  padding-left: 16px;
  margin-left: -16px;
}
</style>
