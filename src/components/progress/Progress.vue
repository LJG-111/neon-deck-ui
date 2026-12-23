<script setup>
import { computed } from 'vue'

defineOptions({ name: 'NdProgress' })

const props = defineProps({
  percentage: { type: Number, default: 0 },
  /** line | circle */
  type: { type: String, default: 'line' },
  /** '' | success | warning | error */
  status: { type: String, default: '' },
  color: { type: String, default: '' },
  strokeWidth: { type: Number, default: 8 },
  showText: { type: Boolean, default: true },
  /** 圆形进度条直径（px） */
  size: { type: Number, default: 120 },
})

const percent = computed(() =>
  Math.min(100, Math.max(0, Number(props.percentage) || 0)),
)

const state = computed(() => {
  if (props.status) return props.status
  if (percent.value >= 100) return 'success'
  return 'normal'
})

const barColor = computed(
  () =>
    props.color ||
    {
      normal: 'var(--nd-cyan)',
      success: 'var(--nd-lime)',
      warning: 'var(--nd-amber)',
      error: 'var(--nd-red)',
    }[state.value],
)

const RADIUS = 42
const CIRC = 2 * Math.PI * RADIUS
const dash = computed(() => (CIRC * percent.value) / 100)
const circleSize = computed(() => `${props.size}px`)
</script>

<template>
  <div class="nd-progress" :class="[`nd-progress--${type}`, `is-${state}`]">
    <template v-if="type === 'circle'">
      <div
        class="nd-progress__circle-wrap"
        :style="{ width: circleSize, height: circleSize }"
      >
        <svg class="nd-progress__svg" viewBox="0 0 100 100">
          <circle
            class="nd-progress__track"
            cx="50"
            cy="50"
            :r="RADIUS"
            fill="none"
            :stroke-width="strokeWidth"
          />
          <circle
            class="nd-progress__circle-bar"
            cx="50"
            cy="50"
            :r="RADIUS"
            fill="none"
            :stroke="barColor"
            :stroke-width="strokeWidth"
            :stroke-dasharray="`${dash} ${CIRC}`"
            transform="rotate(-90 50 50)"
          />
        </svg>
        <span v-if="showText" class="nd-progress__text nd-progress__text--center">
          {{ percent }}%
        </span>
      </div>
    </template>
    <template v-else>
      <div class="nd-progress__rail" :style="{ height: strokeWidth + 'px' }">
        <div
          class="nd-progress__fill"
          :style="{
            width: percent + '%',
            background: barColor,
            boxShadow: `0 0 12px ${barColor}`,
          }"
        />
      </div>
      <span v-if="showText" class="nd-progress__text" :style="{ color: barColor }">
        {{ percent }}%
      </span>
    </template>
  </div>
</template>

<style scoped>
.nd-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  font-family: var(--nd-font);
}

.nd-progress--circle {
  display: inline-flex;
  width: auto;
}

.nd-progress__rail {
  position: relative;
  flex: 1;
  min-width: 60px;
  overflow: hidden;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.16);
}

.nd-progress__fill {
  position: relative;
  height: 100%;
  transition: width 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.nd-progress__fill::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    115deg,
    rgba(0, 0, 0, 0.22) 0 4px,
    transparent 4px 10px
  );
  animation: nd-progress-stripes 1s linear infinite;
}

.nd-progress__text {
  flex-shrink: 0;
  min-width: 42px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-align: right;
}

.nd-progress__circle-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  filter: drop-shadow(0 0 8px rgba(0, 240, 255, 0.2));
}

.nd-progress__svg {
  width: 100%;
  height: 100%;
  display: block;
}

.nd-progress__track {
  stroke: rgba(0, 240, 255, 0.12);
}

.nd-progress__circle-bar {
  transition: stroke-dasharray 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.nd-progress__text--center {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  color: var(--nd-text);
  font-size: 16px;
  font-weight: 700;
  text-align: center;
}

.nd-progress.is-success .nd-progress__text--center {
  color: var(--nd-lime);
}
.nd-progress.is-warning .nd-progress__text--center {
  color: var(--nd-amber);
}
.nd-progress.is-error .nd-progress__text--center {
  color: var(--nd-red);
}

@keyframes nd-progress-stripes {
  to {
    background-position: 22px 0;
  }
}
</style>
