<script setup>
import { computed, inject, ref, useAttrs } from 'vue'

defineOptions({ name: 'NdInput', inheritAttrs: false })

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  /** text | password | email | number | textarea ... */
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabled: Boolean,
  readonly: Boolean,
  clearable: Boolean,
  /** sm | md | lg */
  size: { type: String, default: 'md' },
  rows: { type: Number, default: 3 },
  maxlength: [String, Number],
})

const emit = defineEmits(['update:modelValue', 'input', 'change', 'focus', 'blur', 'clear'])
const attrs = useAttrs()
const formItem = inject('ndFormItem', null)
const inputRef = ref(null)
const focused = ref(false)

const inputAttrs = computed(() => {
  const { class: _c, style: _s, ...rest } = attrs
  return rest
})

const isError = computed(() => formItem?.validateState?.value === 'error')
const isTextarea = computed(() => props.type === 'textarea')
const hasValue = computed(
  () =>
    props.modelValue !== '' &&
    props.modelValue !== null &&
    props.modelValue !== undefined,
)

const model = computed({
  get: () => (props.modelValue === null || props.modelValue === undefined ? '' : props.modelValue),
  set: (v) => emit('update:modelValue', v),
})

function onInput(e) {
  model.value = e.target.value
  emit('input', e.target.value)
  formItem?.onFieldChange?.()
}

function onChange(e) {
  emit('change', e.target.value)
}

function onFocus(e) {
  focused.value = true
  emit('focus', e)
}

function onBlur(e) {
  focused.value = false
  emit('blur', e)
  formItem?.onFieldBlur?.()
}

function clear() {
  emit('update:modelValue', '')
  emit('input', '')
  emit('change', '')
  emit('clear')
  formItem?.onFieldChange?.()
  inputRef.value?.focus?.()
}

function focus() {
  inputRef.value?.focus?.()
}
function blur() {
  inputRef.value?.blur?.()
}

defineExpose({ focus, blur, inputRef })
</script>

<template>
  <div
    class="nd-input"
    :class="[
      `nd-input--${size}`,
      attrs.class,
      { 'is-disabled': disabled, 'is-focus': focused, 'is-textarea': isTextarea, 'is-error': isError },
    ]"
    :style="attrs.style"
  >
    <span v-if="$slots.prefix" class="nd-input__affix nd-input__prefix"><slot name="prefix" /></span>
    <textarea
      v-if="isTextarea"
      ref="inputRef"
      v-bind="inputAttrs"
      class="nd-input__inner"
      :value="model"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <input
      v-else
      ref="inputRef"
      v-bind="inputAttrs"
      class="nd-input__inner"
      :type="type"
      :value="model"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :maxlength="maxlength"
      @input="onInput"
      @change="onChange"
      @focus="onFocus"
      @blur="onBlur"
    />
    <button
      v-if="clearable && hasValue && !disabled && !readonly"
      type="button"
      class="nd-input__clear"
      aria-label="clear"
      @mousedown.prevent
      @click="clear"
    >
      <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
        <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.6" fill="none" />
      </svg>
    </button>
    <span v-if="$slots.suffix" class="nd-input__affix nd-input__suffix"><slot name="suffix" /></span>
  </div>
</template>

<style scoped>
.nd-input {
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
  transition: border-color var(--nd-transition), box-shadow var(--nd-transition),
    background var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}

.nd-input:hover:not(.is-disabled) {
  border-color: rgba(0, 240, 255, 0.45);
}

.nd-input.is-focus {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}

.nd-input.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}
.nd-input.is-error.is-focus {
  box-shadow: inset 0 0 18px rgba(var(--nd-red-rgb), 0.18);
}

.nd-input.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: rgba(10, 16, 32, 0.6);
}

.nd-input__inner {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  background: transparent;
  border: none;
  outline: none;
  color: inherit;
  font: inherit;
  letter-spacing: 0.02em;
}

.nd-input__inner::placeholder {
  color: var(--nd-text-3);
}

.nd-input.is-textarea {
  align-items: stretch;
  padding: 6px 10px;
}
.nd-input.is-textarea .nd-input__inner {
  min-height: 72px;
  line-height: 1.65;
  resize: vertical;
}

.nd-input__affix {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--nd-text-3);
  font-size: 12px;
}

.nd-input__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: none;
  background: rgba(0, 240, 255, 0.1);
  color: var(--nd-text-2);
  cursor: pointer;
  flex-shrink: 0;
  transition: var(--nd-transition);
}
.nd-input__clear:hover {
  background: rgba(var(--nd-red-rgb), 0.3);
  color: #ffffff;
}

.nd-input--sm {
  min-height: var(--nd-control-h-sm);
  font-size: 12px;
  padding: 0 8px;
}
.nd-input--lg {
  min-height: var(--nd-control-h-lg);
  font-size: 14px;
  padding: 0 14px;
}
</style>
