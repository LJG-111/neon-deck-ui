<script setup>
import { computed, provide, ref, watch } from 'vue'

defineOptions({ name: 'NdCollapse' })

const props = defineProps({
  modelValue: { type: [Array, String, Number], default: () => [] },
  accordion: Boolean,
  bordered: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'change'])

function normalize(v) {
  if (props.accordion) {
    return v === undefined || v === null || v === '' ? [] : [v]
  }
  return Array.isArray(v) ? [...v] : v === undefined || v === null ? [] : [v]
}

const inner = ref(normalize(props.modelValue))
watch(
  () => props.modelValue,
  (v) => {
    inner.value = normalize(v)
  },
)

provide('ndCollapse', {
  activeNames: computed(() => inner.value),
  toggle(name) {
    let next
    if (props.accordion) {
      next = inner.value.includes(name) ? [] : [name]
    } else {
      next = inner.value.includes(name)
        ? inner.value.filter((n) => n !== name)
        : [...inner.value, name]
    }
    inner.value = next
    const out = props.accordion ? (next[0] ?? '') : next
    emit('update:modelValue', out)
    emit('change', out)
  },
})
</script>

<template>
  <div class="nd-collapse" :class="{ 'is-bordered': bordered }">
    <slot />
  </div>
</template>

<style scoped>
.nd-collapse {
  width: 100%;
  font-family: var(--nd-font);
  background: rgba(10, 16, 32, 0.55);
}

.nd-collapse.is-bordered {
  border: 1px solid var(--nd-line);
}

.nd-collapse.is-bordered :deep(.nd-collapse-item + .nd-collapse-item) {
  border-top: 1px dashed var(--nd-line-soft);
}
</style>
