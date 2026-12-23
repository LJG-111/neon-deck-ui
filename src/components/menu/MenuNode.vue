<script setup>
import { inject } from 'vue'

defineOptions({ name: 'NdMenuNode' })

defineProps({
  items: { type: Array, default: () => [] },
  depth: { type: Number, default: 0 },
})

const ctx = inject('ndMenu', null)

function isOpen(key) {
  return ctx ? ctx.isOpen(key) : false
}

function hasActiveChild(item) {
  if (!item.children || !ctx) return false
  return item.children.some(
    (c) => c.key === ctx.activeKey.value || hasActiveChild(c),
  )
}
</script>

<template>
  <ul
    class="nd-menu-node"
    :class="[
      depth === 0 ? `is-${ctx?.mode.value || 'vertical'}` : 'is-vertical',
      { 'is-root': depth === 0 },
    ]"
  >
    <li v-for="item in items" :key="item.key" class="nd-menu-node__li">
      <button
        v-if="!item.children || !item.children.length"
        type="button"
        class="nd-menu-item"
        :class="{
          'is-active': ctx?.activeKey.value === item.key,
          'is-disabled': item.disabled,
        }"
        :disabled="item.disabled"
        @click="ctx?.select(item)"
      >
        <span v-if="item.icon" class="nd-menu-item__icon">{{ item.icon }}</span>
        <span class="nd-menu-item__label">{{ item.label }}</span>
        <span v-if="item.badge" class="nd-menu-item__badge">{{ item.badge }}</span>
      </button>

      <template v-else>
        <button
          type="button"
          class="nd-menu-item nd-menu-sub__title"
          :class="{
            'is-open': isOpen(item.key),
            'is-active': hasActiveChild(item),
            'is-disabled': item.disabled,
          }"
          :disabled="item.disabled"
          @click="ctx?.toggleOpen(item.key)"
        >
          <span v-if="item.icon" class="nd-menu-item__icon">{{ item.icon }}</span>
          <span class="nd-menu-item__label">{{ item.label }}</span>
          <svg
            class="nd-menu-sub__arrow"
            :class="{ 'is-open': isOpen(item.key) }"
            viewBox="0 0 12 8"
            width="9"
            height="6"
            aria-hidden="true"
          >
            <path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.8" fill="none" />
          </svg>
        </button>
        <div class="nd-menu-sub__wrap" :class="{ 'is-open': isOpen(item.key) }">
          <div class="nd-menu-sub__inner">
            <MenuNode :items="item.children" :depth="depth + 1" />
          </div>
        </div>
      </template>
    </li>
  </ul>
</template>

<style scoped>
.nd-menu-node {
  margin: 0;
  padding: 0;
  list-style: none;
}

.nd-menu-node.is-vertical,
.nd-menu-node.is-root.is-vertical {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nd-menu-node.is-root.is-horizontal {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
}

.nd-menu-node.is-root.is-horizontal > .nd-menu-node__li {
  position: relative;
}

.nd-menu-node.is-root.is-horizontal > .nd-menu-node__li > .nd-menu-item {
  width: auto;
}

.nd-menu-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 9px 12px;
  border: none;
  background: transparent;
  color: var(--nd-text-2);
  font-family: var(--nd-font);
  font-size: 12.5px;
  letter-spacing: 0.05em;
  text-align: left;
  cursor: pointer;
  transition: color var(--nd-transition), background var(--nd-transition);
}

.nd-menu-item:hover:not(.is-disabled) {
  color: var(--nd-text);
  background: rgba(0, 240, 255, 0.07);
}

.nd-menu-item.is-active {
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.1);
}

.nd-menu-node.is-vertical > .nd-menu-node__li > .nd-menu-item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  width: 2px;
  background: var(--nd-cyan);
  box-shadow: 0 0 8px var(--nd-cyan);
}

.nd-menu-node.is-root.is-horizontal > .nd-menu-node__li > .nd-menu-item.is-active::before {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 0;
  height: 2px;
  width: auto;
  top: auto;
  background: var(--nd-cyan);
  box-shadow: 0 0 8px var(--nd-cyan);
}

.nd-menu-item.is-disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.nd-menu-item__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  flex-shrink: 0;
  font-size: 12px;
  color: var(--nd-cyan);
  opacity: 0.85;
}

.nd-menu-item__label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nd-menu-item__badge {
  flex-shrink: 0;
  padding: 1px 5px;
  background: rgba(var(--nd-magenta-rgb), 0.16);
  border: 1px solid rgba(var(--nd-magenta-rgb), 0.4);
  color: var(--nd-magenta);
  font-size: 9px;
  line-height: 1.4;
  letter-spacing: 0.06em;
}

.nd-menu-sub__arrow {
  flex-shrink: 0;
  color: var(--nd-text-3);
  transition: transform var(--nd-transition), color var(--nd-transition);
}
.nd-menu-sub__arrow.is-open {
  transform: rotate(180deg);
  color: var(--nd-cyan);
}

/* 垂直展开 */
.nd-menu-sub__wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--nd-transition-slow);
}

.nd-menu-sub__wrap.is-open {
  grid-template-rows: 1fr;
}

.nd-menu-sub__inner {
  overflow: hidden;
}

.nd-menu-sub__inner > .nd-menu-node {
  margin-left: 15px;
  padding-left: 8px;
  border-left: 1px dashed var(--nd-line-soft);
  margin-top: 2px;
  margin-bottom: 2px;
}

/* 水平模式下的子菜单浮层 */
.nd-menu-node.is-root.is-horizontal > .nd-menu-node__li > .nd-menu-sub__wrap {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 50;
  min-width: 200px;
  display: block;
  padding-top: 4px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px);
  transition: opacity var(--nd-transition), transform var(--nd-transition),
    visibility var(--nd-transition);
}

.nd-menu-node.is-root.is-horizontal
  > .nd-menu-node__li
  > .nd-menu-sub__wrap.is-open {
  opacity: 1;
  visibility: visible;
  transform: none;
}

.nd-menu-node.is-root.is-horizontal
  > .nd-menu-node__li
  > .nd-menu-sub__wrap
  > .nd-menu-sub__inner {
  padding: 5px;
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.42);
  filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.6))
    drop-shadow(0 0 12px rgba(0, 240, 255, 0.16));
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-menu-node.is-root.is-horizontal
  > .nd-menu-node__li
  > .nd-menu-sub__wrap
  > .nd-menu-sub__inner
  > .nd-menu-node {
  margin: 0;
  padding: 0;
  border-left: none;
}
</style>
