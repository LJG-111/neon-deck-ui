<script setup>
defineOptions({ name: 'NdTag' })

defineProps({
  /** cyan | magenta | lime | amber | red | violet | default */
  type: { type: String, default: 'cyan' },
  /** light | solid | outline */
  effect: { type: String, default: 'light' },
  /** sm | md */
  size: { type: String, default: 'md' },
  closable: Boolean,
})

const emit = defineEmits(['close'])
</script>

<template>
  <span
    class="nd-tag"
    :class="[`nd-tag--${type}`, `nd-tag--${effect}`, `nd-tag--${size}`]"
  >
    <span class="nd-tag__dot" />
    <span class="nd-tag__text"><slot /></span>
    <button
      v-if="closable"
      type="button"
      class="nd-tag__close"
      aria-label="close"
      @click.stop="emit('close', $event)"
    >
      <svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true">
        <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" fill="none" />
      </svg>
    </button>
  </span>
</template>

<style scoped>
.nd-tag {
  --nd-tag-rgb: var(--nd-cyan-rgb);
  --nd-tag-color: var(--nd-cyan);
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  padding: 0 8px;
  font-family: var(--nd-font);
  font-size: 11px;
  letter-spacing: 0.06em;
  line-height: 1;
  white-space: nowrap;
  clip-path: polygon(
    0 0,
    calc(100% - 4px) 0,
    100% 4px,
    100% 100%,
    4px 100%,
    0 calc(100% - 4px)
  );
}

.nd-tag--magenta {
  --nd-tag-rgb: var(--nd-magenta-rgb);
  --nd-tag-color: var(--nd-magenta);
}
.nd-tag--lime {
  --nd-tag-rgb: var(--nd-lime-rgb);
  --nd-tag-color: var(--nd-lime);
}
.nd-tag--amber {
  --nd-tag-rgb: var(--nd-amber-rgb);
  --nd-tag-color: var(--nd-amber);
}
.nd-tag--red {
  --nd-tag-rgb: var(--nd-red-rgb);
  --nd-tag-color: var(--nd-red);
}
.nd-tag--violet {
  --nd-tag-rgb: var(--nd-violet-rgb);
  --nd-tag-color: var(--nd-violet);
}
.nd-tag--default {
  --nd-tag-rgb: 138, 168, 189;
  --nd-tag-color: var(--nd-text-2);
}

.nd-tag--light {
  background: rgba(var(--nd-tag-rgb), 0.1);
  border: 1px solid rgba(var(--nd-tag-rgb), 0.4);
  color: var(--nd-tag-color);
}

.nd-tag--solid {
  background: var(--nd-tag-color);
  border: 1px solid var(--nd-tag-color);
  color: #021016;
  font-weight: 700;
}

.nd-tag--outline {
  background: transparent;
  border: 1px dashed rgba(var(--nd-tag-rgb), 0.65);
  color: var(--nd-tag-color);
}

.nd-tag--sm {
  height: 18px;
  padding: 0 6px;
  font-size: 10px;
  gap: 4px;
}

.nd-tag__dot {
  width: 4px;
  height: 4px;
  flex-shrink: 0;
  background: currentColor;
  box-shadow: 0 0 6px currentColor;
}

.nd-tag__text {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.nd-tag__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  margin-right: -4px;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  opacity: 0.65;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-tag__close:hover {
  opacity: 1;
  background: rgba(var(--nd-tag-rgb), 0.25);
}
</style>
