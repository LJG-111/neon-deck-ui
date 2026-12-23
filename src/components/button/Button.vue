<script setup>
defineOptions({ name: 'NdButton' })

const props = defineProps({
  /** default | primary | secondary | success | warning | danger | ghost | text */
  type: { type: String, default: 'default' },
  /** sm | md | lg */
  size: { type: String, default: 'md' },
  loading: Boolean,
  disabled: Boolean,
  block: Boolean,
  plain: Boolean,
  /** cut | round | square */
  shape: { type: String, default: 'cut' },
  nativeType: { type: String, default: 'button' },
})

const emit = defineEmits(['click'])

function handleClick(e) {
  if (props.disabled || props.loading) return
  emit('click', e)
}
</script>

<template>
  <button
    class="nd-button"
    :class="[
      `nd-button--${type}`,
      `nd-button--${size}`,
      `nd-button--${shape}`,
      { 'is-disabled': disabled || loading, 'is-block': block, 'is-plain': plain },
    ]"
    :type="nativeType"
    :disabled="disabled || loading"
    @click="handleClick"
  >
    <span v-if="loading" class="nd-button__spinner" aria-hidden="true" />
    <span v-else-if="$slots.icon" class="nd-button__icon"><slot name="icon" /></span>
    <span class="nd-button__label"><slot /></span>
  </button>
</template>

<style scoped>
.nd-button {
  --nd-btn-color: var(--nd-cyan);
  --nd-btn-rgb: var(--nd-cyan-rgb);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: var(--nd-control-h);
  padding: 0 18px;
  border: 1px solid rgba(var(--nd-btn-rgb), 0.55);
  background: linear-gradient(
    180deg,
    rgba(var(--nd-btn-rgb), 0.16),
    rgba(var(--nd-btn-rgb), 0.04)
  );
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  outline: none;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-button:hover:not(.is-disabled) {
  border-color: var(--nd-btn-color);
  color: #ffffff;
  background: linear-gradient(
    180deg,
    rgba(var(--nd-btn-rgb), 0.32),
    rgba(var(--nd-btn-rgb), 0.1)
  );
  filter: drop-shadow(0 0 10px rgba(var(--nd-btn-rgb), 0.45));
}

.nd-button:active:not(.is-disabled) {
  transform: translateY(1px);
}

.nd-button:focus-visible {
  filter: drop-shadow(0 0 8px rgba(var(--nd-btn-rgb), 0.7));
}

/* ---- 类型 ---- */
.nd-button--primary {
  border-color: var(--nd-cyan);
  background: linear-gradient(180deg, #62f9ff 0%, #00e4f5 46%, #00b6c8 100%);
  color: var(--nd-text-inverse);
  font-weight: 700;
}
.nd-button--primary:hover:not(.is-disabled) {
  color: var(--nd-text-inverse);
  background: linear-gradient(180deg, #8ffbff 0%, #19ecfb 46%, #00c8da 100%);
  filter: drop-shadow(0 0 14px rgba(var(--nd-cyan-rgb), 0.65));
}

.nd-button--secondary {
  --nd-btn-color: var(--nd-magenta);
  --nd-btn-rgb: var(--nd-magenta-rgb);
}

.nd-button--success {
  --nd-btn-color: var(--nd-lime);
  --nd-btn-rgb: var(--nd-lime-rgb);
}

.nd-button--warning {
  --nd-btn-color: var(--nd-amber);
  --nd-btn-rgb: var(--nd-amber-rgb);
}

.nd-button--danger {
  --nd-btn-color: var(--nd-red);
  --nd-btn-rgb: var(--nd-red-rgb);
}

.nd-button--ghost {
  border-color: var(--nd-line);
  background: transparent;
  color: var(--nd-text-2);
}
.nd-button--ghost:hover:not(.is-disabled) {
  border-color: var(--nd-cyan);
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.06);
}

.nd-button--text {
  border-color: transparent;
  background: transparent;
  padding-left: 6px;
  padding-right: 6px;
  color: var(--nd-cyan);
}
.nd-button--text:hover:not(.is-disabled) {
  color: #ffffff;
  background: transparent;
  filter: none;
  text-decoration: underline;
  text-underline-offset: 4px;
}

/* ---- 朴素 ---- */
.nd-button.is-plain {
  background: transparent;
  color: var(--nd-btn-color);
}
.nd-button.is-plain:hover:not(.is-disabled) {
  background: rgba(var(--nd-btn-rgb), 0.14);
  color: var(--nd-btn-color);
}
.nd-button--primary.is-plain {
  color: var(--nd-cyan);
}
.nd-button--primary.is-plain:hover:not(.is-disabled) {
  color: #ffffff;
  background: rgba(var(--nd-cyan-rgb), 0.18);
}

/* ---- 尺寸 ---- */
.nd-button--sm {
  height: var(--nd-control-h-sm);
  padding: 0 12px;
  font-size: 11px;
}
.nd-button--lg {
  height: var(--nd-control-h-lg);
  padding: 0 24px;
  font-size: 13px;
}

/* ---- 形状 ---- */
.nd-button--round {
  clip-path: none;
  border-radius: 999px;
}
.nd-button--square {
  clip-path: none;
  border-radius: var(--nd-radius);
}

/* ---- 状态 ---- */
.nd-button.is-block {
  display: flex;
  width: 100%;
}
.nd-button.is-disabled {
  opacity: 0.42;
  cursor: not-allowed;
  filter: none;
}

.nd-button__icon {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  line-height: 1;
}
.nd-button__label {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.nd-button__spinner {
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: nd-btn-spin 0.7s linear infinite;
}

@keyframes nd-btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
