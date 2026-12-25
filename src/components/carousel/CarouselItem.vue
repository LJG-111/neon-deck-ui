<script setup>
import { computed, inject, onBeforeUnmount } from 'vue'

defineOptions({ name: 'NdCarouselItem' })

const carousel = inject('ndCarousel', null)
const uid = `nd-slide-${Math.random().toString(36).slice(2)}`

carousel?.add(uid)
onBeforeUnmount(() => carousel?.remove(uid))

const index = computed(() => (carousel ? carousel.items.value.indexOf(uid) : -1))
const isActive = computed(() => !!carousel && index.value === carousel.currentIndex.value)
const isPrev = computed(() => !!carousel && carousel.move.value === 'prev')
const isVertical = computed(() => !!carousel && carousel.axis.value === 'vertical')
</script>

<template>
  <div
    class="nd-carousel-item"
    :class="{
      'is-active': isActive,
      'is-prev': isPrev,
      'is-vertical': isVertical,
    }"
    :aria-hidden="!isActive"
  >
    <slot />
  </div>
</template>

<style scoped>
.nd-carousel-item {
  position: absolute;
  inset: 0;
  display: none;
  overflow: hidden;
}
.nd-carousel-item.is-active {
  display: block;
  animation: nd-slide-next 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.nd-carousel-item.is-active.is-prev {
  animation-name: nd-slide-prev;
}
.nd-carousel-item.is-active.is-vertical {
  animation-name: nd-slide-up;
}
.nd-carousel-item.is-active.is-vertical.is-prev {
  animation-name: nd-slide-down;
}

@keyframes nd-slide-next {
  from {
    opacity: 0;
    transform: translateX(28%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes nd-slide-prev {
  from {
    opacity: 0;
    transform: translateX(-28%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
@keyframes nd-slide-up {
  from {
    opacity: 0;
    transform: translateY(28%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes nd-slide-down {
  from {
    opacity: 0;
    transform: translateY(-28%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
