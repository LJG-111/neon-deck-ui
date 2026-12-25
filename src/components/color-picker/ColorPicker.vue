<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { computePosition, nextZIndex, useClickOutside, useEscape } from '../../utils'

defineOptions({ name: 'NdColorPicker', inheritAttrs: false })

const props = defineProps({
  /** 颜色字符串：#rrggbb / #rrggbbaa / rgb() / rgba()，配合 v-model 使用 */
  modelValue: { type: String, default: '' },
  disabled: Boolean,
  /** 支持 alpha 通道：确认时输出 rgba() 字符串 */
  showAlpha: Boolean,
  /** 预设颜色 */
  predefine: { type: Array, default: () => [] },
  placeholder: { type: String, default: '请选择颜色' },
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change', 'clear', 'visible-change'])
const formItem = inject('ndFormItem', null)

const rootRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const hue = ref(0)
const sat = ref(100)
const val = ref(100)
const alpha = ref(100)
const hexInput = ref('')
const panelStyle = ref({ left: '-9999px', top: '-9999px', zIndex: 2100 })

const isError = computed(() => formItem?.validateState?.value === 'error')

function rgb2hsv(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100 }
}

function hsv2rgb(h, s, v) {
  s /= 100
  v /= 100
  const c = v * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = v - c
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]
}

function parseColor(str) {
  if (!str) return null
  const text = String(str).trim()
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text)
  if (m) {
    let hex = m[1]
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
    const r = parseInt(hex.slice(0, 2), 16)
    const g = parseInt(hex.slice(2, 4), 16)
    const b = parseInt(hex.slice(4, 6), 16)
    const a = hex.length === 8 ? Math.round((parseInt(hex.slice(6, 8), 16) / 255) * 100) : 100
    return { ...rgb2hsv(r, g, b), a }
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(text)
  if (m) {
    const [r, g, b, a = 1] = m[1].split(',').map(Number)
    return { ...rgb2hsv(r, g, b), a: Math.round(a * 100) }
  }
  return null
}

const rgb = computed(() => hsv2rgb(hue.value, sat.value, val.value))
const hex = computed(() => '#' + rgb.value.map((n) => n.toString(16).padStart(2, '0')).join(''))
const rgbaText = computed(() => `rgba(${rgb.value.join(', ')}, ${(alpha.value / 100).toFixed(2)})`)
const currentColor = computed(() => (alpha.value === 100 ? hex.value : rgbaText.value))

function setValue(c) {
  hue.value = c.h
  sat.value = c.s
  val.value = c.v
  alpha.value = c.a
}

const outputValue = computed(() =>
  props.showAlpha && alpha.value !== 100 ? rgbaText.value : hex.value,
)

function updatePosition() {
  if (!rootRef.value || !panelRef.value) return
  const { left, top } = computePosition(rootRef.value, panelRef.value, 'bottom-start', 4)
  panelStyle.value = { ...panelStyle.value, left: `${left}px`, top: `${top}px` }
}

function syncScroll(on) {
  const fn = on ? 'addEventListener' : 'removeEventListener'
  window[fn]('scroll', updatePosition, true)
  window[fn]('resize', updatePosition)
}

async function openPanel() {
  if (props.disabled || open.value) return
  setValue(parseColor(props.modelValue) || { h: 200, s: 100, v: 100, a: 100 })
  hexInput.value = hex.value
  panelStyle.value.zIndex = nextZIndex()
  open.value = true
  emit('visible-change', true)
  await nextTick()
  updatePosition()
  syncScroll(true)
}

function closePanel() {
  if (!open.value) return
  open.value = false
  emit('visible-change', false)
  syncScroll(false)
}

function emitValue(v) {
  emit('update:modelValue', v)
  emit('change', v)
  formItem?.onFieldChange?.()
}

function confirm() {
  emitValue(outputValue.value)
  closePanel()
}

function clear() {
  emitValue('')
  emit('clear')
  closePanel()
}

function applyPreset(c) {
  setValue(parseColor(c) || { h: 0, s: 0, v: 0, a: 100 })
  hexInput.value = hex.value
}

