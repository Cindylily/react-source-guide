<template>
  <div class="workflow-diagram">
    <div class="workflow-stages">
      <template v-for="(stage, si) in stages" :key="stage.id">
        <div class="workflow-stage">
          <div
            class="workflow-stage__node"
            :class="[`workflow-stage__node--${stage.color}`, { active: activeStage === stage.id }]"
            @click="toggleStage(stage.id)"
          >
            {{ stage.label }}
          </div>
          <div class="workflow-stage__sub" v-if="stage.children">
            <div
              v-for="child in stage.children"
              :key="child.id"
              class="workflow-stage__sub-node"
              @click="$emit('navigate', child.link)"
              :title="child.desc"
            >
              {{ child.label }}
            </div>
          </div>
        </div>
        <div v-if="si < stages.length - 1" class="workflow-arrow">→</div>
      </template>
    </div>

    <!-- 当前阶段说明 -->
    <Transition name="fade">
      <div v-if="activeStageData" class="workflow-desc">
        <strong>{{ activeStageData.label }}</strong>：{{ activeStageData.desc }}
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface StageChild {
  id: string
  label: string
  desc: string
  link: string
}

interface Stage {
  id: string
  label: string
  desc: string
  color: 'render' | 'commit' | 'schedule'
  children?: StageChild[]
}

const props = defineProps<{ stages: Stage[] }>()
defineEmits<{ (e: 'navigate', link: string): void }>()

const activeStage = ref<string | null>(null)

const activeStageData = computed(() =>
  props.stages.find(s => s.id === activeStage.value)
)

function toggleStage(id: string) {
  activeStage.value = activeStage.value === id ? null : id
}
</script>

<style scoped>
.workflow-desc {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
