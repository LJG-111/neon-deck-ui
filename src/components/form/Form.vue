<script setup>
import { computed, provide } from 'vue'

defineOptions({ name: 'NdForm' })

const props = defineProps({
  model: { type: Object, default: () => ({}) },
  rules: { type: Object, default: () => ({}) },
  labelWidth: { type: [String, Number], default: 'auto' },
  /** left | right | top */
  labelPosition: { type: String, default: 'right' },
  disabled: Boolean,
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['validate', 'submit'])
const fields = new Set()

const labelWidthCss = computed(() =>
  typeof props.labelWidth === 'number'
    ? `${props.labelWidth}px`
    : props.labelWidth,
)

async function validateField(prop) {
  const target = [...fields].find((f) => f.prop === prop)
  if (!target) return true
  return target.validate()
}

async function validate() {
  const results = await Promise.all([...fields].map((f) => f.validate()))
  const ok = results.every(Boolean)
  emit('validate', ok)
  return ok
}

function resetFields() {
  fields.forEach((f) => f.reset())
}

function clearValidate() {
  fields.forEach((f) => f.clearValidate())
}

provide('ndForm', {
  model: props.model,
  rules: computed(() => props.rules || {}),
  disabled: computed(() => props.disabled),
  size: computed(() => props.size),
  register(field) {
    fields.add(field)
  },
  unregister(field) {
    fields.delete(field)
  },
  validateField,
  validate,
})

defineExpose({ validate, validateField, resetFields, clearValidate })
</script>

<template>
  <form
    class="nd-form"
    :class="[
      `nd-form--${labelPosition}`,
      `nd-form--${size}`,
      { 'is-disabled': disabled },
    ]"
    :style="{ '--nd-form-label-width': labelWidthCss }"
    @submit.prevent="emit('submit', $event)"
  >
    <slot />
  </form>
</template>

<style scoped>
.nd-form {
  font-family: var(--nd-font);
  width: 100%;
}

.nd-form--top :deep(.nd-form-item) {
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
}

.nd-form--top :deep(.nd-form-item__label) {
  flex-basis: auto !important;
  width: auto !important;
  text-align: left;
  line-height: 1.4;
}

.nd-form--left :deep(.nd-form-item__label) {
  text-align: left;
}
</style>
