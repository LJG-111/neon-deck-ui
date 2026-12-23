<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { computePosition, nextZIndex } from '../../utils'

defineOptions({ name: 'NdTooltip', inheritAttrs: false })

const props = defineProps({
  content: { type: String, default: '' },
  placement: { type: String, default: 'top' },
  disabled: Boolean,
  openDelay: { type: Number, default: 100 },
  offset: { type: Number, default: 8 },
})

const visible = ref(false)
const triggerRef = ref(null)
const tipRef = ref(null)
const tipStyle = ref({ left: '-9999px', top: '-9999px', zIndex: 2100 })
let timer = null

function show() {
  if (props.disabled) return
  clearTimeout(timer)
  timer = setTimeout(async () => {
    tipStyle.value.zIndex = nextZIndex()
    visible.value = true
    await nextTick()
    if (triggerRef.value && tipRef.value) {
      const { left, top } = computePosition(
        triggerRef.value,
        tipRef.value,
        props.placement,
        props.offset,
      )
      tipStyle.value = {
        left: `${left}px`,
        top: `${top}px`,
        zIndex: tipStyle.value.zIndex,
      }
    }
  }, props.openDelay)
}

function hide() {
  clearTimeout(timer)
  visible.value = false
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span
    ref="triggerRef"
    class="nd-tooltip__trigger"
    v-bind="$attrs"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
  </span>
  <Teleport to="body">
    <Transition name="nd-tip">
      <div
        v-if="visible"
        ref="tipRef"
        class="nd-tooltip"
        :style="tipStyle"
        role="tooltip"
      >
        <slot name="content">{{ content }}</slot>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-tooltip__trigger {
  display: inline-flex;
  align-items: center;
}

.nd-tooltip {
  position: fixed;
  z-index: var(--nd-z-popup);
  max-width: 280px;
  padding: 6px 10px;
  background: #0d152b;
  border: 1px solid rgba(0, 240, 255, 0.45);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 11.5px;
  line-height: 1.55;
  letter-spacing: 0.02em;
  pointer-events: none;
  word-break: break-word;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.55))
    drop-shadow(0 0 8px rgba(0, 240, 255, 0.2));
  clip-path: polygon(
    0 0,
    calc(100% - 5px) 0,
    100% 5px,
    100% 100%,
    5px 100%,
    0 calc(100% - 5px)
  );
}

.nd-tip-enter-active,
.nd-tip-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.nd-tip-enter-from,
.nd-tip-leave-to {
  opacity: 0;
  transform: scale(0.96);
}
</style>
