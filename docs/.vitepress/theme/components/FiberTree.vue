<template>
  <div class="fiber-tree-wrap">
    <!-- 图例 -->
    <div class="fiber-tree-wrap__header">
      <span style="font-weight:600;font-size:13px;">Fiber 树结构</span>
      <div class="legend">
        <span class="legend-dot legend-dot--current" />
        <span>current 树</span>
      </div>
      <div class="legend">
        <span class="legend-dot legend-dot--wip" />
        <span>workInProgress 树</span>
      </div>
      <div class="legend">
        <span class="legend-dot legend-dot--effect" />
        <span>有副作用</span>
      </div>
      <div style="margin-left:auto;font-size:11px;color:var(--vp-c-text-3)">点击节点查看字段</div>
    </div>

    <!-- SVG 画布 -->
    <div class="fiber-tree-wrap__canvas" ref="canvasRef">
      <svg :width="svgWidth" :height="svgHeight" style="width:100%;height:100%">
        <!-- 连线 -->
        <g class="edges">
          <template v-for="edge in edges" :key="edge.id">
            <line
              :x1="edge.x1" :y1="edge.y1"
              :x2="edge.x2" :y2="edge.y2"
              :stroke="edge.color"
              stroke-width="1.5"
              stroke-dasharray="4,3"
              opacity="0.6"
            />
            <!-- 箭头 -->
            <polygon
              :points="arrowPoints(edge)"
              :fill="edge.color"
              opacity="0.7"
            />
            <!-- 边标签 -->
            <text
              :x="(edge.x1 + edge.x2) / 2"
              :y="(edge.y1 + edge.y2) / 2 - 4"
              font-size="10"
              fill="var(--vp-c-text-3)"
              text-anchor="middle"
            >{{ edge.label }}</text>
          </template>
        </g>

        <!-- 节点 -->
        <g class="nodes">
          <g
            v-for="node in layoutNodes"
            :key="node.id"
            :transform="`translate(${node.x},${node.y})`"
            style="cursor:pointer"
            @click="selectNode(node)"
          >
            <rect
              :x="-nodeW/2" :y="-nodeH/2"
              :width="nodeW" :height="nodeH"
              :rx="8"
              :fill="nodeFill(node)"
              :stroke="selectedNode?.id === node.id ? '#fff' : nodeStroke(node)"
              :stroke-width="selectedNode?.id === node.id ? 2.5 : 1.5"
              filter="url(#shadow)"
            />
            <!-- tag 类型标签 -->
            <text
              x="0" :y="-nodeH/2 + 14"
              font-size="9"
              fill="rgba(255,255,255,0.6)"
              text-anchor="middle"
              font-family="monospace"
            >{{ node.tag }}</text>
            <!-- 组件名 -->
            <text
              x="0" y="4"
              font-size="12"
              font-weight="600"
              :fill="nodeTextColor(node)"
              text-anchor="middle"
            >{{ node.label }}</text>
            <!-- 副作用标记 -->
            <circle
              v-if="node.hasEffect"
              :cx="nodeW/2 - 6" :cy="-nodeH/2 + 6"
              r="4"
              fill="var(--fiber-effect)"
            />
          </g>
        </g>

        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.15" />
          </filter>
        </defs>
      </svg>
    </div>

    <!-- 字段详情面板 -->
    <div class="fiber-detail-panel" v-if="selectedNode">
      <div class="fiber-detail-panel__title">Fiber 节点字段 — {{ selectedNode.label }}</div>
      <div v-for="(val, key) in selectedNode.fields" :key="key" class="fiber-field">
        <span class="fiber-field__key">{{ key }}</span>
        <span class="fiber-field__val">{{ val }}</span>
      </div>
    </div>
    <div class="fiber-detail-panel" v-else style="color:var(--vp-c-text-3);font-size:12px;">
      点击上方节点查看完整 Fiber 字段
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

