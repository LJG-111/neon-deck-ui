<script setup>
defineOptions({ name: 'NdLoading' })

defineProps({
  text: { type: String, default: 'LOADING...' },
  size: { type: Number, default: 28 },
  fullscreen: Boolean,
  visible: { type: Boolean, default: true },
})
</script>

<template>
  <Teleport to="body" :disabled="!fullscreen">
    <div
      v-show="visible"
      class="nd-loading"
      :class="{ 'is-fullscreen': fullscreen }"
      role="status"
    >
      <span
        class="nd-loading__spinner"
        :style="{ width: size + 'px', height: size + 'px' }"
      />
      <span v-if="text" class="nd-loading__text">{{ text }}</span>
    </div>
  </Teleport>
</template>

<style scoped>
.nd-loading {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px;
  font-family: var(--nd-font);
}

.nd-loading.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 3000;
  background: rgba(2, 4, 9, 0.72);
  backdrop-filter: blur(2px);
}

.nd-loading__spinner {
  display: block;
  border: 2px solid rgba(0, 240, 255, 0.16);
  border-top-color: var(--nd-cyan);
  border-right-color: var(--nd-magenta);
  border-radius: 50%;
  animation: nd-loading-spin 0.8s linear infinite;
  box-shadow: 0 0 14px rgba(0, 240, 255, 0.25);
}

.nd-loading__text {
  font-size: 11px;
  letter-spacing: 0.22em;
  color: var(--nd-cyan);
  text-transform: uppercase;
  animation: nd-loading-pulse 1.4s ease-in-out infinite;
}

@keyframes nd-loading-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes nd-loading-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}
</style>
