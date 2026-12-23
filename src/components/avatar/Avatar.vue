<script setup>
import { computed, ref, watch } from 'vue'

defineOptions({ name: 'NdAvatar' })

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  size: { type: [Number, String], default: 40 },
  /** circle | square */
  shape: { type: String, default: 'circle' },
  text: { type: String, default: '' },
})

const failed = ref(false)
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)

const showImg = computed(() => !!props.src && !failed.value)

const sizeCss = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : props.size,
)

const fontSize = computed(() => {
  const n = parseInt(sizeCss.value, 10)
  return Number.isNaN(n) ? '12px' : `${Math.max(10, Math.round(n * 0.36))}px`
})

const initials = computed(() => {
  const t = (props.text || props.alt || '').trim()
  if (!t) return '?'
  if (/[\u4e00-\u9fa5]/.test(t)) return t.slice(0, 2)
  const parts = t.split(/\s+/).filter(Boolean)
  if (parts.length > 1) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return t.slice(0, 2).toUpperCase()
})
</script>

<template>
  <span
    class="nd-avatar"
    :class="`nd-avatar--${shape}`"
    :style="{ width: sizeCss, height: sizeCss, fontSize }"
  >
    <img
      v-if="showImg"
      class="nd-avatar__img"
      :src="src"
      :alt="alt"
      @error="failed = true"
    />
    <slot v-else>{{ initials }}</slot>
  </span>
</template>

<style scoped>
.nd-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  background: linear-gradient(
    135deg,
    rgba(0, 240, 255, 0.22),
    rgba(255, 43, 214, 0.22)
  );
  border: 1px solid rgba(0, 240, 255, 0.45);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-weight: 700;
  letter-spacing: 0.02em;
  user-select: none;
  box-shadow: inset 0 0 14px rgba(0, 240, 255, 0.12);
}

.nd-avatar--circle {
  border-radius: 50%;
}

.nd-avatar--square {
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}

.nd-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
</style>
