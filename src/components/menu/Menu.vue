<script setup>
import { computed, provide, ref } from 'vue'
import MenuNode from './MenuNode.vue'

defineOptions({ name: 'NdMenu' })

const props = defineProps({
  items: { type: Array, default: () => [] },
  modelValue: { type: [String, Number], default: '' },
  /** vertical | horizontal */
  mode: { type: String, default: 'vertical' },
  defaultOpenKeys: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:modelValue', 'select', 'open-change'])
const openKeys = ref([...props.defaultOpenKeys])

provide('ndMenu', {
  activeKey: computed(() => props.modelValue),
  mode: computed(() => props.mode),
  isOpen: (key) => openKeys.value.includes(key),
  toggleOpen(key) {
    const next = openKeys.value.includes(key)
      ? openKeys.value.filter((k) => k !== key)
      : [...openKeys.value, key]
    openKeys.value = next
    emit('open-change', next)
  },
  select(item) {
    if (item.disabled) return
    emit('update:modelValue', item.key)
    emit('select', item.key, item)
  },
})
</script>

<template>
  <nav class="nd-menu" :class="`nd-menu--${mode}`">
    <MenuNode :items="items" :depth="0" />
  </nav>
</template>

<style scoped>
.nd-menu {
  width: 100%;
  font-family: var(--nd-font);
}
</style>
