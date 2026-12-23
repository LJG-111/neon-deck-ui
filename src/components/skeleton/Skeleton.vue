<script setup>
defineOptions({ name: 'NdSkeleton' })

defineProps({
  loading: { type: Boolean, default: true },
  rows: { type: Number, default: 3 },
  title: { type: Boolean, default: true },
  animated: { type: Boolean, default: true },
})
</script>

<template>
  <div v-if="!loading" class="nd-skeleton-slot"><slot /></div>
  <div
    v-else
    class="nd-skeleton"
    :class="{ 'is-animated': animated }"
    aria-busy="true"
  >
    <div v-if="title" class="nd-skeleton__item nd-skeleton__title" />
    <div
      v-for="i in rows"
      :key="i"
      class="nd-skeleton__item nd-skeleton__row"
      :style="{ width: i === rows && rows > 1 ? '62%' : '100%' }"
    />
  </div>
</template>

<style scoped>
.nd-skeleton {
  width: 100%;
  font-family: var(--nd-font);
}

.nd-skeleton__item {
  position: relative;
  overflow: hidden;
  background: rgba(0, 240, 255, 0.07);
  border-left: 2px solid rgba(0, 240, 255, 0.18);
}

.nd-skeleton__title {
  width: 42%;
  height: 18px;
  margin-bottom: 16px;
  background: rgba(0, 240, 255, 0.12);
}

.nd-skeleton__row {
  height: 12px;
  margin-top: 12px;
}

.nd-skeleton.is-animated .nd-skeleton__item::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(0, 240, 255, 0.18) 45%,
    rgba(255, 43, 214, 0.12) 55%,
    transparent 100%
  );
  transform: translateX(-100%);
  animation: nd-skeleton-sweep 1.6s ease-in-out infinite;
}

@keyframes nd-skeleton-sweep {
  to {
    transform: translateX(100%);
  }
}
</style>
