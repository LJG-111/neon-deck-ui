<script setup>
import { computed, inject, ref, watch } from 'vue'

defineOptions({ name: 'NdTree' })

const props = defineProps({
  /** 树数据，节点字段由 props 映射 */
  data: { type: Array, default: () => [] },
  /** 勾选的节点 key 数组（show-checkbox 时配合 v-model 使用） */
  modelValue: { type: Array, default: () => [] },
  /** 字段映射 */
  props: {
    type: Object,
    default: () => ({ key: 'key', label: 'label', children: 'children', disabled: 'disabled' }),
  },
  showCheckbox: Boolean,
  defaultExpandedKeys: { type: Array, default: () => [] },
  defaultExpandAll: Boolean,
  expandOnClickNode: { type: Boolean, default: true },
  accordion: Boolean,
  disabled: Boolean,
})

const emit = defineEmits([
  'update:modelValue',
  'change',
  'check',
  'node-click',
  'node-expand',
  'node-collapse',
])
const formItem = inject('ndFormItem', null)

const tree = computed(() => {
  const map = props.props || {}
  const roots = []
  const list = []
  const walk = (items, parent, level) => {
    ;(items || []).forEach((raw) => {
      const children = raw[map.children]
      const node = {
        key: raw[map.key],
        label: raw[map.label],
        raw,
        parent,
        level,
        children: [],
        hasChildren: Array.isArray(children) && children.length > 0,
        disabled: !!raw[map.disabled] || props.disabled || !!parent?.disabled,
      }
      list.push(node)
      if (parent) parent.children.push(node)
      else roots.push(node)
      if (node.hasChildren) walk(children, node, level + 1)
    })
  }
  walk(props.data, null, 0)
  return { roots, list }
})

const parentNodes = computed(() => tree.value.list.filter((n) => n.hasChildren))
const expanded = ref(new Set())
let initialized = false

function initExpanded() {
  const keys = props.defaultExpandAll
    ? parentNodes.value.map((n) => n.key)
    : props.defaultExpandedKeys || []
  expanded.value = new Set(keys)
}
watch(
  tree,
  () => {
    if (initialized && !props.defaultExpandAll) return
    initialized = true
    initExpanded()
  },
  { immediate: true },
)

const visibleNodes = computed(() => {
  const res = []
  const walk = (list, visible) => {
    list.forEach((n) => {
      if (!visible) return
      res.push(n)
      walk(n.children, expanded.value.has(n.key))
    })
  }
  walk(tree.value.roots, true)
  return res
})

const current = ref(null)

function toggle(node) {
  if (!node.hasChildren) return
  const next = new Set(expanded.value)
  const opening = !next.has(node.key)
  if (opening) {
    if (props.accordion) {
      const siblings = node.parent ? node.parent.children : tree.value.roots
      siblings.forEach((s) => {
        if (s.key !== node.key) next.delete(s.key)
      })
    }
    next.add(node.key)
  } else {
    next.delete(node.key)
  }
  expanded.value = next
  emit(opening ? 'node-expand' : 'node-collapse', node.raw)
}

function onNodeClick(node) {
  current.value = node.key
  if (props.expandOnClickNode) toggle(node)
  emit('node-click', node.raw)
}

const checkedSet = computed(() => new Set(props.modelValue || []))
const isChecked = (node) => checkedSet.value.has(node.key)

function isIndeterminate(node) {
  if (!node.hasChildren) return false
  const all = node.children.every(isChecked)
  const some = node.children.some((c) => isChecked(c) || isIndeterminate(c))
  return !all && some
}

function toggleCheck(node) {
  if (node.disabled) return
  const next = new Set(checkedSet.value)
  const turnOn = !isChecked(node)
  const collect = (n, arr) => {
    arr.push(n)
    n.children.forEach((c) => collect(c, arr))
  }
  const affected = []
  collect(node, affected)
  affected.forEach((n) => {
    if (n.disabled) return
    if (turnOn) next.add(n.key)
    else next.delete(n.key)
  })
  let p = node.parent
  while (p) {
    if (p.children.length && p.children.every((c) => next.has(c.key))) next.add(p.key)
    else next.delete(p.key)
    p = p.parent
  }
  const keys = [...next]
  emit('update:modelValue', keys)
  emit('change', keys)
  emit('check', node.raw)
  formItem?.onFieldChange?.()
}

