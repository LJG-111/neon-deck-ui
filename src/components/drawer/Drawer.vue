<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { nextZIndex, useBodyLock, useEscape } from '../../utils'
import NdButton from '../button/Button.vue'

defineOptions({ name: 'NdDrawer' })

const props = defineProps({
  modelValue: Boolean,
  title: { type: String, default: '' },
  /** right | left | top | bottom */
  placement: { type: String, default: 'right' },
  size: { type: [String, Number], default: undefined },
  closable: { type: Boolean, default: true },
  maskClosable: { type: Boolean, default: true },
  showFooter: Boolean,
  okText: { type: String, default: '确认' },
  cancelText: { type: String, default: '取消' },
})

const emit = defineEmits(['update:modelValue', 'ok', 'cancel', 'open', 'close'])

const visible = computed(() => props.modelValue)
const zIndex = ref(2000)
const panelRef = ref(null)

const isHorizontal = computed(
  () => props.placement === 'left' || props.placement === 'right',
)

const sizeCss = computed(() => {
  const raw = props.size ?? (isHorizontal.value ? 420 : 280)
  return typeof raw === 'number' ? `${raw}px` : raw
})

const panelStyle = computed(() =>
  isHorizontal.value ? { width: sizeCss.value } : { height: sizeCss.value },
)

useBodyLock(visible)
useEscape(
  () => {
    if (props.closable) close('esc')
  },
  visible,
)

watch(visible, async (v) => {
  if (v) {
    zIndex.value = nextZIndex()
    emit('open')
    await nextTick()
    panelRef.value?.focus?.()
  } else {
    emit('close')
  }
})

function close(reason = 'close') {
  emit('update:modelValue', false)
  emit('cancel', reason)
}

function handleOk() {
  emit('ok')
}

function onMask() {
  if (props.maskClosable) close('mask')
}
</script>

<template>
  <Teleport to="body">
    <Transition :name="`nd-drawer-${placement}`">
      <div
        v-if="visible"
        class="nd-drawer__mask"
        :class="`is-${placement}`"
        :style="{ zIndex }"
        @mousedown.self="onMask"
      >
        <div
          ref="panelRef"
          class="nd-drawer"
          :class="`is-${placement}`"
          :style="panelStyle"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
        >
          <div class="nd-drawer__bar">
            <span class="nd-drawer__dots" aria-hidden="true">
              <i /><i /><i />
            </span>
            <span class="nd-drawer__path">
              SYS://DRAWER/{{ placement }}
            </span>
            <button
              v-if="closable"
              type="button"
              class="nd-drawer__close"
              aria-label="close"
              @click="close('x')"
            >
              <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" fill="none" />
              </svg>
            </button>
          </div>
          <div v-if="title || $slots.header" class="nd-drawer__header">
            <slot name="header">
              <h3 class="nd-drawer__title">{{ title }}</h3>
            </slot>
          </div>
          <div class="nd-drawer__body nd-scroll"><slot /></div>
          <div v-if="showFooter || $slots.footer" class="nd-drawer__footer">
            <slot name="footer">
              <NdButton type="ghost" size="sm" @click="close('cancel')">
                {{ cancelText }}
              </NdButton>
              <NdButton type="primary" size="sm" @click="handleOk">
                {{ okText }}
              </NdButton>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-drawer__mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  background: var(--nd-mask);
  backdrop-filter: blur(3px);
}
.nd-drawer__mask.is-right {
  justify-content: flex-end;
}
.nd-drawer__mask.is-left {
  justify-content: flex-start;
}
.nd-drawer__mask.is-top {
  align-items: flex-start;
}
.nd-drawer__mask.is-bottom {
  align-items: flex-end;
}

