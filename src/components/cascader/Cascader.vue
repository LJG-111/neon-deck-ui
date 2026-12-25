<script setup>
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from 'vue'
import {
  computePosition,
  nextZIndex,
  useClickOutside,
  useEscape,
} from '../../utils'

defineOptions({ name: 'NdCascader', inheritAttrs: false })

const props = defineProps({
  /** 选中路径的值数组，配合 v-model 使用 */
  modelValue: { type: Array, default: () => [] },
  options: { type: Array, default: () => [] },
  /** 字段映射 */
  props: {
    type: Object,
    default: () => ({ value: 'value', label: 'label', children: 'children', disabled: 'disabled' }),
  },
  placeholder: { type: String, default: '请选择' },
  disabled: Boolean,
  clearable: Boolean,
  filterable: Boolean,
  /** click | hover */
  expandTrigger: { type: String, default: 'click' },
  /** 显示完整路径，为 false 时只显示最后一级 */
  showAllLevels: { type: Boolean, default: true },
  separator: { type: String, default: ' / ' },
  /** 选中任意一级即触发值更新 */
  changeOnSelect: Boolean,
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change', 'clear', 'visible-change'])
const formItem = inject('ndFormItem', null)

const rootRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const query = ref('')
const activePath = ref([])
const panelStyle = ref({
  left: '-9999px',
  top: '-9999px',
  minWidth: '0px',
  zIndex: 2100,
})

const map = computed(() => ({ value: 'value', label: 'label', children: 'children', disabled: 'disabled', ...(props.props || {}) }))
const isError = computed(() => formItem?.validateState?.value === 'error')

const selectedNodes = computed(() => {
  const m = map.value
  const res = []
  let list = props.options
  for (const v of props.modelValue || []) {
    const hit = (list || []).find((o) => o[m.value] === v)
    if (!hit) break
    res.push(hit)
    list = hit[m.children]
  }
  return res
})

const labelText = computed(() => {
  const nodes = selectedNodes.value
  if (!nodes.length) return ''
  const arr = props.showAllLevels ? nodes : nodes.slice(-1)
  return arr.map((n) => n[map.value.label]).join(props.separator)
})

const columns = computed(() => {
  const m = map.value
  const cols = [props.options || []]
  activePath.value.forEach((n) => {
    const c = n[m.children]
    if (Array.isArray(c)) cols.push(c)
  })
  return cols
})

const flatPaths = computed(() => {
  const m = map.value
  const res = []
  const walk = (list, path) =>
    (list || []).forEach((o) => {
      const p = [...path, o]
      const c = o[m.children]
      if (Array.isArray(c) && c.length) walk(c, p)
      else res.push(p)
    })
  walk(props.options, [])
  return res
})

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  return flatPaths.value
    .filter((p) => p.some((n) => String(n[map.value.label]).toLowerCase().includes(q)))
    .slice(0, 50)
})

function isActive(option, level) {
  const cur = activePath.value[level]
  return !!cur && cur[map.value.value] === option[map.value.value]
}

function updatePosition() {
  if (!rootRef.value || !panelRef.value) return
  const { left, top } = computePosition(rootRef.value, panelRef.value, 'bottom-start', 4)
  panelStyle.value = {
    left: `${left}px`,
    top: `${top}px`,
    minWidth: `${rootRef.value.offsetWidth}px`,
    zIndex: panelStyle.value.zIndex,
  }
}

function syncScroll(on) {
  const fn = on ? 'addEventListener' : 'removeEventListener'
  window[fn]('scroll', updatePosition, true)
  window[fn]('resize', updatePosition)
}

async function openPanel() {
  if (props.disabled || open.value) return
  activePath.value = selectedNodes.value.slice()
  panelStyle.value.zIndex = nextZIndex()
  open.value = true
  emit('visible-change', true)
  await nextTick()
  updatePosition()
  syncScroll(true)
}

function closePanel() {
  if (!open.value) return
  open.value = false
  query.value = ''
  emit('visible-change', false)
  syncScroll(false)
}

function commit(nodes) {
  const value = nodes.map((n) => n[map.value.value])
  emit('update:modelValue', value)
  emit('change', value, nodes)
  formItem?.onFieldChange?.()
  formItem?.onFieldBlur?.()
}

function pick(option, level) {
  if (option[map.value.disabled]) return
  const next = activePath.value.slice(0, level)
  next.push(option)
  activePath.value = next
  const children = option[map.value.children]
  if (!Array.isArray(children) || !children.length) {
    commit(next)
    closePanel()
  } else if (props.changeOnSelect) {
    commit(next)
  }
}

function onOptionEnter(option, level) {
  if (props.expandTrigger !== 'hover' || option[map.value.disabled]) return
  activePath.value = [...activePath.value.slice(0, level), option]
}

function pickPath(path) {
  commit(path)
  closePanel()
}

function clear() {
  emit('update:modelValue', [])
  emit('change', [], [])
  emit('clear')
  formItem?.onFieldChange?.()
}

function toggle() {
  if (open.value) closePanel()
  else openPanel()
}

useClickOutside([rootRef, panelRef], closePanel, open)
useEscape(closePanel, open)

