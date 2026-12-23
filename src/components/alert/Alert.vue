<script setup>
import { ref } from 'vue'

defineOptions({ name: 'NdAlert' })

defineProps({
  /** info | success | warning | error */
  type: { type: String, default: 'info' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  closable: Boolean,
  showIcon: { type: Boolean, default: true },
})

const emit = defineEmits(['close'])
const visible = ref(true)
const marks = { info: '[i]', success: '[✓]', warning: '[!]', error: '[×]' }

function close() {
  visible.value = false
  emit('close')
}
</script>

<template>
  <Transition name="nd-alert">
    <div
      v-if="visible"
      class="nd-alert"
      :class="`nd-alert--${type}`"
      role="alert"
    >
      <span v-if="showIcon" class="nd-alert__mark">{{ marks[type] || marks.info }}</span>
      <div class="nd-alert__content">
        <div v-if="title || $slots.title" class="nd-alert__title">
          <slot name="title">{{ title }}</slot>
        </div>
        <div v-if="description || $slots.default" class="nd-alert__desc">
          <slot>{{ description }}</slot>
        </div>
      </div>
      <button
        v-if="closable"
        type="button"
        class="nd-alert__close"
        aria-label="close"
        @click="close"
      >
        <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true">
          <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" fill="none" />
        </svg>
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.nd-alert {
  --nd-alert-rgb: var(--nd-cyan-rgb);
  --nd-alert-color: var(--nd-cyan);
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 14px;
  background: rgba(var(--nd-alert-rgb), 0.08);
  border: 1px solid rgba(var(--nd-alert-rgb), 0.35);
  border-left: 3px solid var(--nd-alert-color);
  color: var(--nd-text);
  font-family: var(--nd-font);
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-alert--success {
  --nd-alert-rgb: var(--nd-lime-rgb);
  --nd-alert-color: var(--nd-lime);
}
.nd-alert--warning {
  --nd-alert-rgb: var(--nd-amber-rgb);
  --nd-alert-color: var(--nd-amber);
}
.nd-alert--error {
  --nd-alert-rgb: var(--nd-red-rgb);
  --nd-alert-color: var(--nd-red);
}

.nd-alert__mark {
  flex-shrink: 0;
  color: var(--nd-alert-color);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.5;
  text-shadow: 0 0 8px rgba(var(--nd-alert-rgb), 0.6);
}

.nd-alert__content {
  flex: 1;
  min-width: 0;
}

.nd-alert__title {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.5;
  color: var(--nd-text);
}

.nd-alert__desc {
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--nd-text-2);
}

.nd-alert__close {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--nd-text-3);
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-alert__close:hover {
  color: var(--nd-red);
  background: rgba(var(--nd-red-rgb), 0.12);
}

.nd-alert-enter-active,
.nd-alert-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.nd-alert-enter-from,
.nd-alert-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
