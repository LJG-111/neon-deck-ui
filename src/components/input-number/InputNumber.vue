<script setup>
import { computed, inject, ref, watch } from 'vue'

defineOptions({ name: 'NdInputNumber' })

const props = defineProps({
  modelValue: { type: Number, default: undefined },
  min: { type: Number, default: -Infinity },
  max: { type: Number, default: Infinity },
  step: { type: Number, default: 1 },
  precision: { type: Number, default: undefined },
  placeholder: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change', 'focus', 'blur'])
const formItem = inject('ndFormItem', null)

const focused = ref(false)
const text = ref(formatValue(props.modelValue))

const isError = computed(() => formItem?.validateState?.value === 'error')
const isMin = computed(
  () => typeof props.modelValue === 'number' && props.modelValue <= props.min,
)
const isMax = computed(
  () => typeof props.modelValue === 'number' && props.modelValue >= props.max,
)

watch(
  () => props.modelValue,
  (v) => {
    if (!focused.value) text.value = formatValue(v)
  },
)

function round(n) {
  if (props.precision === undefined) return n
  return Number(Number(n).toFixed(props.precision))
}

function formatValue(v) {
  if (v === undefined || v === null || v === '' || Number.isNaN(v)) return ''
  return props.precision !== undefined ? Number(v).toFixed(props.precision) : String(v)
}

function clamp(n) {
  let v = Math.min(props.max, Math.max(props.min, n))
  v = round(v)
  return v
}

function commit(v) {
  if (v === undefined || v === null || Number.isNaN(Number(v))) {
    text.value = formatValue(props.modelValue)
    return
  }
  const next = clamp(Number(v))
  text.value = formatValue(next)
  if (next !== props.modelValue) {
    emit('update:modelValue', next)
    emit('change', next)
    formItem?.onFieldChange?.()
  }
}

function onInput(e) {
  text.value = e.target.value
  const n = Number(text.value)
  if (text.value.trim() !== '' && !Number.isNaN(n)) {
    const next = round(n)
    if (next !== props.modelValue) emit('update:modelValue', next)
  }
}

function onFocus(e) {
  focused.value = true
  emit('focus', e)
}

function onBlur(e) {
  focused.value = false
  commit(text.value === '' ? undefined : Number(text.value))
  emit('blur', e)
  formItem?.onFieldBlur?.()
}

function stepBy(dir) {
  if (props.disabled || props.readonly) return
  const base =
    typeof props.modelValue === 'number'
      ? props.modelValue
      : Number(text.value)
  const cur = Number.isFinite(base) ? base : 0
  commit(cur + props.step * dir)
}
</script>

<template>
  <div
    class="nd-input-number"
    :class="[`nd-input-number--${size}`, { 'is-disabled': disabled, 'is-error': isError }]"
  >
    <button
      type="button"
      class="nd-input-number__btn"
      :disabled="disabled || isMin"
      aria-label="decrease"
      @click="stepBy(-1)"
    >
      <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
        <path d="M1 5h8" stroke="currentColor" stroke-width="1.6" />
      </svg>
    </button>
    <input
      class="nd-input-number__input"
      :value="text"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      inputmode="decimal"
      @input="onInput"
      @focus="onFocus"
      @blur="onBlur"
      @keydown.up.prevent="stepBy(1)"
      @keydown.down.prevent="stepBy(-1)"
    />
    <button
      type="button"
      class="nd-input-number__btn"
      :disabled="disabled || isMax"
      aria-label="increase"
      @click="stepBy(1)"
    >
      <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
        <path d="M1 5h8M5 1v8" stroke="currentColor" stroke-width="1.6" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.nd-input-number {
  display: inline-flex;
  align-items: stretch;
  height: var(--nd-control-h);
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-line);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 13px;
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

.nd-input-number:focus-within {
  border-color: var(--nd-cyan);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}

.nd-input-number.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}

.nd-input-number.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nd-input-number__input {
  width: 68px;
  min-width: 0;
  padding: 0 4px;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
  text-align: center;
}
.nd-input-number__input::placeholder {
  color: var(--nd-text-3);
}

.nd-input-number__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  padding: 0;
  border: none;
  background: rgba(0, 240, 255, 0.05);
  color: var(--nd-cyan);
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-input-number__btn:first-child {
  border-right: 1px solid var(--nd-line-soft);
}
.nd-input-number__btn:last-child {
  border-left: 1px solid var(--nd-line-soft);
}
.nd-input-number__btn:hover:not(:disabled) {
  background: rgba(0, 240, 255, 0.18);
  color: #ffffff;
}
.nd-input-number__btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.nd-input-number--sm {
  height: var(--nd-control-h-sm);
  font-size: 12px;
}
.nd-input-number--sm .nd-input-number__btn {
  width: 22px;
}
.nd-input-number--sm .nd-input-number__input {
  width: 52px;
}
.nd-input-number--lg {
  height: var(--nd-control-h-lg);
  font-size: 14px;
}
.nd-input-number--lg .nd-input-number__btn {
  width: 34px;
}
.nd-input-number--lg .nd-input-number__input {
  width: 84px;
}
</style>
