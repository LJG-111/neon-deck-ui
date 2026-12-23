<script setup>
import { computed, inject, onBeforeUnmount, ref } from 'vue'

defineOptions({ name: 'NdSlider' })

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: Boolean,
  showValue: { type: Boolean, default: true },
  showStops: Boolean,
})

const emit = defineEmits(['update:modelValue', 'change'])
const formItem = inject('ndFormItem', null)

const trackRef = ref(null)
const dragging = ref(false)

const percent = computed(() => {
  const span = props.max - props.min || 1
  return Math.min(
    100,
    Math.max(0, ((Number(props.modelValue) - props.min) / span) * 100),
  )
})

const stops = computed(() => {
  if (!props.showStops) return []
  const span = props.max - props.min
  if (span <= 0 || span / props.step > 20) return []
  const res = []
  for (let v = props.min + props.step; v < props.max; v += props.step) {
    res.push(((v - props.min) / span) * 100)
  }
  return res
})

function valueFromEvent(e) {
  const rect = trackRef.value.getBoundingClientRect()
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
  const raw = props.min + ratio * (props.max - props.min)
  const stepped =
    Math.round((raw - props.min) / props.step) * props.step + props.min
  const clamped = Math.min(props.max, Math.max(props.min, stepped))
  return Number(clamped.toFixed(6))
}

function emitValue(v) {
  if (v === props.modelValue) return
  emit('update:modelValue', v)
  emit('change', v)
  formItem?.onFieldChange?.()
}

function onPointerDown(e) {
  if (props.disabled) return
  dragging.value = true
  emitValue(valueFromEvent(e))
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  e.preventDefault()
}

function onPointerMove(e) {
  if (dragging.value) emitValue(valueFromEvent(e))
}

function onPointerUp() {
  dragging.value = false
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
}

function onKeydown(e) {
  if (props.disabled) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
    e.preventDefault()
    emitValue(Math.min(props.max, props.modelValue + props.step))
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
    e.preventDefault()
    emitValue(Math.max(props.min, props.modelValue - props.step))
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
})
</script>

<template>
  <div
    class="nd-slider"
    :class="{ 'is-disabled': disabled, 'is-dragging': dragging }"
  >
    <div ref="trackRef" class="nd-slider__rail" @pointerdown="onPointerDown">
      <div class="nd-slider__fill" :style="{ width: percent + '%' }" />
      <span
        v-for="(p, i) in stops"
        :key="i"
        class="nd-slider__stop"
        :style="{ left: p + '%' }"
      />
      <div
        class="nd-slider__thumb"
        role="slider"
        :tabindex="disabled ? -1 : 0"
        :aria-valuenow="modelValue"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :style="{ left: percent + '%' }"
        @keydown="onKeydown"
      />
    </div>
    <span v-if="showValue" class="nd-slider__value">{{ modelValue }}</span>
  </div>
</template>

<style scoped>
.nd-slider {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  font-family: var(--nd-font);
  user-select: none;
}

.nd-slider__rail {
  position: relative;
  flex: 1;
  height: 6px;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.22);
  cursor: pointer;
  touch-action: none;
}

.nd-slider__fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: linear-gradient(90deg, rgba(255, 43, 214, 0.75), var(--nd-cyan));
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.45);
  pointer-events: none;
}

.nd-slider__stop {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 10px;
  background: rgba(0, 240, 255, 0.25);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.nd-slider__thumb {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  background: var(--nd-bg);
  border: 2px solid var(--nd-cyan);
  transform: translate(-50%, -50%);
  transition: box-shadow var(--nd-transition), background var(--nd-transition);
  outline: none;
  clip-path: polygon(0 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 4px 100%, 0 calc(100% - 4px));
  cursor: grab;
}

.nd-slider__thumb:hover,
.nd-slider__thumb:focus-visible,
.nd-slider.is-dragging .nd-slider__thumb {
  background: rgba(0, 240, 255, 0.25);
  box-shadow: 0 0 14px rgba(0, 240, 255, 0.75);
}

.nd-slider.is-dragging .nd-slider__thumb {
  cursor: grabbing;
}

.nd-slider__value {
  min-width: 42px;
  padding: 2px 6px;
  text-align: center;
  font-size: 12px;
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.28);
}

.nd-slider.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.nd-slider.is-disabled .nd-slider__rail {
  cursor: not-allowed;
}
</style>
