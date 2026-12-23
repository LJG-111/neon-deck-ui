<script setup>
import { computed, inject } from 'vue'

defineOptions({ name: 'NdCheckbox' })

const props = defineProps({
  modelValue: Boolean,
  value: { type: [String, Number, Boolean], default: undefined },
  label: { type: [String, Number], default: '' },
  disabled: Boolean,
  indeterminate: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change'])
const group = inject('ndCheckboxGroup', null)
const formItem = inject('ndFormItem', null)

const ownValue = computed(() =>
  props.value !== undefined ? props.value : props.label,
)
const checked = computed(() => {
  if (group) return group.value.value.includes(ownValue.value)
  return !!props.modelValue
})
const isDisabled = computed(
  () => props.disabled || (group ? group.disabled.value : false),
)
const isIndeterminate = computed(() => props.indeterminate && !checked.value)

function toggle() {
  if (isDisabled.value) return
  if (group) {
    group.toggle(ownValue.value)
  } else {
    const next = !checked.value
    emit('update:modelValue', next)
    emit('change', next)
    formItem?.onFieldChange?.()
  }
}
</script>

<template>
  <label
    class="nd-checkbox"
    :class="{
      'is-checked': checked,
      'is-disabled': isDisabled,
      'is-indeterminate': isIndeterminate,
    }"
    @click.prevent="toggle"
  >
    <span class="nd-checkbox__box">
      <svg v-if="checked" viewBox="0 0 12 10" width="10" height="8" aria-hidden="true">
        <path
          d="M1 5l3.2 3.2L11 1.4"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="square"
        />
      </svg>
      <span v-else-if="isIndeterminate" class="nd-checkbox__minus" />
    </span>
    <span v-if="label !== '' || $slots.default" class="nd-checkbox__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.nd-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--nd-font);
  font-size: 13px;
  color: var(--nd-text);
  cursor: pointer;
  user-select: none;
  line-height: 1.2;
}

.nd-checkbox__box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border: 1px solid rgba(0, 240, 255, 0.45);
  background: rgba(2, 6, 14, 0.72);
  color: var(--nd-text-inverse);
  transition: var(--nd-transition);
  clip-path: polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px));
}

.nd-checkbox:hover:not(.is-disabled) .nd-checkbox__box {
  border-color: var(--nd-cyan);
  box-shadow: inset 0 0 8px rgba(0, 240, 255, 0.25);
}

.nd-checkbox.is-checked .nd-checkbox__box,
.nd-checkbox.is-indeterminate .nd-checkbox__box {
  background: var(--nd-cyan);
  border-color: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.45);
}

.nd-checkbox__minus {
  width: 8px;
  height: 2px;
  background: var(--nd-text-inverse);
}

.nd-checkbox__label {
  line-height: 1.4;
}

.nd-checkbox.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
