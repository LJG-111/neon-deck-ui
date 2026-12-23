<script setup>
defineOptions({ name: 'NdTimeline' })

defineProps({
  items: { type: Array, default: () => [] },
})
</script>

<template>
  <ul class="nd-timeline">
    <li
      v-for="(item, i) in items"
      :key="i"
      class="nd-timeline__item"
      :class="`is-${item.type || 'default'}`"
    >
      <div
        class="nd-timeline__node"
        :style="
          item.color
            ? { borderColor: item.color, boxShadow: `0 0 10px ${item.color}` }
            : null
        "
      >
        <span
          class="nd-timeline__dot"
          :style="item.color ? { background: item.color } : null"
        />
      </div>
      <div class="nd-timeline__content">
        <slot name="item" :item="item" :index="i">
          <div v-if="item.time" class="nd-timeline__time">{{ item.time }}</div>
          <div v-if="item.title" class="nd-timeline__title">{{ item.title }}</div>
          <div v-if="item.content" class="nd-timeline__desc">{{ item.content }}</div>
        </slot>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.nd-timeline {
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--nd-font);
}

.nd-timeline__item {
  --nd-tl-color: var(--nd-cyan);
  position: relative;
  padding: 0 0 24px 30px;
}

.nd-timeline__item:last-child {
  padding-bottom: 0;
}

.nd-timeline__item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 16px;
  bottom: -2px;
  width: 1px;
  background: linear-gradient(
    180deg,
    rgba(0, 240, 255, 0.42),
    rgba(0, 240, 255, 0.06)
  );
}

.nd-timeline__item.is-success {
  --nd-tl-color: var(--nd-lime);
}
.nd-timeline__item.is-warning {
  --nd-tl-color: var(--nd-amber);
}
.nd-timeline__item.is-danger {
  --nd-tl-color: var(--nd-red);
}
.nd-timeline__item.is-info {
  --nd-tl-color: var(--nd-violet);
}

.nd-timeline__node {
  position: absolute;
  left: 0;
  top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 13px;
  height: 13px;
  border: 1px solid var(--nd-tl-color);
  background: var(--nd-bg);
  transform: rotate(45deg);
  box-shadow: 0 0 8px rgba(0, 240, 255, 0.25);
}

.nd-timeline__dot {
  width: 5px;
  height: 5px;
  background: var(--nd-tl-color);
  box-shadow: 0 0 8px var(--nd-tl-color);
}

.nd-timeline__time {
  margin-bottom: 4px;
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--nd-text-3);
  text-transform: uppercase;
}

.nd-timeline__title {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--nd-text);
  line-height: 1.5;
}

.nd-timeline__desc {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--nd-text-2);
}
</style>
