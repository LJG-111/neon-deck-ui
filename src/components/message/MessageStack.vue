<script setup>
import { ref } from 'vue'
import NdIcon from '../icon/Icon.vue'

const iconMap = { info: 'info', success: 'check', warning: 'warning', error: 'error' }
const list = ref([])
let seed = 0

function add(options) {
  const opts = typeof options === 'string' ? { message: options } : { ...options }
  const id = ++seed
  const duration = opts.duration ?? 3000
  list.value.push({
    id,
    type: opts.type || 'info',
    message: opts.message || '',
    duration,
  })
  if (duration > 0) {
    setTimeout(() => remove(id), duration)
  }
  return id
}

function remove(id) {
  const i = list.value.findIndex((m) => m.id === id)
  if (i > -1) list.value.splice(i, 1)
}

function closeAll() {
  list.value = []
}

defineExpose({ add, remove, closeAll })
</script>

<template>
  <div class="nd-message-stack">
    <TransitionGroup name="nd-message">
      <div
        v-for="m in list"
        :key="m.id"
        class="nd-message"
        :class="`nd-message--${m.type}`"
        role="status"
        @click="remove(m.id)"
      >
        <span class="nd-message__icon">
          <nd-icon :name="iconMap[m.type] || iconMap.info" :size="13" />
        </span>
        <span class="nd-message__text">{{ m.message }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.nd-message-stack {
  position: fixed;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--nd-z-message);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  pointer-events: none;
  width: max-content;
  max-width: calc(100vw - 32px);
}

.nd-message {
  --nd-msg-rgb: var(--nd-cyan-rgb);
  --nd-msg-color: var(--nd-cyan);
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-width: 200px;
  max-width: 460px;
  padding: 10px 16px;
  background: rgba(10, 16, 32, 0.96);
  border: 1px solid rgba(var(--nd-msg-rgb), 0.5);
  border-left: 3px solid var(--nd-msg-color);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  letter-spacing: 0.04em;
  line-height: 1.5;
  cursor: pointer;
  pointer-events: auto;
  filter: drop-shadow(0 8px 20px rgba(0, 0, 0, 0.5))
    drop-shadow(0 0 10px rgba(var(--nd-msg-rgb), 0.2));
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-message--success {
  --nd-msg-rgb: var(--nd-lime-rgb);
  --nd-msg-color: var(--nd-lime);
}
.nd-message--warning {
  --nd-msg-rgb: var(--nd-amber-rgb);
  --nd-msg-color: var(--nd-amber);
}
.nd-message--error {
  --nd-msg-rgb: var(--nd-red-rgb);
  --nd-msg-color: var(--nd-red);
}

.nd-message__icon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  color: var(--nd-msg-color);
  font-size: 11px;
  font-weight: 700;
  text-shadow: 0 0 8px rgba(var(--nd-msg-rgb), 0.65);
}

.nd-message__text {
  word-break: break-word;
}

.nd-message-enter-active,
.nd-message-leave-active {
  transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.nd-message-enter-from {
  opacity: 0;
  transform: translateY(-12px) scale(0.96);
}
.nd-message-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
.nd-message-move {
  transition: transform 0.22s ease;
}
</style>
