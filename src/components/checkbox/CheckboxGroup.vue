<script setup>
import { computed, inject, provide } from 'vue'

defineOptions({ name: 'NdCheckboxGroup' })

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  disabled: Boolean,
  min: { type: Number, default: undefined },
  max: { type: Number, default: undefined },
})

const emit = defineEmits(['update:modelValue', 'change'])
const formItem = inject('ndFormItem', null)

provide('ndCheckboxGroup', {
  value: computed(() => props.modelValue || []),
  disabled: computed(() => props.disabled),
  toggle(val) {
    if (props.disabled) return
    const cur = Array.isArray(props.modelValue) ? [...props.modelValue] : []
    const i = cur.indexOf(val)
    if (i > -1) {
      if (props.min !== undefined && cur.length <= props.min) return
      cur.splice(i, 1)
    } else {
      if (props.max !== undefined && cur.length >= props.max) return
      cur.push(val)
    }
    emit('update:modelValue', cur)
    emit('change', cur)
    formItem?.onFieldChange?.()
  },
})
</script>

<template>
  <div class="nd-checkbox-group">
    <slot />
  </div>
</template>

<style scoped>
.nd-checkbox-group {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 22px;
}
</style>
