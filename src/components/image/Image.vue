<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { nextZIndex, useBodyLock, useEscape } from '../../utils'
import NdIcon from '../icon/Icon.vue'

defineOptions({ name: 'NdImage' })

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  width: { type: [String, Number], default: '' },
  height: { type: [String, Number], default: '' },
  /** 原生 object-fit */
  fit: { type: String, default: 'cover' },
  /** 滚动到可视区域时再加载 */
  lazy: Boolean,
  /** 加载中显示的占位文案 */
  placeholder: { type: String, default: 'LOADING...' },
  /** 开启点击预览；数组为预览图列表，可为空数组 */
  previewSrcList: { type: Array, default: () => [] },
})

const emit = defineEmits(['load', 'error', 'switch', 'close'])

const rootRef = ref(null)
const shouldLoad = ref(!props.lazy)
const loading = ref(true)
const error = ref(false)
const previewIndex = ref(0)
const previewOpen = ref(false)
const previewZ = ref(2000)
let observer = null

const canPreview = computed(() => props.previewSrcList.length > 0)
const currentSrc = computed(() => props.previewSrcList[previewIndex.value] || props.src)

const cssSize = (v) => (v === '' || v === undefined ? '' : typeof v === 'number' ? `${v}px` : v)

function onLoad(e) {
  loading.value = false
  error.value = false
  emit('load', e)
}

function onError(e) {
  loading.value = false
  error.value = true
  emit('error', e)
}

function openPreview() {
  if (!canPreview.value) return
  const i = props.previewSrcList.indexOf(props.src)
  previewIndex.value = i > -1 ? i : 0
  previewZ.value = nextZIndex()
  previewOpen.value = true
}

function closePreview() {
  previewOpen.value = false
  emit('close')
}

function step(delta) {
  const len = props.previewSrcList.length
  if (!len) return
  previewIndex.value = (previewIndex.value + delta + len) % len
  emit('switch', previewIndex.value)
}

function onKeydown(e) {
  if (!previewOpen.value) return
  if (e.key === 'ArrowRight') step(1)
  else if (e.key === 'ArrowLeft') step(-1)
}

useBodyLock(previewOpen)
useEscape(closePreview, previewOpen)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  if (!props.lazy || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) {
      shouldLoad.value = true
      observer.disconnect()
      observer = null
    }
  })
  observer.observe(rootRef.value)
})

watch(
  () => props.src,
  () => {
    loading.value = true
    error.value = false
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  observer?.disconnect()
})
</script>

<template>
  <div
    ref="rootRef"
    class="nd-image"
    :style="{ width: cssSize(width), height: cssSize(height) }"
  >
    <template v-if="shouldLoad && !error">
      <img
        :src="src"
        :alt="alt"
        class="nd-image__img"
        :class="{ 'is-preview': canPreview, 'is-loading': loading }"
        :style="{ objectFit: fit }"
        @load="onLoad"
        @error="onError"
        @click="openPreview"
      />
      <div v-if="loading" class="nd-image__placeholder">
        <slot name="placeholder">{{ placeholder }}</slot>
      </div>
    </template>
    <div v-else class="nd-image__error">
      <slot name="error">
        <span class="nd-image__error-mark"><nd-icon name="warning" :size="24" /></span>
        <span>LOAD FAILED</span>
      </slot>
    </div>

    <Teleport to="body">
      <Transition name="nd-fade">
        <div
          v-if="previewOpen"
          class="nd-image__viewer"
          :style="{ zIndex: previewZ }"
          @click.self="closePreview"
        >
          <img :src="currentSrc" :alt="alt" class="nd-image__viewer-img" />
          <button type="button" class="nd-image__viewer-btn is-close" aria-label="close" @click="closePreview">
            <nd-icon name="close" :size="15" />
          </button>
          <template v-if="previewSrcList.length > 1">
            <button type="button" class="nd-image__viewer-btn is-prev" aria-label="previous" @click.stop="step(-1)">
              <nd-icon name="chevron-left" :size="18" />
            </button>
            <button type="button" class="nd-image__viewer-btn is-next" aria-label="next" @click.stop="step(1)">
              <nd-icon name="chevron-right" :size="18" />
            </button>
            <span class="nd-image__viewer-count">{{ previewIndex + 1 }} / {{ previewSrcList.length }}</span>
          </template>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.nd-image {
  position: relative;
  display: inline-block;
  overflow: hidden;
  background: rgba(0, 240, 255, 0.04);
  border: 1px solid var(--nd-line-soft);
  font-family: var(--nd-font);
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--nd-text-3);
}
.nd-image__img {
  display: block;
  width: 100%;
  height: 100%;
  transition: opacity var(--nd-transition-slow);
}
.nd-image__img.is-loading {
  opacity: 0;
}
.nd-image__img.is-preview {
  cursor: zoom-in;
}

.nd-image__placeholder,
.nd-image__error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.nd-image__placeholder {
  background:
    repeating-linear-gradient(135deg, rgba(0, 240, 255, 0.03) 0 10px, transparent 10px 20px),
    rgba(2, 6, 14, 0.6);
}
.nd-image__error {
  color: var(--nd-red);
  border: 1px dashed rgba(var(--nd-red-rgb), 0.5);
  background: rgba(var(--nd-red-rgb), 0.05);
}
.nd-image__error-mark {
  display: inline-flex;
  align-items: center;
  line-height: 1;
}

.nd-image__viewer {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: var(--nd-mask);
  backdrop-filter: blur(4px);
}
.nd-image__viewer-img {
  max-width: 90vw;
  max-height: 90vh;
  border: 1px solid rgba(0, 240, 255, 0.45);
  box-shadow: 0 0 50px rgba(0, 240, 255, 0.25);
}
.nd-image__viewer-btn {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--nd-line);
  background: var(--nd-panel);
  color: var(--nd-text-2);
  font-family: inherit;
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-image__viewer-btn:hover {
  color: #ffffff;
  border-color: var(--nd-cyan);
}
.nd-image__viewer-btn.is-close {
  right: 20px;
  top: 20px;
}
.nd-image__viewer-btn.is-prev {
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
}
.nd-image__viewer-btn.is-next {
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
}
.nd-image__viewer-count {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 10px;
  font-size: 11px;
  color: var(--nd-cyan);
  background: var(--nd-panel);
  border: 1px solid var(--nd-line);
}

.nd-fade-enter-active,
.nd-fade-leave-active {
  transition: opacity 0.2s ease;
}
.nd-fade-enter-from,
.nd-fade-leave-to {
  opacity: 0;
}
</style>
