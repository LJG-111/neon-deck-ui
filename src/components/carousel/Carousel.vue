<script setup>
import { computed, onBeforeUnmount, provide, ref, watch } from 'vue'
import NdIcon from '../icon/Icon.vue'

defineOptions({ name: 'NdCarousel' })

const props = defineProps({
  /** 当前激活项索引，配合 v-model 使用 */
  modelValue: { type: Number, default: 0 },
  height: { type: String, default: '300px' },
  autoplay: { type: Boolean, default: true },
  /** 自动切换间隔（毫秒） */
  interval: { type: Number, default: 3000 },
  loop: { type: Boolean, default: true },
  /** hover | always | never */
  arrow: { type: String, default: 'hover' },
  /** '' | outside */
  indicatorPosition: { type: String, default: '' },
  /** horizontal | vertical */
  direction: { type: String, default: 'horizontal' },
  pauseOnHover: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'change'])

const items = ref([])
const hover = ref(false)
const move = ref('next')
let timer = null

const currentIndex = computed(() =>
  Math.min(Math.max(0, props.modelValue), Math.max(0, items.value.length - 1)),
)
const canLoop = computed(() => props.loop || items.value.length <= 1)

function add(uid) {
  items.value.push(uid)
}
function remove(uid) {
  items.value = items.value.filter((u) => u !== uid)
}

function goTo(index, dir) {
  if (!items.value.length) return
  let next = index
  if (next < 0) next = props.loop ? items.value.length - 1 : 0
  else if (next >= items.value.length) next = props.loop ? 0 : items.value.length - 1
  move.value = dir || (next >= currentIndex.value ? 'next' : 'prev')
  if (next !== props.modelValue) {
    emit('update:modelValue', next)
    emit('change', next)
  }
}

const next = () => {
  if (!canLoop.value && currentIndex.value >= items.value.length - 1) return
  goTo(currentIndex.value + 1, 'next')
}
const prev = () => {
  if (!canLoop.value && currentIndex.value <= 0) return
  goTo(currentIndex.value - 1, 'prev')
}

function stop() {
  clearInterval(timer)
  timer = null
}

function play() {
  stop()
  if (!props.autoplay || items.value.length <= 1) return
  timer = setInterval(() => {
    if (hover.value && props.pauseOnHover) return
    next()
  }, Math.max(300, props.interval))
}

function onEnter() {
  hover.value = true
}
function onLeave() {
  hover.value = false
}

watch([() => props.autoplay, () => props.interval, items], play)

provide('ndCarousel', {
  items,
  currentIndex,
  move,
  axis: computed(() => props.direction),
  add,
  remove,
})

onBeforeUnmount(stop)

defineExpose({ prev, next, goTo, play, stop })
</script>

<template>
  <div
    class="nd-carousel"
    :class="[
      `nd-carousel--${direction}`,
      `nd-carousel--arrow-${arrow}`,
      { 'is-hover': hover },
    ]"
    :style="{ height }"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
  >
    <div class="nd-carousel__viewport">
      <slot />
      <div v-if="!items.length" class="nd-carousel__empty">// NO SLIDES</div>
    </div>

    <button
      v-if="arrow !== 'never' && items.length > 1"
      type="button"
      class="nd-carousel__arrow is-prev"
      aria-label="previous"
      @click="prev"
    >
      <nd-icon name="chevron-left" :size="22" />
    </button>
    <button
      v-if="arrow !== 'never' && items.length > 1"
      type="button"
      class="nd-carousel__arrow is-next"
      aria-label="next"
      @click="next"
    >
      <nd-icon name="chevron-right" :size="22" />
    </button>

    <div
      v-if="items.length"
      class="nd-carousel__indicators"
      :class="{ 'is-outside': indicatorPosition === 'outside' }"
    >
      <button
        v-for="(uid, i) in items"
        :key="uid"
        type="button"
        class="nd-carousel__indicator"
        :class="{ 'is-active': i === currentIndex }"
        :aria-label="`slide ${i + 1}`"
        @click="goTo(i)"
      />
    </div>
  </div>
</template>

<style scoped>
.nd-carousel {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: var(--nd-bg-deep);
  border: 1px solid var(--nd-line);
  font-family: var(--nd-font);
  clip-path: polygon(
    0 0,
    calc(100% - 10px) 0,
    100% 10px,
    100% 100%,
    10px 100%,
    0 calc(100% - 10px)
  );
}
.nd-carousel__viewport {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.nd-carousel__empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--nd-text-3);
  font-size: 12px;
  letter-spacing: 0.16em;
}

.nd-carousel__arrow {
  position: absolute;
  z-index: 2;
  top: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 56px;
  transform: translateY(-50%);
  border: 1px solid var(--nd-line-strong);
  background: rgba(2, 4, 9, 0.65);
  color: var(--nd-cyan);
  font-family: inherit;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-carousel__arrow.is-prev {
  left: 10px;
}
.nd-carousel__arrow.is-next {
  right: 10px;
}
.nd-carousel__arrow:hover {
  color: var(--nd-text-inverse);
  background: var(--nd-cyan);
}
.nd-carousel--arrow-hover .nd-carousel__arrow {
  opacity: 0;
}
.nd-carousel--arrow-hover:hover .nd-carousel__arrow {
  opacity: 1;
}
.nd-carousel--vertical .nd-carousel__arrow.is-prev {
  left: 50%;
  top: 10px;
  transform: translateX(-50%) rotate(90deg);
}
.nd-carousel--vertical .nd-carousel__arrow.is-next {
  left: 50%;
  right: auto;
  top: auto;
  bottom: 10px;
  transform: translateX(-50%) rotate(90deg);
}

.nd-carousel__indicators {
  position: absolute;
  z-index: 2;
  left: 0;
  right: 0;
  bottom: 12px;
  display: flex;
  justify-content: center;
  gap: 8px;
}
.nd-carousel__indicator {
  width: 24px;
  height: 4px;
  padding: 0;
  border: none;
  background: rgba(0, 240, 255, 0.25);
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-carousel__indicator:hover {
  background: rgba(0, 240, 255, 0.6);
}
.nd-carousel__indicator.is-active {
  width: 40px;
  background: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.7);
}
.nd-carousel__indicators.is-outside {
  bottom: -18px;
}
.nd-carousel--vertical .nd-carousel__indicators {
  left: auto;
  right: 12px;
  top: 0;
  bottom: 0;
  flex-direction: column;
}
</style>
