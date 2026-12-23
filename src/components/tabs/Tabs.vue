<script setup>
import { computed, provide, ref } from 'vue'

defineOptions({ name: 'NdTabs' })

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  /** line | card | pill */
  type: { type: String, default: 'line' },
  stretch: Boolean,
})

const emit = defineEmits(['update:modelValue', 'tab-click', 'tab-change'])
const panes = ref([])

const current = computed(() => props.modelValue)

function addPane(pane) {
  panes.value.push(pane)
}

function removePane(name) {
  panes.value = panes.value.filter((p) => p.name !== name)
}

function select(pane) {
  if (pane.disabled || pane.name === props.modelValue) return
  emit('update:modelValue', pane.name)
  emit('tab-change', pane.name)
  emit('tab-click', pane)
}

provide('ndTabs', { current, addPane, removePane })
</script>

<template>
  <div
    class="nd-tabs"
    :class="[`nd-tabs--${type}`, { 'is-stretch': stretch }]"
  >
    <div class="nd-tabs__nav nd-scroll" role="tablist">
      <button
        v-for="pane in panes"
        :key="pane.name"
        type="button"
        role="tab"
        class="nd-tabs__tab"
        :class="{
          'is-active': current === pane.name,
          'is-disabled': pane.disabled,
        }"
        :disabled="pane.disabled"
        :aria-selected="current === pane.name"
        @click="select(pane)"
      >
        <slot name="tab" :pane="pane">{{ pane.label }}</slot>
      </button>
    </div>
    <div class="nd-tabs__content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.nd-tabs {
  width: 100%;
  font-family: var(--nd-font);
}

.nd-tabs__nav {
  display: flex;
  align-items: center;
  gap: 2px;
  border-bottom: 1px solid var(--nd-line);
  overflow-x: auto;
  overflow-y: hidden;
}

.nd-tabs__tab {
  position: relative;
  padding: 10px 18px;
  border: none;
  background: transparent;
  color: var(--nd-text-2);
  font-family: var(--nd-font);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  white-space: nowrap;
  cursor: pointer;
  transition: color var(--nd-transition), background var(--nd-transition);
}

.nd-tabs__tab:hover:not(.is-disabled) {
  color: var(--nd-text);
}

.nd-tabs__tab.is-active {
  color: var(--nd-cyan);
}

.nd-tabs__tab.is-disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

/* line */
.nd-tabs--line .nd-tabs__tab::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 0;
  height: 2px;
  background: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.8);
  transform: scaleX(0);
  transition: transform var(--nd-transition);
}
.nd-tabs--line .nd-tabs__tab.is-active::after {
  transform: scaleX(1);
}

/* card */
.nd-tabs--card .nd-tabs__nav {
  gap: 4px;
  border-bottom: 1px solid var(--nd-line);
}
.nd-tabs--card .nd-tabs__tab {
  margin-bottom: -1px;
  border: 1px solid transparent;
  border-bottom: none;
  background: rgba(0, 240, 255, 0.03);
}
.nd-tabs--card .nd-tabs__tab.is-active {
  background: rgba(0, 240, 255, 0.1);
  border-color: rgba(0, 240, 255, 0.4);
  border-bottom-color: var(--nd-bg);
}

/* pill */
.nd-tabs--pill .nd-tabs__nav {
  gap: 6px;
  border-bottom: none;
  padding: 4px;
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid var(--nd-line-soft);
}
.nd-tabs--pill .nd-tabs__tab {
  padding: 7px 14px;
  border-radius: 999px;
}
.nd-tabs--pill .nd-tabs__tab.is-active {
  background: rgba(0, 240, 255, 0.16);
  box-shadow: inset 0 0 12px rgba(0, 240, 255, 0.15);
}

.nd-tabs.is-stretch .nd-tabs__tab {
  flex: 1;
  text-align: center;
}

.nd-tabs__content {
  padding-top: 16px;
}
</style>
