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
import NdIcon from '../icon/Icon.vue'

defineOptions({ name: 'NdSelect', inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number, Array, Boolean], default: undefined },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择' },
  clearable: Boolean,
  disabled: Boolean,
  multiple: Boolean,
  filterable: Boolean,
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change', 'clear', 'visible-change'])
const formItem = inject('ndFormItem', null)

const rootRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const query = ref('')
const panelStyle = ref({
  left: '-9999px',
  top: '-9999px',
  minWidth: '0px',
  zIndex: 2100,
})

const isError = computed(() => formItem?.validateState?.value === 'error')

const selectedList = computed(() => {
  if (props.multiple) {
    const arr = Array.isArray(props.modelValue) ? props.modelValue : []
    return props.options.filter((o) => arr.includes(o.value))
  }
  const hit = props.options.find((o) => o.value === props.modelValue)
  return hit ? [hit] : []
})
const hasSelection = computed(() => selectedList.value.length > 0)

const filtered = computed(() => {
  if (!props.filterable || !query.value.trim()) return props.options
  const q = query.value.trim().toLowerCase()
  return props.options.filter((o) =>
    String(o.label ?? '').toLowerCase().includes(q),
  )
})

function isSelected(opt) {
  if (props.multiple) return (props.modelValue || []).includes(opt.value)
  return props.modelValue === opt.value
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

async function openPanel() {
  if (props.disabled || open.value) return
  panelStyle.value.zIndex = nextZIndex()
  open.value = true
  emit('visible-change', true)
  await nextTick()
  updatePosition()
  window.addEventListener('scroll', updatePosition, true)
  window.addEventListener('resize', updatePosition)
}

function closePanel() {
  if (!open.value) return
  open.value = false
  query.value = ''
  emit('visible-change', false)
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
}

function toggle() {
  if (props.disabled) return
  if (open.value) closePanel()
  else openPanel()
}

function emitChange(v) {
  emit('update:modelValue', v)
  emit('change', v)
  formItem?.onFieldChange?.()
}

function pick(opt) {
  if (opt.disabled) return
  if (props.multiple) {
    const cur = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const i = cur.indexOf(opt.value)
    if (i > -1) cur.splice(i, 1)
    else cur.push(opt.value)
    emitChange(cur)
  } else {
    emitChange(opt.value)
    closePanel()
  }
}

function removeValue(val) {
  const cur = (props.modelValue || []).filter((v) => v !== val)
  emitChange(cur)
}

function clear() {
  const v = props.multiple ? [] : undefined
  emit('update:modelValue', v)
  emit('change', v)
  emit('clear')
  formItem?.onFieldChange?.()
}

useClickOutside([rootRef, panelRef], closePanel, open)
useEscape(closePanel, open)

watch(
  () => props.disabled,
  (v) => {
    if (v) closePanel()
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updatePosition, true)
  window.removeEventListener('resize', updatePosition)
})
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="nd-select"
    :class="[
      `nd-select--${size}`,
      {
        'is-open': open,
        'is-disabled': disabled,
        'is-error': isError,
        'is-multiple': multiple,
      },
    ]"
    @click="toggle"
  >
    <div class="nd-select__value">
      <template v-if="multiple">
        <span v-for="opt in selectedList" :key="opt.value" class="nd-select__tag">
          {{ opt.label }}
          <nd-icon
            class="nd-select__tag-x"
            name="close"
            :size="10"
            @click.stop="removeValue(opt.value)"
          />
        </span>
        <span v-if="!hasSelection" class="nd-select__placeholder">{{ placeholder }}</span>
      </template>
      <template v-else>
        <span v-if="hasSelection" class="nd-select__text">{{ selectedList[0].label }}</span>
        <span v-else class="nd-select__placeholder">{{ placeholder }}</span>
      </template>
    </div>
    <span
      v-if="clearable && hasSelection && !disabled"
      class="nd-select__clear"
      @click.stop="clear"
    >
      <nd-icon name="close" :size="12" />
    </span>
    <nd-icon
      class="nd-select__arrow"
      :class="{ 'is-open': open }"
      name="chevron-down"
      :size="12"
    />
  </div>

  <Teleport to="body">
    <Transition name="nd-pop">
      <div
        v-if="open"
        ref="panelRef"
        class="nd-select__panel nd-scroll"
        :style="panelStyle"
        @click.stop
      >
        <div v-if="filterable" class="nd-select__search">
          <span class="nd-select__search-prompt">&gt;</span>
          <input
            v-model="query"
            class="nd-select__search-input"
            placeholder="输入关键字过滤..."
          />
        </div>
        <div class="nd-select__list">
          <div
            v-for="opt in filtered"
            :key="opt.value"
            class="nd-select__option"
            :class="{ 'is-selected': isSelected(opt), 'is-disabled': opt.disabled }"
            @click="pick(opt)"
          >
            <span class="nd-select__option-mark">
              <nd-icon v-if="isSelected(opt)" name="chevron-right" :size="10" />
            </span>
            <span class="nd-select__option-label">{{ opt.label }}</span>
            <span v-if="isSelected(opt)" class="nd-select__option-check">
              <nd-icon name="check" :size="12" />
            </span>
          </div>
          <div v-if="!filtered.length" class="nd-select__empty">// NO MATCH</div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-select {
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

.nd-select:hover:not(.is-disabled) {
  border-color: rgba(0, 240, 255, 0.45);
}

.nd-select.is-open {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}

.nd-select.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}

.nd-select.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nd-select__value {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
  min-height: 22px;
}

.nd-select__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nd-select__placeholder {
  color: var(--nd-text-3);
}

.nd-select__tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1px 6px;
  font-size: 11px;
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid rgba(0, 240, 255, 0.3);
}

.nd-select__tag-x {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  opacity: 0.7;
}
.nd-select__tag-x:hover {
  color: var(--nd-red);
  opacity: 1;
}

.nd-select__clear,
.nd-select__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--nd-text-3);
  transition: var(--nd-transition);
}

.nd-select__clear:hover {
  color: var(--nd-red);
}

.nd-select__arrow.is-open {
  color: var(--nd-cyan);
  transform: rotate(180deg);
}

/* ---- 下拉面板 ---- */
.nd-select__panel {
  position: fixed;
  z-index: var(--nd-z-popup);
  max-height: 280px;
  overflow: auto;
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

.nd-select__search {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.03);
}
.nd-select__search-prompt {
  color: var(--nd-cyan);
  font-weight: 700;
}
.nd-select__search-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--nd-text);
  font: inherit;
}
.nd-select__search-input::placeholder {
  color: var(--nd-text-3);
}

.nd-select__list {
  padding: 4px;
}

.nd-select__option {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 8px;
  cursor: pointer;
  transition: background var(--nd-transition), color var(--nd-transition);
}
.nd-select__option:hover:not(.is-disabled) {
  background: rgba(0, 240, 255, 0.12);
  color: #ffffff;
}
.nd-select__option.is-selected {
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.07);
}
.nd-select__option.is-disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.nd-select__option-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 10px;
  color: var(--nd-cyan);
  flex-shrink: 0;
}
.nd-select__option-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nd-select__option-check {
  display: inline-flex;
  align-items: center;
  color: var(--nd-cyan);
}

.nd-select__empty {
  padding: 16px 8px;
  text-align: center;
  color: var(--nd-text-3);
  letter-spacing: 0.1em;
}

.nd-select--sm {
  min-height: var(--nd-control-h-sm);
  font-size: 12px;
}
.nd-select--lg {
  min-height: var(--nd-control-h-lg);
  font-size: 14px;
}
</style>
