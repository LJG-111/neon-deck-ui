<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import {
  computePosition,
  nextZIndex,
  useClickOutside,
  useEscape,
} from '../../utils'

defineOptions({ name: 'NdPopover', inheritAttrs: false })

const props = defineProps({
  title: { type: String, default: '' },
  content: { type: String, default: '' },
  placement: { type: String, default: 'bottom' },
  /** click | hover */
  trigger: { type: String, default: 'click' },
  width: { type: [String, Number], default: 260 },
  disabled: Boolean,
  offset: { type: Number, default: 8 },
})

const emit = defineEmits(['show', 'hide'])

const visible = ref(false)
const triggerRef = ref(null)
const popRef = ref(null)
const popStyle = ref({ left: '-9999px', top: '-9999px', zIndex: 2100 })
let timer = null

const widthCss = computed(() =>
  typeof props.width === 'number' ? `${props.width}px` : props.width,
)

async function show() {
  if (props.disabled || visible.value) return
  popStyle.value.zIndex = nextZIndex()
  visible.value = true
  emit('show')
  await nextTick()
  if (triggerRef.value && popRef.value) {
    const { left, top } = computePosition(
      triggerRef.value,
      popRef.value,
      props.placement,
      props.offset,
    )
    popStyle.value = {
      left: `${left}px`,
      top: `${top}px`,
      zIndex: popStyle.value.zIndex,
    }
  }
}

function hide() {
  clearTimeout(timer)
  if (!visible.value) return
  visible.value = false
  emit('hide')
}

function onTriggerClick() {
  if (props.disabled) return
  if (props.trigger === 'click') {
    if (visible.value) hide()
    else show()
  } else {
    show()
  }
}

function onEnter() {
  if (props.trigger !== 'hover') return
  clearTimeout(timer)
  timer = setTimeout(show, 80)
}

function onLeave() {
  if (props.trigger !== 'hover') return
  clearTimeout(timer)
  timer = setTimeout(hide, 140)
}

useClickOutside([triggerRef, popRef], hide, visible)
useEscape(hide, visible)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span
    ref="triggerRef"
    class="nd-popover__trigger"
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
        ref="popRef"
        class="nd-popover"
        :style="{ ...popStyle, width: widthCss }"
        @mouseenter="onEnter"
        @mouseleave="onLeave"
        @click.stop
      >
        <div v-if="title || $slots.title" class="nd-popover__title">
          <slot name="title">{{ title }}</slot>
        </div>
        <div class="nd-popover__body">
          <slot name="content">{{ content }}</slot>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-popover__trigger {
  display: inline-flex;
  align-items: center;
}

.nd-popover {
  position: fixed;
  z-index: var(--nd-z-popup);
  max-width: calc(100vw - 16px);
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.42);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  line-height: 1.65;
  filter: drop-shadow(0 12px 28px rgba(0, 0, 0, 0.6))
    drop-shadow(0 0 12px rgba(0, 240, 255, 0.16));
  clip-path: polygon(
    0 0,
    calc(100% - 9px) 0,
    100% 9px,
    100% 100%,
    9px 100%,
    0 calc(100% - 9px)
  );
}

.nd-popover__title {
  padding: 9px 12px;
  border-bottom: 1px dashed var(--nd-line-soft);
  background: rgba(0, 240, 255, 0.05);
  color: var(--nd-cyan);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.nd-popover__body {
  padding: 10px 12px;
  color: var(--nd-text-2);
}
</style>
