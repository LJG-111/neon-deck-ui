<script setup>
import { computed } from 'vue'

defineOptions({ name: 'NdCard' })

const props = defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  bordered: { type: Boolean, default: true },
  hoverable: Boolean,
  padding: { type: [String, Number], default: undefined },
  loading: Boolean,
})

const padStyle = computed(() => {
  if (props.padding === undefined) return null
  return {
    '--nd-card-pad': typeof props.padding === 'number' ? `${props.padding}px` : props.padding,
  }
})
</script>

<template>
  <section
    class="nd-card"
    :class="{
      'is-bordered': bordered,
      'is-hoverable': hoverable,
      'is-loading': loading,
    }"
    :style="padStyle"
  >
    <header
      v-if="title || subtitle || $slots.header || $slots.extra"
      class="nd-card__header"
    >
      <div class="nd-card__titles">
        <slot name="header">
          <h3 v-if="title" class="nd-card__title">{{ title }}</h3>
          <p v-if="subtitle" class="nd-card__subtitle">{{ subtitle }}</p>
        </slot>
      </div>
      <div v-if="$slots.extra" class="nd-card__extra"><slot name="extra" /></div>
    </header>
    <div class="nd-card__body">
      <div v-if="loading" class="nd-card__loading">
        <span class="nd-card__spinner" />
        <span>LOADING...</span>
      </div>
      <slot v-else />
    </div>
    <footer v-if="$slots.footer" class="nd-card__footer"><slot name="footer" /></footer>
  </section>
</template>

<style scoped>
.nd-card {
  position: relative;
  background: linear-gradient(180deg, rgba(13, 21, 43, 0.92), rgba(5, 7, 13, 0.94));
  color: var(--nd-text);
  font-family: var(--nd-font);
  clip-path: polygon(
    0 0,
    calc(100% - 14px) 0,
    100% 14px,
    100% 100%,
    14px 100%,
    0 calc(100% - 14px)
  );
  transition: var(--nd-transition);
}

.nd-card.is-bordered {
  border: 1px solid var(--nd-line);
}

.nd-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 36px;
  height: 2px;
  background: var(--nd-cyan);
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.7);
  pointer-events: none;
}

.nd-card.is-hoverable:hover {
  border-color: rgba(0, 240, 255, 0.55);
  transform: translateY(-2px);
  filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.5))
    drop-shadow(0 0 14px rgba(0, 240, 255, 0.18));
}

.nd-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 12px;
  border-bottom: 1px dashed var(--nd-line-soft);
}

.nd-card__titles {
  min-width: 0;
}

.nd-card__title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--nd-text);
  line-height: 1.4;
}

.nd-card__title::before {
  content: '// ';
  color: var(--nd-cyan);
  font-weight: 400;
  opacity: 0.85;
}

.nd-card__subtitle {
  margin: 4px 0 0;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--nd-text-3);
  line-height: 1.4;
}

.nd-card__extra {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.nd-card__body {
  padding: var(--nd-card-pad, 18px);
  font-size: 13px;
  line-height: 1.7;
  color: var(--nd-text-2);
}

.nd-card__footer {
  padding: 12px 18px;
  border-top: 1px dashed var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.02);
}

.nd-card__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px 0;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: var(--nd-text-3);
}

.nd-card__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(0, 240, 255, 0.25);
  border-top-color: var(--nd-cyan);
  border-radius: 50%;
  animation: nd-card-spin 0.7s linear infinite;
}

@keyframes nd-card-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
