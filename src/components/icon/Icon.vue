<script setup>
import { computed } from 'vue'
import { icons } from './icons.js'

defineOptions({ name: 'NdIcon' })

const props = defineProps({
  /** 图标名称，见内置图标集 */
  name: { type: String, default: '' },
  /** 尺寸，数字按 px 处理，字符串原样作为 CSS 宽高 */
  size: { type: [Number, String], default: '1em' },
  /** 描边颜色，默认继承当前文字颜色 */
  color: { type: String, default: 'currentColor' },
  /** 是否持续旋转 */
  spin: Boolean,
})

const paths = computed(() => icons[props.name] || [])

const pixelSize = computed(() => {
  if (typeof props.size === 'number') return `${props.size}px`
  const s = String(props.size).trim()
  return /^\d+(\.\d+)?$/.test(s) ? `${s}px` : s
})
</script>

<template>
  <svg
    class="nd-icon"
    :class="{ 'is-spin': spin }"
    :width="pixelSize"
    :height="pixelSize"
    viewBox="0 0 24 24"
    fill="none"
    :stroke="color"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(d, i) in paths" :key="i" :d="d" />
  </svg>
</template>

<style scoped>
.nd-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: -0.125em;
  line-height: 1;
}

.nd-icon.is-spin {
  animation: nd-icon-spin 1s linear infinite;
}

@keyframes nd-icon-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
