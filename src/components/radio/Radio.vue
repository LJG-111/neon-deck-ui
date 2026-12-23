<script setup>
import { computed, inject } from 'vue'

defineOptions({ name: 'NdRadio' })

const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: undefined },
  value: { type: [String, Number, Boolean], default: undefined },
  label: { type: [String, Number], default: '' },
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change'])
const group = inject('ndRadioGroup', null)
const formItem = inject('ndFormItem', null)

const ownValue = computed(() =>
  props.value !== undefined ? props.value : props.label,
)
const checked = computed(() => {
  if (group) return group.value.value === ownValue.value
  return props.modelValue === ownValue.value
})
const isDisabled = computed(
  () => props.disabled || (group ? group.disabled.value : false),
)

function select() {
  if (isDisabled.value) return
  if (group) {
    group.select(ownValue.value)
  } else if (!checked.value) {
    emit('update:modelValue', ownValue.value)
    emit('change', ownValue.value)
    formItem?.onFieldChange?.()
  }
}
</script>

<template>
  <label
    class="nd-radio"
    :class="{ 'is-checked': checked, 'is-disabled': isDisabled }"
    @click.prevent="select"
  >
    <span class="nd-radio__circle">
      <span v-if="checked" class="nd-radio__dot" />
    </span>
    <span v-if="label !== '' || $slots.default" class="nd-radio__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.nd-radio {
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

.nd-radio__circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  border: 1px solid rgba(0, 240, 255, 0.45);
  border-radius: 50%;
  background: rgba(2, 6, 14, 0.72);
  transition: var(--nd-transition);
}

.nd-radio:hover:not(.is-disabled) .nd-radio__circle {
  border-color: var(--nd-cyan);
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.25);
}

.nd-radio.is-checked .nd-radio__circle {
  border-color: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}

.nd-radio__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--nd-cyan);
  box-shadow: 0 0 6px var(--nd-cyan);
}

.nd-radio__label {
  line-height: 1.4;
}

.nd-radio.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
