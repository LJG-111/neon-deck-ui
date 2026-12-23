<script setup>
import { computed, inject, provide } from 'vue'

defineOptions({ name: 'NdRadioGroup' })

const props = defineProps({
  modelValue: { type: [String, Number, Boolean], default: undefined },
  disabled: Boolean,
  name: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const formItem = inject('ndFormItem', null)

provide('ndRadioGroup', {
  value: computed(() => props.modelValue),
  disabled: computed(() => props.disabled),
  select(val) {
    if (props.disabled) return
    if (val === props.modelValue) return
    emit('update:modelValue', val)
    emit('change', val)
    formItem?.onFieldChange?.()
  },
})
</script>

<template>
  <div class="nd-radio-group" role="radiogroup">
    <slot />
  </div>
</template>

<style scoped>
.nd-radio-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 22px;
}
</style>