function onHexChange() {
  const c = parseColor(hexInput.value)
  if (c) setValue({ ...c, a: alpha.value })
  hexInput.value = hex.value
}

function onAlphaChange(e) {
  const n = Number(e.target.value)
  alpha.value = Number.isNaN(n) ? 100 : Math.min(100, Math.max(0, n))
  e.target.value = alpha.value
}

function startDrag(e, handler) {
  if (props.disabled) return
  const el = e.currentTarget
  const apply = (ev) => {
    const r = el.getBoundingClientRect()
    handler(
      Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)),
      Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)),
    )
  }
  apply(e)
  const move = (ev) => apply(ev)
  const up = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', up)
}

const onSv = (x, y) => {
  sat.value = x * 100
  val.value = (1 - y) * 100
}
const onHue = (x) => {
  hue.value = x * 360
}
const onAlpha = (x, y) => {
  alpha.value = Math.round((1 - y) * 100)
}

useClickOutside([rootRef, panelRef], closePanel, open)
useEscape(closePanel, open)

watch(
  () => props.disabled,
  (v) => {
    if (v) closePanel()
  },
)

onBeforeUnmount(() => syncScroll(false))
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="nd-color-picker"
    :class="[
      `nd-color-picker--${size}`,
      { 'is-open': open, 'is-disabled': disabled, 'is-error': isError },
    ]"
    @click="openPanel"
  >
    <span class="nd-color-picker__swatch">
      <i :style="{ background: modelValue || 'transparent' }" />
    </span>
    <span :class="modelValue ? 'nd-color-picker__text' : 'nd-color-picker__placeholder'">
      {{ modelValue || placeholder }}
    </span>
    <svg class="nd-color-picker__arrow" viewBox="0 0 12 8" width="11" height="8" aria-hidden="true">
      <path d="M1 1l5 5 5-5" stroke="currentColor" stroke-width="1.6" fill="none" />
    </svg>
  </div>

  <Teleport to="body">
    <Transition name="nd-pop">
      <div
        v-if="open"
        ref="panelRef"
        class="nd-color-picker__panel"
        :style="panelStyle"
        @click.stop
      >
        <div
          class="nd-color-picker__sv"
          :style="{ background: `hsl(${hue}, 100%, 50%)` }"
          @pointerdown="startDrag($event, onSv)"
        >
          <div class="nd-color-picker__sv-white" />
          <div class="nd-color-picker__sv-black" />
          <span
            class="nd-color-picker__thumb"
            :style="{ left: sat + '%', top: 100 - val + '%', background: currentColor }"
          />
        </div>

        <div class="nd-color-picker__sliders">
          <div class="nd-color-picker__slider is-hue" @pointerdown="startDrag($event, onHue)">
            <span class="nd-color-picker__knob" :style="{ left: `calc(${(hue / 360) * 100}% - 5px)` }" />
          </div>
          <div v-if="showAlpha" class="nd-color-picker__slider is-alpha" @pointerdown="startDrag($event, onAlpha)">
            <span
              class="nd-color-picker__alpha-fill"
              :style="{ background: `linear-gradient(90deg, transparent, ${hex})` }"
            />
            <span class="nd-color-picker__knob" :style="{ left: `calc(${alpha}% - 5px)`, background: hex }" />
          </div>
        </div>

        <div class="nd-color-picker__inputs">
          <label class="nd-color-picker__field is-hex">
            <span>HEX</span>
            <input v-model="hexInput" spellcheck="false" @change="onHexChange" />
          </label>
          <label v-if="showAlpha" class="nd-color-picker__field">
            <span>A</span>
            <input type="number" min="0" max="100" :value="alpha" @change="onAlphaChange" />
          </label>
        </div>

        <div v-if="predefine.length" class="nd-color-picker__presets">
          <button
            v-for="c in predefine"
            :key="c"
            type="button"
            class="nd-color-picker__preset"
            :class="{ 'is-active': c.toLowerCase() === String(modelValue).toLowerCase() }"
            :style="{ background: c }"
            @click="applyPreset(c)"
          />
        </div>

        <div class="nd-color-picker__footer">
          <button type="button" class="nd-color-picker__btn" @click="clear">清空</button>
          <button type="button" class="nd-color-picker__btn is-primary" @click="confirm">确定</button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-color-picker {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: var(--nd-control-h);
  padding: 0 10px;
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-line);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}
.nd-color-picker:hover:not(.is-disabled) {
  border-color: rgba(0, 240, 255, 0.45);
}
.nd-color-picker.is-open {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}
.nd-color-picker.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}
.nd-color-picker.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.nd-color-picker--sm {
  min-height: var(--nd-control-h-sm);
  font-size: 12px;
  padding: 0 8px;
}
.nd-color-picker--lg {
  min-height: var(--nd-control-h-lg);
  font-size: 14px;
  padding: 0 14px;
}
.nd-color-picker__swatch {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  display: inline-flex;
  padding: 2px;
  border: 1px solid var(--nd-line-strong);
  background: repeating-conic-gradient(#1a2440 0 25%, #05070d 0 50%) 0 0 / 8px 8px;
}
.nd-color-picker__swatch i {
  flex: 1;
}
.nd-color-picker__text,
.nd-color-picker__placeholder {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.04em;
}
.nd-color-picker__placeholder {
  color: var(--nd-text-3);
}
.nd-color-picker__arrow {
  flex-shrink: 0;
  color: var(--nd-text-3);
  transition: var(--nd-transition);
}
.nd-color-picker__arrow.is-open,
.nd-color-picker.is-open .nd-color-picker__arrow {
  color: var(--nd-cyan);
  transform: rotate(180deg);
}

.nd-color-picker__panel {
  position: fixed;
  z-index: var(--nd-z-popup);
  width: 272px;
  padding: 12px;
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  user-select: none;
  filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.6))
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

