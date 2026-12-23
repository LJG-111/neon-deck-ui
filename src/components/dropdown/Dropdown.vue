<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import {
  computePosition,
  nextZIndex,
  useClickOutside,
  useEscape,
} from '../../utils'

defineOptions({ name: 'NdDropdown', inheritAttrs: false })

const props = defineProps({
  options: { type: Array, default: () => [] },
  /** click | hover */
  trigger: { type: String, default: 'click' },
  placement: { type: String, default: 'bottom-start' },
  disabled: Boolean,
  hideOnClick: { type: Boolean, default: true },
})

const emit = defineEmits(['select', 'visible-change'])

const visible = ref(false)
const triggerRef = ref(null)
const menuRef = ref(null)
const menuStyle = ref({ left: '-9999px', top: '-9999px', zIndex: 2100 })
let timer = null

async function show() {
  if (props.disabled || visible.value) return
  menuStyle.value.zIndex = nextZIndex()
  visible.value = true
  emit('visible-change', true)
  await nextTick()
  if (triggerRef.value && menuRef.value) {
    const { left, top } = computePosition(
      triggerRef.value,
      menuRef.value,
      props.placement,
      4,
    )
    menuStyle.value = {
      left: `${left}px`,
      top: `${top}px`,
      zIndex: menuStyle.value.zIndex,
    }
  }
}

function hide() {
  clearTimeout(timer)
  if (!visible.value) return
  visible.value = false
  emit('visible-change', false)
}

function toggle() {
  if (visible.value) hide()
  else show()
}

function onTriggerClick() {
  if (props.trigger === 'click') toggle()
}

function onEnter() {
  if (props.trigger !== 'hover') return
  clearTimeout(timer)
  timer = setTimeout(show, 60)
}

function onLeave() {
  if (props.trigger !== 'hover') return
  clearTimeout(timer)
  timer = setTimeout(hide, 140)
}

function pick(opt) {
  if (opt.disabled) return
  emit('select', opt.key !== undefined ? opt.key : opt.value, opt)
  if (props.hideOnClick) hide()
}

useClickOutside([triggerRef, menuRef], hide, visible)
useEscape(hide, visible)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span
    ref="triggerRef"
    class="nd-dropdown__trigger"
    v-bind="$attrs"
    @click="onTriggerClick"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
  >
    <slot />
  </span>
  <Teleport to="body">
    <Transition name="nd-pop">
      <div
        v-if="visible"
        ref="menuRef"
        class="nd-dropdown__menu"
        :style="menuStyle"
        role="menu"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
        @click.stop
      >
        <slot name="menu" :close="hide">
          <template
            v-for="(opt, i) in options"
            :key="opt.key !== undefined ? opt.key : (opt.value !== undefined ? opt.value : i)"
          >
            <div v-if="opt.divided" class="nd-dropdown__divider" />
            <button
              type="button"
              class="nd-dropdown__item"
              :class="{ 'is-disabled': opt.disabled, 'is-danger': opt.danger }"
              :disabled="opt.disabled"
              role="menuitem"
              @click="pick(opt)"
            >
              <span v-if="opt.icon" class="nd-dropdown__icon">{{ opt.icon }}</span>
              <span class="nd-dropdown__label">{{ opt.label }}</span>
              <span v-if="opt.extra" class="nd-dropdown__extra">{{ opt.extra }}</span>
            </button>
          </template>
        </slot>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-dropdown__trigger {
  display: inline-flex;
  align-items: center;
}

.nd-dropdown__menu {
  position: fixed;
  z-index: var(--nd-z-popup);
  min-width: 170px;
  padding: 5px;
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.42);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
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

.nd-dropdown__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  background: transparent;
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  letter-spacing: 0.04em;
  text-align: left;
  cursor: pointer;
  transition: var(--nd-transition);
}

.nd-dropdown__item:hover:not(.is-disabled) {
  background: rgba(0, 240, 255, 0.12);
  color: #ffffff;
}

.nd-dropdown__item.is-danger {
  color: var(--nd-red);
}
.nd-dropdown__item.is-danger:hover:not(.is-disabled) {
  background: rgba(var(--nd-red-rgb), 0.16);
  color: #ffffff;
}

.nd-dropdown__item.is-disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.nd-dropdown__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  flex-shrink: 0;
  color: var(--nd-cyan);
}

.nd-dropdown__label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
}

.nd-dropdown__extra {
  color: var(--nd-text-3);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.nd-dropdown__divider {
  height: 1px;
  margin: 4px 6px;
  background: var(--nd-line-soft);
}
</style>
