<script setup>
import { computed, inject } from 'vue'

defineOptions({ name: 'NdCollapseItem' })

const props = defineProps({
  name: { type: [String, Number], required: true },
  title: { type: String, default: '' },
  disabled: Boolean,
})

const collapse = inject('ndCollapse', null)
const expanded = computed(() =>
  collapse ? collapse.activeNames.value.includes(props.name) : false,
)

function toggle() {
  if (props.disabled || !collapse) return
  collapse.toggle(props.name)
}
</script>

<template>
  <div
    class="nd-collapse-item"
    :class="{ 'is-open': expanded, 'is-disabled': disabled }"
  >
    <button
      type="button"
      class="nd-collapse-item__header"
      :aria-expanded="expanded"
      :disabled="disabled"
      @click="toggle"
    >
      <span class="nd-collapse-item__arrow">
        <svg viewBox="0 0 12 8" width="10" height="7" aria-hidden="true">
          <path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.8" fill="none" />
        </svg>
      </span>
      <span class="nd-collapse-item__title">
        <slot name="title">{{ title }}</slot>
      </span>
    </button>
    <div class="nd-collapse-item__wrap" :class="{ 'is-open': expanded }">
      <div class="nd-collapse-item__inner">
        <div class="nd-collapse-item__content"><slot /></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nd-collapse-item {
  color: var(--nd-text);
}

.nd-collapse-item__header {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 14px;
  border: none;
  background: transparent;
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 13px;
  letter-spacing: 0.06em;
  text-align: left;
  cursor: pointer;
  transition: background var(--nd-transition), color var(--nd-transition);
}

.nd-collapse-item__header:hover:not(:disabled) {
  background: rgba(0, 240, 255, 0.05);
  color: var(--nd-cyan);
}

.nd-collapse-item__header:focus-visible {
  outline: 1px solid var(--nd-cyan);
  outline-offset: -1px;
}

.nd-collapse-item__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--nd-text-3);
  transform: rotate(-90deg);
  transition: transform var(--nd-transition), color var(--nd-transition);
}

.nd-collapse-item.is-open .nd-collapse-item__arrow {
  transform: rotate(0deg);
  color: var(--nd-cyan);
}

.nd-collapse-item__title {
  flex: 1;
  min-width: 0;
}

.nd-collapse-item__wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--nd-transition-slow);
}

.nd-collapse-item__wrap.is-open {
  grid-template-rows: 1fr;
}

.nd-collapse-item__inner {
  overflow: hidden;
}

.nd-collapse-item__content {
  padding: 2px 14px 16px 36px;
  color: var(--nd-text-2);
  font-size: 12.5px;
  line-height: 1.75;
}

.nd-collapse-item.is-disabled .nd-collapse-item__header {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
