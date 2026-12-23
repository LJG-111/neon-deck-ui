<script setup>
defineOptions({ name: 'NdEmpty' })

defineProps({
  description: { type: String, default: '暂无数据' },
  /** sm | md */
  size: { type: String, default: 'md' },
})
</script>

<template>
  <div class="nd-empty" :class="`nd-empty--${size}`">
    <div class="nd-empty__art" aria-hidden="true">
      <div class="nd-empty__screen">
        <span class="nd-empty__prompt">&gt;_</span>
        <span class="nd-empty__cursor" />
      </div>
      <div class="nd-empty__lines">
        <i />
        <i />
        <i />
      </div>
    </div>
    <p class="nd-empty__desc">{{ description }}</p>
    <div v-if="$slots.default" class="nd-empty__action"><slot /></div>
  </div>
</template>

<style scoped>
.nd-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 28px 16px;
  font-family: var(--nd-font);
  text-align: center;
}

.nd-empty__art {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.nd-empty__screen {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 12px 20px;
  border: 1px dashed rgba(0, 240, 255, 0.4);
  background: rgba(0, 240, 255, 0.04);
  color: var(--nd-cyan);
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-empty__prompt {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1;
  text-shadow: 0 0 12px rgba(0, 240, 255, 0.7);
}

.nd-empty__cursor {
  width: 9px;
  height: 18px;
  background: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.8);
  animation: nd-empty-blink 1.1s steps(1) infinite;
}

.nd-empty__lines {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
}
.nd-empty__lines i {
  display: block;
  height: 2px;
  background: rgba(0, 240, 255, 0.18);
}
.nd-empty__lines i:nth-child(1) {
  width: 110px;
}
.nd-empty__lines i:nth-child(2) {
  width: 76px;
  background: rgba(255, 43, 214, 0.25);
}
.nd-empty__lines i:nth-child(3) {
  width: 46px;
}

.nd-empty__desc {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.12em;
  color: var(--nd-text-3);
}

.nd-empty--sm {
  padding: 14px 8px;
  gap: 10px;
}
.nd-empty--sm .nd-empty__screen {
  padding: 8px 14px;
}
.nd-empty--sm .nd-empty__prompt {
  font-size: 16px;
}
.nd-empty--sm .nd-empty__cursor {
  width: 7px;
  height: 14px;
}

@keyframes nd-empty-blink {
  0%,
  49% {
    opacity: 1;
  }
  50%,
  100% {
    opacity: 0;
  }
}
</style>
