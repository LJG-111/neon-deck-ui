<script setup>
import { inject } from 'vue'

defineOptions({ name: 'NdSwitch' })

const props = defineProps({
  modelValue: Boolean,
  disabled: Boolean,
  activeText: { type: String, default: '' },
  inactiveText: { type: String, default: '' },
  /** sm | md */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const formItem = inject('ndFormItem', null)

function toggle() {
  if (props.disabled) return
  const next = !props.modelValue
  emit('update:modelValue', next)
  emit('change', next)
  formItem?.onFieldChange?.()
}
</script>

<template>
  <button
    type="button"
    class="nd-switch"
    :class="[`nd-switch--${size}`, { 'is-checked': modelValue, 'is-disabled': disabled }]"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    @click="toggle"
  >
    <span class="nd-switch__track">
      <span class="nd-switch__label nd-switch__label--on">ON</span>
      <span class="nd-switch__label nd-switch__label--off">OFF</span>
      <span class="nd-switch__thumb" />
    </span>
    <span v-if="activeText || inactiveText" class="nd-switch__text">
      {{ modelValue ? activeText : inactiveText }}
    </span>
  </button>
</template>

<style scoped>
.nd-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  font-family: var(--nd-font);
  cursor: pointer;
  outline: none;
}

.nd-switch__track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 52px;
  height: 24px;
  padding: 0 5px;
  background: rgba(2, 6, 14, 0.8);
  border: 1px solid rgba(0, 240, 255, 0.32);
  color: var(--nd-text-3);
  font-size: 8px;
  letter-spacing: 0.08em;
  transition: var(--nd-transition);
  clip-path: polygon(0 0, calc(100% - 5px) 0, 100% 5px, 100% 100%, 5px 100%, 0 calc(100% - 5px));
}

.nd-switch__label {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  transition: opacity var(--nd-transition);
  font-weight: 700;
  line-height: 1;
}
.nd-switch__label--on {
  right: 6px;
  opacity: 0;
  color: var(--nd-text-inverse);
}
.nd-switch__label--off {
  left: 6px;
  opacity: 1;
}

.nd-switch__thumb {
  position: absolute;
  left: 3px;
  width: 16px;
  height: 16px;
  background: var(--nd-text-2);
  transition: transform var(--nd-transition), background var(--nd-transition),
    box-shadow var(--nd-transition);
  clip-path: polygon(0 0, calc(100% - 3px) 0, 100% 3px, 100% 100%, 3px 100%, 0 calc(100% - 3px));
}

.nd-switch:hover:not(.is-disabled) .nd-switch__track {
  border-color: var(--nd-cyan);
}

.nd-switch.is-checked .nd-switch__track {
  background: rgba(0, 240, 255, 0.16);
  border-color: var(--nd-cyan);
  box-shadow: inset 0 0 12px rgba(0, 240, 255, 0.28);
}
.nd-switch.is-checked .nd-switch__thumb {
  transform: translateX(28px);
  background: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.8);
}
.nd-switch.is-checked .nd-switch__label--on {
  opacity: 1;
}
.nd-switch.is-checked .nd-switch__label--off {
  opacity: 0;
}

.nd-switch:focus-visible .nd-switch__track {
  border-color: #ffffff;
}

.nd-switch__text {
  font-size: 12px;
  color: var(--nd-text-2);
  letter-spacing: 0.06em;
}
.nd-switch.is-checked .nd-switch__text {
  color: var(--nd-cyan);
}

.nd-switch.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.nd-switch--sm .nd-switch__track {
  width: 40px;
  height: 20px;
}
.nd-switch--sm .nd-switch__thumb {
  width: 12px;
  height: 12px;
}
.nd-switch--sm.is-checked .nd-switch__thumb {
  transform: translateX(20px);
}
.nd-switch--sm .nd-switch__label {
  display: none;
}
</style>
