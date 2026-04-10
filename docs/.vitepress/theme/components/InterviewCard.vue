<template>
  <div class="interview-section" :class="`heat-${heat}`">
    <div class="interview-section__header" @click="open = !open">
      <span class="interview-badge">面试题</span>
      <span class="interview-section__title">{{ question }}</span>
      <span class="interview-heat" :title="`热度 ${heat}/5`">
        <span
          v-for="i in 5"
          :key="i"
          class="heat-flame"
          :class="{ active: i <= heat }"
        >🔥</span>
      </span>
      <span class="interview-section__arrow" :class="{ open }">▼</span>
    </div>
    <Transition name="slide">
      <div v-if="open" class="interview-section__body">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  question: string
  /** 热度 1-5，默认 3 */
  heat?: number
}>()

const heat = props.heat ?? 3
const open = ref(false)
</script>

<style scoped>
.slide-enter-active, .slide-leave-active {
  transition: all 0.25s ease;
  overflow: hidden;
}
.slide-enter-from, .slide-leave-to {
  max-height: 0;
  opacity: 0;
}
.slide-enter-to, .slide-leave-from {
  max-height: 1200px;
  opacity: 1;
}

.interview-heat {
  display: flex;
  align-items: center;
  gap: 1px;
  margin-left: auto;
  margin-right: 10px;
  flex-shrink: 0;
}

.heat-flame {
  font-size: 12px;
  opacity: 0.15;
  line-height: 1;
  transition: opacity 0.15s;
}

.heat-flame.active {
  opacity: 1;
}

/* 热度边框颜色 */
.heat-5 { border-color: rgba(239, 68, 68, 0.5); }
.heat-4 { border-color: rgba(249, 115, 22, 0.4); }
.heat-3 { border-color: var(--vp-c-divider); }
.heat-2 { border-color: var(--vp-c-divider); }
.heat-1 { border-color: var(--vp-c-divider); }
</style>