function expandAll() {
  expanded.value = new Set(parentNodes.value.map((n) => n.key))
}

function collapseAll() {
  expanded.value = new Set()
}

function getCheckedNodes() {
  return tree.value.list.filter(isChecked).map((n) => n.raw)
}

defineExpose({ expandAll, collapseAll, getCheckedNodes })
</script>

<template>
  <div class="nd-tree" :class="{ 'is-disabled': disabled }">
    <div
      v-for="node in visibleNodes"
      :key="node.key"
      class="nd-tree__node"
      :class="{
        'is-current': current === node.key,
        'is-disabled': node.disabled,
        'is-checked': isChecked(node),
      }"
      :style="{ paddingLeft: node.level * 18 + 'px' }"
      @click="onNodeClick(node)"
    >
      <span
        class="nd-tree__arrow"
        :class="{ 'is-expanded': expanded.has(node.key), 'is-leaf': !node.hasChildren }"
        @click.stop="toggle(node)"
      >
        ▸
      </span>
      <span
        v-if="showCheckbox"
        class="nd-tree__check"
        :class="{ 'is-checked': isChecked(node), 'is-indeterminate': isIndeterminate(node) }"
        @click.stop="toggleCheck(node)"
      >
        <svg v-if="isChecked(node)" viewBox="0 0 12 10" width="9" height="7" aria-hidden="true">
          <path d="M1 5l3.2 3.2L11 1.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" />
        </svg>
        <i v-else-if="isIndeterminate(node)" class="nd-tree__minus" />
      </span>
      <span class="nd-tree__label">
        <slot :node="node" :data="node.raw">{{ node.label }}</slot>
      </span>
    </div>
    <div v-if="!visibleNodes.length" class="nd-tree__empty">// NO DATA</div>
  </div>
</template>

<style scoped>
.nd-tree {
  width: 100%;
  font-family: var(--nd-font);
  font-size: 13px;
  color: var(--nd-text);
  user-select: none;
}
.nd-tree__node {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 30px;
  padding-right: 8px;
  cursor: pointer;
  transition: background var(--nd-transition), color var(--nd-transition);
}
.nd-tree__node:hover {
  background: rgba(0, 240, 255, 0.08);
}
.nd-tree__node.is-current > .nd-tree__label {
  color: var(--nd-cyan);
  text-shadow: 0 0 8px rgba(0, 240, 255, 0.6);
}
.nd-tree__node.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.nd-tree__arrow {
  width: 16px;
  flex-shrink: 0;
  text-align: center;
  color: var(--nd-text-3);
  font-size: 12px;
  transition: transform var(--nd-transition), color var(--nd-transition);
}
.nd-tree__arrow.is-expanded {
  transform: rotate(90deg);
  color: var(--nd-cyan);
}
.nd-tree__arrow.is-leaf {
  visibility: hidden;
}

.nd-tree__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  flex-shrink: 0;
  color: var(--nd-text-inverse);
  border: 1px solid rgba(0, 240, 255, 0.45);
  background: rgba(2, 6, 14, 0.72);
  transition: var(--nd-transition);
  clip-path: polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px));
}
.nd-tree__node:hover:not(.is-disabled) .nd-tree__check {
  border-color: var(--nd-cyan);
}
.nd-tree__check.is-checked,
.nd-tree__check.is-indeterminate {
  background: var(--nd-cyan);
  border-color: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.45);
}
.nd-tree__minus {
  width: 7px;
  height: 2px;
  background: var(--nd-text-inverse);
}

.nd-tree__label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.4;
}

.nd-tree__empty {
  padding: 12px;
  color: var(--nd-text-3);
  font-size: 11px;
  letter-spacing: 0.1em;
}
</style>
