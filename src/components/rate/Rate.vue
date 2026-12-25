<script setup>
import { computed, inject, ref } from 'vue'

defineOptions({ name: 'NdRate' })

const props = defineProps({
  /** 评分值，配合 v-model 使用；allow-half 时可为 .5 的倍数 */
  modelValue: { type: Number, default: 0 },
  max: { type: Number, default: 5 },
  disabled: Boolean,
  readonly: Boolean,
  allowHalf: Boolean,
  /** 再次点击当前分值时重置为 0 */
  clearable: Boolean,
  showText: Boolean,
  /** 各分值对应的文案，索引为分值 - 1 */
  texts: { type: Array, default: () => [] },
  /** 评分图标 */
  character: { type: String, default: '★' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const formItem = inject('ndFormItem', null)
const hoverValue = ref(0)

const isError = computed(() => formItem?.validateState?.value === 'error')
const displayValue = computed(() => hoverValue.value || props.modelValue)
const items = computed(() => Array.from({ length: props.max }, (_, i) => i + 1))

function activeOf(index) {
  const diff = displayValue.value - index
  if (diff >= 0) return 1
  if (props.allowHalf && diff >= -0.5) return 0.5
  return 0
}

const text = computed(() => {
  const t = props.texts[props.modelValue - 1]
  return t !== undefined ? t : `${props.modelValue} / ${props.max}`
})

function emitValue(v) {
  emit('update:modelValue', v)
  emit('change', v)
  formItem?.onFieldChange?.()
}

function setValue(v) {
  if (props.disabled || props.readonly) return
  emitValue(props.clearable && props.modelValue === v ? 0 : v)
}

function pick(index, e) {
  if (props.allowHalf) {
    const r = e.currentTarget.getBoundingClientRect()
    setValue(index - 1 + (e.clientX - r.left < r.width / 2 ? 0.5 : 1))
  } else {
    setValue(index)
  }
}

function onMove(index, e) {
  if (props.disabled || props.readonly) return
  if (props.allowHalf) {
    const r = e.currentTarget.getBoundingClientRect()
    hoverValue.value = index - 1 + (e.clientX - r.left < r.width / 2 ? 0.5 : 1)
  } else {
    hoverValue.value = index
  }
}

function onKeydown(e) {
  if (props.disabled || props.readonly) return
  const step = props.allowHalf ? 0.5 : 1
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
    e.preventDefault()
    setValue(Math.min(props.max, props.modelValue + step))
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
    e.preventDefault()
    setValue(Math.max(0, props.modelValue - step))
  }
}
</script>

<template>
  <div
    class="nd-rate"
    :class="{ 'is-disabled': disabled, 'is-readonly': readonly, 'is-error': isError }"
    role="slider"
    :tabindex="disabled || readonly ? -1 : 0"
    :aria-valuenow="modelValue"
    :aria-valuemin="0"
    :aria-valuemax="max"
    @keydown="onKeydown"
    @mouseleave="hoverValue = 0"
  >
    <span
      v-for="(item, i) in items"
      :key="item"
      class="nd-rate__item"
      @mousemove="onMove(item, $event)"
      @click="pick(item, $event)"
    >
      <span class="nd-rate__char" :class="{ 'is-on': activeOf(item) >= 1 }">{{ character }}</span>
      <span
        v-if="allowHalf && activeOf(item) === 0.5"
        class="nd-rate__char nd-rate__char--half"
        :class="{ 'is-on': true }"
      >{{ character }}</span>
    </span>
    <span v-if="showText" class="nd-rate__text">{{ text }}</span>
  </div>
</template>

<style scoped>
.nd-rate {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  outline: none;
  font-family: var(--nd-font);
  font-size: 20px;
  line-height: 1;
  user-select: none;
}
.nd-rate.is-error .nd-rate__char.is-on {
  color: var(--nd-red);
}
.nd-rate.is-disabled,
.nd-rate.is-readonly {
  cursor: default;
}
.nd-rate.is-disabled {
  opacity: 0.45;
}

.nd-rate__item {
  position: relative;
  display: inline-block;
  cursor: pointer;
}
.nd-rate.is-disabled .nd-rate__item,
.nd-rate.is-readonly .nd-rate__item {
  cursor: default;
}

.nd-rate__char {
  color: var(--nd-text-3);
  transition: color var(--nd-transition), text-shadow var(--nd-transition), transform var(--nd-transition);
}
.nd-rate__char.is-on {
  color: var(--nd-amber);
  text-shadow: 0 0 10px rgba(255, 176, 32, 0.65);
}
.nd-rate:not(.is-disabled):not(.is-readonly) .nd-rate__item:hover .nd-rate__char.is-on {
  transform: scale(1.15);
}

.nd-rate__char--half {
  position: absolute;
  left: 0;
  top: 0;
  width: 50%;
  overflow: hidden;
  transform: none !important;
}

.nd-rate__text {
  margin-left: 6px;
  font-size: 12px;
  color: var(--nd-amber);
  letter-spacing: 0.08em;
}
</style>
