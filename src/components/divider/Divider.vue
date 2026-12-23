<script setup>
defineOptions({ name: 'NdDivider' })

defineProps({
  /** horizontal | vertical */
  direction: { type: String, default: 'horizontal' },
  /** left | center | right */
  contentPosition: { type: String, default: 'center' },
  /** solid | dashed | dotted */
  borderStyle: { type: String, default: 'dashed' },
  content: { type: String, default: '' },
})
</script>

<template>
  <div v-if="direction === 'vertical'" class="nd-divider nd-divider--vertical" />
  <div
    v-else
    class="nd-divider nd-divider--horizontal"
    :class="[`is-${contentPosition}`, { 'has-content': content || $slots.default }]"
    :style="{ '--nd-divider-line': borderStyle }"
  >
    <span v-if="content || $slots.default" class="nd-divider__text">
      <slot>{{ content }}</slot>
    </span>
  </div>
</template>

<style scoped>
.nd-divider--horizontal {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  margin: 18px 0;
  font-family: var(--nd-font);
  font-size: 10px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--nd-text-3);
}

.nd-divider--horizontal::before {
  content: '';
  flex: 1;
  border-top: 1px var(--nd-divider-line, dashed) var(--nd-line);
}

.nd-divider--horizontal.has-content::after {
  content: '';
  flex: 1;
  border-top: 1px var(--nd-divider-line, dashed) var(--nd-line);
}

.nd-divider--horizontal.is-left::before {
  flex: 0 0 20px;
}
.nd-divider--horizontal.is-right::after {
  flex: 0 0 20px;
}

.nd-divider__text {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

.nd-divider--vertical {
  display: inline-block;
  width: 1px;
  height: 1em;
  margin: 0 12px;
  vertical-align: middle;
  background: var(--nd-line);
}
</style>