.nd-color-picker__sv {
  position: relative;
  height: 150px;
  cursor: crosshair;
}
.nd-color-picker__sv-white,
.nd-color-picker__sv-black {
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.nd-color-picker__sv-white {
  background: linear-gradient(90deg, #ffffff, transparent);
}
.nd-color-picker__sv-black {
  background: linear-gradient(0deg, #000000, transparent);
}
.nd-color-picker__thumb {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.5), 0 0 10px rgba(0, 0, 0, 0.5);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.nd-color-picker__sliders {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}
.nd-color-picker__slider {
  position: relative;
  height: 10px;
}
.is-hue {
  background: linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000);
}
.is-alpha {
  background: repeating-conic-gradient(#1a2440 0 25%, #05070d 0 50%) 0 0 / 8px 8px;
}
.nd-color-picker__alpha-fill {
  position: absolute;
  inset: 0;
}
.nd-color-picker__knob {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 16px;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.6);
  transform: translateY(-50%);
  pointer-events: none;
}

.nd-color-picker__inputs {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.nd-color-picker__field {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  padding: 0 8px;
  background: rgba(2, 6, 14, 0.8);
  border: 1px solid var(--nd-line);
}
.nd-color-picker__field span {
  color: var(--nd-text-3);
  font-size: 10px;
  letter-spacing: 0.1em;
}
.nd-color-picker__field input {
  flex: 1;
  min-width: 0;
  padding: 5px 0;
  background: transparent;
  border: none;
  outline: none;
  color: var(--nd-text);
  font: inherit;
  text-transform: uppercase;
}
.nd-color-picker__field:not(.is-hex) {
  flex: 0 0 72px;
}

.nd-color-picker__presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed var(--nd-line-soft);
}
.nd-color-picker__preset {
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-color-picker__preset:hover,
.nd-color-picker__preset.is-active {
  border-color: #ffffff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
  transform: scale(1.12);
}

.nd-color-picker__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}
.nd-color-picker__btn {
  padding: 5px 12px;
  border: 1px solid rgba(0, 240, 255, 0.35);
  background: transparent;
  color: var(--nd-cyan);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-color-picker__btn:hover {
  color: #ffffff;
  background: rgba(0, 240, 255, 0.14);
}
.nd-color-picker__btn.is-primary {
  color: var(--nd-text-inverse);
  background: var(--nd-cyan);
  font-weight: 700;
}
.nd-color-picker__btn.is-primary:hover {
  background: #5ff6ff;
}
</style>