export interface FiberNode {
  id: string
  label: string
  tag: string
  type: 'current' | 'wip' | 'both'
  hasEffect?: boolean
  fields: Record<string, string>
  children?: string[]
}

const props = defineProps<{
  nodes: FiberNode[]
}>()

const nodeW = 110
const nodeH = 48
const hGap = 60
const vGap = 80
const svgWidth = 900
const svgHeight = 360

const selectedNode = ref<FiberNode | null>(null)

// 简单树布局：BFS 分层
const layoutNodes = computed(() => {
  const nodeMap = new Map(props.nodes.map(n => [n.id, { ...n, x: 0, y: 0, depth: 0, order: 0 }]))
  const childSet = new Set(props.nodes.flatMap(n => n.children || []))
  const roots = props.nodes.filter(n => !childSet.has(n.id))

  const result: Array<FiberNode & { x: number; y: number }> = []
  const levels: string[][] = []

  function bfs(ids: string[], depth: number) {
    if (!ids.length) return
    levels[depth] = levels[depth] || []
    levels[depth].push(...ids)
    const nextLevel: string[] = []
    ids.forEach(id => {
      const node = props.nodes.find(n => n.id === id)
      if (node?.children) nextLevel.push(...node.children)
    })
    bfs(nextLevel, depth + 1)
  }

  bfs(roots.map(r => r.id), 0)

  levels.forEach((levelIds, depth) => {
    const totalW = levelIds.length * (nodeW + hGap) - hGap
    const startX = svgWidth / 2 - totalW / 2 + nodeW / 2
    levelIds.forEach((id, order) => {
      const node = props.nodes.find(n => n.id === id)!
      result.push({
        ...node,
        x: startX + order * (nodeW + hGap),
        y: 60 + depth * (nodeH + vGap),
      })
    })
  })

  return result
})

// 生成边
const edges = computed(() => {
  const nodePos = new Map(layoutNodes.value.map(n => [n.id, { x: n.x, y: n.y }]))
  const result: Array<{
    id: string; x1: number; y1: number; x2: number; y2: number; color: string; label: string
  }> = []

  props.nodes.forEach(node => {
    if (!node.children) return
    const from = nodePos.get(node.id)
    if (!from) return
    node.children.forEach((childId, i) => {
      const to = nodePos.get(childId)
      if (!to) return
      result.push({
        id: `${node.id}-${childId}`,
        x1: from.x,
        y1: from.y + nodeH / 2,
        x2: to.x,
        y2: to.y - nodeH / 2,
        color: '#94a3b8',
        label: i === 0 ? 'child' : 'sibling',
      })
    })
  })
  return result
})

function arrowPoints(edge: { x1: number; y1: number; x2: number; y2: number }) {
  const dx = edge.x2 - edge.x1
  const dy = edge.y2 - edge.y1
  const len = Math.sqrt(dx * dx + dy * dy)
  const ux = dx / len
  const uy = dy / len
  const ax = edge.x2 - uy * 4
  const ay = edge.y2 + ux * 4
  const bx = edge.x2 + uy * 4
  const by = edge.y2 - ux * 4
  return `${edge.x2},${edge.y2} ${ax},${ay} ${bx},${by}`
}

function nodeFill(node: FiberNode & { x: number; y: number }) {
  if (node.type === 'current') return 'rgba(59,130,246,0.85)'
  if (node.type === 'wip') return 'rgba(249,115,22,0.85)'
  return 'rgba(100,100,120,0.8)'
}

function nodeStroke(node: FiberNode & { x: number; y: number }) {
  if (node.type === 'current') return '#3b82f6'
  if (node.type === 'wip') return '#f97316'
  return '#64748b'
}

function nodeTextColor(_node: any) {
  return '#fff'
}

function selectNode(node: FiberNode & { x: number; y: number }) {
  selectedNode.value = selectedNode.value?.id === node.id ? null : node
}
</script>