.nd-drawer {
  display: flex;
  flex-direction: column;
  max-width: 100vw;
  max-height: 100vh;
  background: linear-gradient(180deg, #0c1428 0%, #070b16 100%);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: var(--nd-text);
  font-family: var(--nd-font);
  outline: none;
  filter: drop-shadow(0 0 24px rgba(0, 0, 0, 0.65))
    drop-shadow(0 0 18px rgba(0, 240, 255, 0.16));
}
.nd-drawer.is-right {
  border-right: none;
  border-top: none;
  border-bottom: none;
  border-left: 1px solid rgba(0, 240, 255, 0.5);
}
.nd-drawer.is-left {
  border-left: none;
  border-top: none;
  border-bottom: none;
  border-right: 1px solid rgba(0, 240, 255, 0.5);
}
.nd-drawer.is-top {
  border-top: none;
  border-left: none;
  border-right: none;
  border-bottom: 1px solid rgba(0, 240, 255, 0.5);
}
.nd-drawer.is-bottom {
  border-bottom: none;
  border-left: none;
  border-right: none;
  border-top: 1px solid rgba(0, 240, 255, 0.5);
}

.nd-drawer__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: rgba(0, 240, 255, 0.07);
  border-bottom: 1px solid rgba(0, 240, 255, 0.25);
  flex-shrink: 0;
}

.nd-drawer__dots {
  display: inline-flex;
  gap: 5px;
  flex-shrink: 0;
}
.nd-drawer__dots i {
  width: 7px;
  height: 7px;
  background: var(--nd-red);
  box-shadow: 0 0 6px var(--nd-red);
}
.nd-drawer__dots i:nth-child(2) {
  background: var(--nd-amber);
  box-shadow: 0 0 6px var(--nd-amber);
}
.nd-drawer__dots i:nth-child(3) {
  background: var(--nd-lime);
  box-shadow: 0 0 6px var(--nd-lime);
}

.nd-drawer__path {
  flex: 1;
  min-width: 0;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--nd-text-3);
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nd-drawer__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: transparent;
  color: var(--nd-text-2);
  cursor: pointer;
  transition: var(--nd-transition);
  flex-shrink: 0;
}
.nd-drawer__close:hover {
  color: #ffffff;
  background: rgba(var(--nd-red-rgb), 0.3);
}

.nd-drawer__header {
  padding: 16px 20px 0;
  flex-shrink: 0;
}

.nd-drawer__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.nd-drawer__title::before {
  content: '// ';
  color: var(--nd-cyan);
  font-weight: 400;
}

.nd-drawer__body {
  flex: 1;
  min-height: 0;
  padding: 14px 20px 18px;
  overflow: auto;
  color: var(--nd-text-2);
  font-size: 13px;
  line-height: 1.75;
}

.nd-drawer__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px dashed var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.02);
  flex-shrink: 0;
}

/* 过渡：右 */
.nd-drawer-right-enter-active,
.nd-drawer-right-leave-active,
.nd-drawer-left-enter-active,
.nd-drawer-left-leave-active,
.nd-drawer-top-enter-active,
.nd-drawer-top-leave-active,
.nd-drawer-bottom-enter-active,
.nd-drawer-bottom-leave-active {
  transition: opacity 0.22s ease;
}
.nd-drawer-right-enter-active .nd-drawer,
.nd-drawer-right-leave-active .nd-drawer,
.nd-drawer-left-enter-active .nd-drawer,
.nd-drawer-left-leave-active .nd-drawer,
.nd-drawer-top-enter-active .nd-drawer,
.nd-drawer-top-leave-active .nd-drawer,
.nd-drawer-bottom-enter-active .nd-drawer,
.nd-drawer-bottom-leave-active .nd-drawer {
  transition: transform 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.nd-drawer-right-enter-from,
.nd-drawer-right-leave-to,
.nd-drawer-left-enter-from,
.nd-drawer-left-leave-to,
.nd-drawer-top-enter-from,
.nd-drawer-top-leave-to,
.nd-drawer-bottom-enter-from,
.nd-drawer-bottom-leave-to {
  opacity: 0;
}
.nd-drawer-right-enter-from .nd-drawer,
.nd-drawer-right-leave-to .nd-drawer {
  transform: translateX(100%);
}
.nd-drawer-left-enter-from .nd-drawer,
.nd-drawer-left-leave-to .nd-drawer {
  transform: translateX(-100%);
}
.nd-drawer-top-enter-from .nd-drawer,
.nd-drawer-top-leave-to .nd-drawer {
  transform: translateY(-100%);
}
.nd-drawer-bottom-enter-from .nd-drawer,
.nd-drawer-bottom-leave-to .nd-drawer {
  transform: translateY(100%);
}
</style>
