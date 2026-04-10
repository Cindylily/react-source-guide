<template>
  <div class="code-demo">
    <div class="code-demo__tabs" v-if="tabs.length > 1">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="code-demo__tab"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >{{ tab.label }}</button>
    </div>
    <div class="code-demo__body">
      <div class="code-demo__code">
        <div class="code-demo__filename" v-if="activeTabData?.filename">
          {{ activeTabData.filename }}
        </div>
        <pre><code v-html="activeTabData?.code || ''" /></pre>
      </div>
      <div class="code-demo__output" v-if="activeTabData?.output">
        <div class="code-demo__output-label">输出 / 结果</div>
        <pre>{{ activeTabData.output }}</pre>
      </div>
    </div>
    <div class="code-demo__note" v-if="activeTabData?.note">
      💡 {{ activeTabData.note }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

interface Tab {
  id: string
  label: string
  filename?: string
  code: string
  output?: string
  note?: string
}

const props = defineProps<{ tabs: Tab[] }>()

const activeTab = ref(props.tabs[0]?.id || '')

const activeTabData = computed(() => props.tabs.find(t => t.id === activeTab.value))
</script>

<style scoped>
.code-demo {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  overflow: hidden;
  margin: 20px 0;
}

.code-demo__tabs {
  display: flex;
  background: var(--vp-c-bg-elv);
  border-bottom: 1px solid var(--vp-c-divider);
}

.code-demo__tab {
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-3);
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
  background: none;
  border-top: none;
  border-left: none;
  border-right: none;
}

.code-demo__tab.active {
  color: var(--vp-c-brand-1);
  border-bottom-color: var(--vp-c-brand-1);
}

.code-demo__body {
  display: grid;
  grid-template-columns: 1fr;
}

.code-demo__body:has(.code-demo__output) {
  grid-template-columns: 1fr 1fr;
}

.code-demo__code {
  overflow: auto;
}

.code-demo__filename {
  padding: 6px 12px;
  font-size: 11px;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-elv);
  border-bottom: 1px solid var(--vp-c-divider);
}

.code-demo__code pre {
  margin: 0;
  padding: 16px;
  font-size: 13px;
  line-height: 1.6;
}

.code-demo__output {
  border-left: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.code-demo__output-label {
  padding: 6px 12px;
  font-size: 11px;
  color: var(--vp-c-text-3);
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-elv);
}

.code-demo__output pre {
  margin: 0;
  padding: 16px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}

.code-demo__note {
  padding: 10px 14px;
  font-size: 13px;
  color: var(--vp-c-text-2);
  background: rgba(97, 218, 251, 0.06);
  border-top: 1px solid var(--vp-c-divider);
}
</style>