watch(
  () => props.disabled,
  (v) => {
    if (v) closePanel()
  },
)

onBeforeUnmount(() => syncScroll(false))
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="nd-cascader"
    :class="[
      `nd-cascader--${size}`,
      { 'is-open': open, 'is-disabled': disabled, 'is-error': isError },
    ]"
    @click="toggle"
  >
    <span :class="labelText ? 'nd-cascader__text' : 'nd-cascader__placeholder'">
      {{ labelText || placeholder }}
    </span>
    <span
      v-if="clearable && labelText && !disabled"
      class="nd-cascader__clear"
      @click.stop="clear"
    >
      <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
        <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" fill="none" />
      </svg>
    </span>
    <svg class="nd-cascader__arrow" :class="{ 'is-open': open }" viewBox="0 0 12 8" width="11" height="8" aria-hidden="true">
      <path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.6" fill="none" />
    </svg>
  </div>

  <Teleport to="body">
    <Transition name="nd-pop">
      <div
        v-if="open"
        ref="panelRef"
        class="nd-cascader__panel"
        :style="panelStyle"
        @click.stop
      >
        <div v-if="filterable" class="nd-cascader__search">
          <span class="nd-cascader__search-prompt">&gt;</span>
          <input v-model="query" class="nd-cascader__search-input" placeholder="输入关键字搜索..." />
        </div>

        <div v-if="filterable && query.trim()" class="nd-cascader__list nd-scroll">
          <div
            v-for="(p, i) in filtered"
            :key="i"
            class="nd-cascader__option"
            @click="pickPath(p)"
          >
            {{ p.map((n) => n[map.label]).join(separator) }}
          </div>
          <div v-if="!filtered.length" class="nd-cascader__empty">// NO MATCH</div>
        </div>

        <div v-else class="nd-cascader__columns">
          <div v-for="(col, level) in columns" :key="level" class="nd-cascader__list nd-scroll">
            <div
              v-for="opt in col"
              :key="opt[map.value]"
              class="nd-cascader__option"
              :class="{
                'is-active': isActive(opt, level),
                'is-disabled': opt[map.disabled],
              }"
              @click="pick(opt, level)"
              @mouseenter="onOptionEnter(opt, level)"
            >
              <span class="nd-cascader__option-label">{{ opt[map.label] }}</span>
              <span v-if="Array.isArray(opt[map.children]) && opt[map.children].length" class="nd-cascader__option-arrow">›</span>
            </div>
            <div v-if="!col.length" class="nd-cascader__empty">// EMPTY</div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-cascader {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: var(--nd-control-h);
  padding: 0 10px;
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-line);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}
.nd-cascader:hover:not(.is-disabled) {
  border-color: rgba(0, 240, 255, 0.45);
}
.nd-cascader.is-open {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}
.nd-cascader.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}
.nd-cascader.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.nd-cascader--sm {
  min-height: var(--nd-control-h-sm);
  font-size: 12px;
  padding: 0 8px;
}
.nd-cascader--lg {
  min-height: var(--nd-control-h-lg);
  font-size: 14px;
  padding: 0 14px;
}
.nd-cascader__text,
.nd-cascader__placeholder {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nd-cascader__placeholder {
  color: var(--nd-text-3);
}
.nd-cascader__clear,
.nd-cascader__arrow {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--nd-text-3);
  transition: var(--nd-transition);
}
.nd-cascader__clear:hover {
  color: var(--nd-red);
}
.nd-cascader__arrow.is-open {
  color: var(--nd-cyan);
  transform: rotate(180deg);
}

.nd-cascader__panel {
  position: fixed;
  z-index: var(--nd-z-popup);
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.6))
    drop-shadow(0 0 12px rgba(0, 240, 255, 0.16));
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}
.nd-cascader__search {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.03);
}
.nd-cascader__search-prompt {
  color: var(--nd-cyan);
  font-weight: 700;
}
.nd-cascader__search-input {
  flex: 1;
  min-width: 200px;
  background: transparent;
  border: none;
  outline: none;
  color: var(--nd-text);
  font: inherit;
}
.nd-cascader__search-input::placeholder {
  color: var(--nd-text-3);
}
.nd-cascader__columns {
  display: flex;
  align-items: stretch;
}
.nd-cascader__list {
  min-width: 150px;
  max-height: 220px;
  overflow: auto;
  padding: 4px;
}
.nd-cascader__columns .nd-cascader__list + .nd-cascader__list {
  border-left: 1px dashed var(--nd-line-soft);
}
.nd-cascader__option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px 7px 8px;
  cursor: pointer;
  white-space: nowrap;
  transition: background var(--nd-transition), color var(--nd-transition);
}
.nd-cascader__option:hover:not(.is-disabled),
.nd-cascader__option.is-active {
  background: rgba(0, 240, 255, 0.12);
  color: var(--nd-cyan);
}
.nd-cascader__option.is-disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.nd-cascader__option-label {
  flex: 1;
}
.nd-cascader__option-arrow {
  color: var(--nd-text-3);
  font-size: 14px;
}
.nd-cascader__empty {
  padding: 10px 8px;
  color: var(--nd-text-3);
  letter-spacing: 0.1em;
}
</style>
