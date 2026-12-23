<script setup>
defineOptions({ name: 'NdSteps' })

const props = defineProps({
  active: { type: Number, default: 0 },
  items: { type: Array, default: () => [] },
  /** horizontal | vertical */
  direction: { type: String, default: 'horizontal' },
  /** process | error | finish */
  status: { type: String, default: 'process' },
})

function stateOf(i) {
  if (i < props.active) return 'finish'
  if (i === props.active) return props.status
  return 'wait'
}
</script>

<template>
  <ol class="nd-steps" :class="`nd-steps--${direction}`">
    <li
      v-for="(item, i) in items"
      :key="i"
      class="nd-step"
      :class="`is-${stateOf(i)}`"
    >
      <div class="nd-step__head">
        <span class="nd-step__node">
          <svg
            v-if="stateOf(i) === 'finish'"
            viewBox="0 0 12 10"
            width="10"
            height="8"
            aria-hidden="true"
          >
            <path
              d="M1 5l3.2 3.2L11 1.4"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="square"
            />
          </svg>
          <template v-else-if="stateOf(i) === 'error'">!</template>
          <template v-else>{{ i + 1 }}</template>
        </span>
        <span v-if="i < items.length - 1" class="nd-step__line" />
      </div>
      <div class="nd-step__content">
        <div class="nd-step__title">{{ item.title }}</div>
        <div v-if="item.description" class="nd-step__desc">
          {{ item.description }}
        </div>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.nd-steps {
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--nd-font);
}

.nd-step {
  --nd-step-color: var(--nd-text-3);
  flex: 1;
  min-width: 0;
}

.nd-step__head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.nd-step__node {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-step-color);
  color: var(--nd-step-color);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 5px) 0,
    100% 5px,
    100% 100%,
    5px 100%,
    0 calc(100% - 5px)
  );
}

.nd-step__line {
  flex: 1;
  height: 1px;
  background: rgba(0, 240, 255, 0.14);
}

.nd-step__content {
  margin-top: 9px;
  padding-right: 16px;
}

.nd-step__title {
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: var(--nd-text-2);
  line-height: 1.4;
}

.nd-step__desc {
  margin-top: 3px;
  font-size: 11px;
  line-height: 1.55;
  color: var(--nd-text-3);
}

/* 已完成 */
.nd-step.is-finish {
  --nd-step-color: var(--nd-cyan);
}
.nd-step.is-finish .nd-step__node {
  background: var(--nd-cyan);
  border-color: var(--nd-cyan);
  color: var(--nd-text-inverse);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
}
.nd-step.is-finish .nd-step__line {
  background: linear-gradient(90deg, var(--nd-cyan), rgba(0, 240, 255, 0.25));
}

/* 进行中 */
.nd-step.is-process {
  --nd-step-color: var(--nd-cyan);
}
.nd-step.is-process .nd-step__node {
  border-color: var(--nd-cyan);
  color: var(--nd-cyan);
  box-shadow: inset 0 0 10px rgba(0, 240, 255, 0.25),
    0 0 12px rgba(0, 240, 255, 0.45);
  animation: nd-step-pulse 1.8s ease-in-out infinite;
}
.nd-step.is-process .nd-step__title {
  color: var(--nd-cyan);
}

/* 错误 */
.nd-step.is-error {
  --nd-step-color: var(--nd-red);
}
.nd-step.is-error .nd-step__node {
  border-color: var(--nd-red);
  color: var(--nd-red);
  box-shadow: 0 0 12px rgba(var(--nd-red-rgb), 0.45);
}
.nd-step.is-error .nd-step__title {
  color: var(--nd-red);
}

/* 垂直方向 */
.nd-steps--vertical {
  flex-direction: column;
}
.nd-steps--vertical .nd-step {
  display: flex;
  gap: 12px;
  padding-bottom: 22px;
}
.nd-steps--vertical .nd-step:last-child {
  padding-bottom: 0;
}
.nd-steps--vertical .nd-step__head {
  flex-direction: column;
  align-items: center;
  align-self: stretch;
  gap: 0;
}
.nd-steps--vertical .nd-step__line {
  width: 1px;
  height: auto;
  flex: 1;
  min-height: 18px;
  margin-top: 4px;
  background: linear-gradient(180deg, rgba(0, 240, 255, 0.4), rgba(0, 240, 255, 0.1));
}
.nd-steps--vertical .nd-step.is-finish .nd-step__line {
  background: linear-gradient(180deg, var(--nd-cyan), rgba(0, 240, 255, 0.2));
}
.nd-steps--vertical .nd-step__content {
  margin-top: 3px;
  padding-right: 0;
}

@keyframes nd-step-pulse {
  0%,
  100% {
    box-shadow: inset 0 0 10px rgba(0, 240, 255, 0.25),
      0 0 10px rgba(0, 240, 255, 0.35);
  }
  50% {
    box-shadow: inset 0 0 14px rgba(0, 240, 255, 0.4),
      0 0 18px rgba(0, 240, 255, 0.65);
  }
}
</style>
