<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { nextZIndex, useBodyLock, useEscape } from '../../utils'
import NdButton from '../button/Button.vue'

defineOptions({ name: 'NdModal' })

const props = defineProps({
  modelValue: Boolean,
  title: { type: String, default: '' },
  width: { type: [String, Number], default: 520 },
  closable: { type: Boolean, default: true },
  maskClosable: { type: Boolean, default: true },
  showFooter: Boolean,
  okText: { type: String, default: '确认' },
  cancelText: { type: String, default: '取消' },
})

const emit = defineEmits(['update:modelValue', 'ok', 'cancel', 'open', 'close'])

const visible = computed(() => props.modelValue)
const zIndex = ref(2000)
const dialogRef = ref(null)

const widthCss = computed(() =>
  typeof props.width === 'number' ? `${props.width}px` : props.width,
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
    dialogRef.value?.focus?.()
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
    <Transition name="nd-modal">
      <div
        v-if="visible"
        class="nd-modal__mask"
        :style="{ zIndex }"
        @mousedown.self="onMask"
      >
        <div
          ref="dialogRef"
          class="nd-modal"
          :style="{ width: widthCss }"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
        >
          <div class="nd-modal__bar">
            <span class="nd-modal__dots" aria-hidden="true">
              <i /><i /><i />
            </span>
            <span class="nd-modal__path">SYS://{{ title || 'DIALOG' }}</span>
            <button
              v-if="closable"
              type="button"
              class="nd-modal__close"
              aria-label="close"
              @click="close('x')"
            >
              <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" fill="none" />
              </svg>
            </button>
          </div>
          <div v-if="title || $slots.header" class="nd-modal__header">
            <slot name="header">
              <h3 class="nd-modal__title">{{ title }}</h3>
            </slot>
          </div>
          <div class="nd-modal__body nd-scroll"><slot /></div>
          <div v-if="showFooter || $slots.footer" class="nd-modal__footer">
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
.nd-modal__mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--nd-mask);
  backdrop-filter: blur(3px);
  overflow: auto;
}

.nd-modal {
  display: flex;
  flex-direction: column;
  max-width: 100%;
  max-height: calc(100vh - 48px);
  background: linear-gradient(180deg, #0c1428 0%, #070b16 100%);
  border: 1px solid rgba(0, 240, 255, 0.45);
  color: var(--nd-text);
  font-family: var(--nd-font);
  outline: none;
  filter: drop-shadow(0 24px 60px rgba(0, 0, 0, 0.65))
    drop-shadow(0 0 22px rgba(0, 240, 255, 0.22));
  clip-path: polygon(
    0 0,
    calc(100% - 16px) 0,
    100% 16px,
    100% 100%,
    16px 100%,
    0 calc(100% - 16px)
  );
}

.nd-modal__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: rgba(0, 240, 255, 0.07);
  border-bottom: 1px solid rgba(0, 240, 255, 0.25);
  flex-shrink: 0;
}

.nd-modal__dots {
  display: inline-flex;
  gap: 5px;
  flex-shrink: 0;
}
.nd-modal__dots i {
  width: 7px;
  height: 7px;
  background: var(--nd-red);
  box-shadow: 0 0 6px var(--nd-red);
}
.nd-modal__dots i:nth-child(2) {
  background: var(--nd-amber);
  box-shadow: 0 0 6px var(--nd-amber);
}
.nd-modal__dots i:nth-child(3) {
  background: var(--nd-lime);
  box-shadow: 0 0 6px var(--nd-lime);
}

.nd-modal__path {
  flex: 1;
  min-width: 0;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--nd-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-transform: uppercase;
}

.nd-modal__close {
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
.nd-modal__close:hover {
  color: #ffffff;
  background: rgba(var(--nd-red-rgb), 0.3);
}

.nd-modal__header {
  padding: 16px 20px 0;
  flex-shrink: 0;
}

.nd-modal__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--nd-text);
}
.nd-modal__title::before {
  content: '// ';
  color: var(--nd-cyan);
  font-weight: 400;
}

.nd-modal__body {
  flex: 1;
  min-height: 0;
  padding: 14px 20px 18px;
  overflow-y: auto;
  color: var(--nd-text-2);
  font-size: 13px;
  line-height: 1.75;
}

.nd-modal__footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 20px;
  border-top: 1px dashed var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.02);
  flex-shrink: 0;
}

.nd-modal-enter-active,
.nd-modal-leave-active {
  transition: opacity 0.2s ease;
}
.nd-modal-enter-active .nd-modal,
.nd-modal-leave-active .nd-modal {
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.2s ease;
}
.nd-modal-enter-from,
.nd-modal-leave-to {
  opacity: 0;
}
.nd-modal-enter-from .nd-modal,
.nd-modal-leave-to .nd-modal {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
}
</style>
