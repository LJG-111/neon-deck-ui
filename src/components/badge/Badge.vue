<script setup>
import { computed, useSlots } from 'vue'

defineOptions({ name: 'NdBadge' })

const props = defineProps({
  value: { type: [String, Number], default: '' },
  max: { type: Number, default: 99 },
  dot: Boolean,
  /** cyan | magenta | lime | amber | red | violet */
  type: { type: String, default: 'red' },
  showZero: Boolean,
  color: { type: String, default: '' },
})

const slots = useSlots()
const hasSlot = computed(() => !!slots.default)

const display = computed(() => {
  if (props.dot) return ''
  const raw = props.value
  if (raw === '' || raw === null || raw === undefined) return ''
  const n = Number(raw)
  if (!Number.isNaN(n) && Number.isFinite(n)) {
    return n > props.max ? `${props.max}+` : String(n)
  }
  return String(raw)
})

const show = computed(
  () =>
    props.dot ||
    (display.value !== '' &&
      (props.showZero || display.value !== '0')),
)

const customStyle = computed(() =>
  props.color
    ? {
        background: props.color,
        borderColor: props.color,
        boxShadow: `0 0 10px ${props.color}`,
      }
    : null,
)
</script>

<template>
  <span
    class="nd-badge"
    :class="[`nd-badge--${type}`, { 'is-wrapper': hasSlot }]"
  >
    <template v-if="hasSlot">
      <slot />
      <sup
        v-if="show"
        class="nd-badge__sup"
        :class="{ 'is-dot': dot }"
        :style="customStyle"
      >{{ display }}</sup>
    </template>
    <span
      v-else-if="show"
      class="nd-badge__pill"
      :class="{ 'is-dot': dot }"
      :style="customStyle"
    >{{ display }}</span>
  </span>
</template>

<style scoped>
.nd-badge {
  --nd-badge-rgb: var(--nd-red-rgb);
  --nd-badge-color: var(--nd-red);
  display: inline-flex;
  font-family: var(--nd-font);
  vertical-align: middle;
}

.nd-badge--cyan {
  --nd-badge-rgb: var(--nd-cyan-rgb);
  --nd-badge-color: var(--nd-cyan);
}
.nd-badge--magenta {
  --nd-badge-rgb: var(--nd-magenta-rgb);
  --nd-badge-color: var(--nd-magenta);
}
.nd-badge--lime {
  --nd-badge-rgb: var(--nd-lime-rgb);
  --nd-badge-color: var(--nd-lime);
}
.nd-badge--amber {
  --nd-badge-rgb: var(--nd-amber-rgb);
  --nd-badge-color: var(--nd-amber);
}
.nd-badge--violet {
  --nd-badge-rgb: var(--nd-violet-rgb);
  --nd-badge-color: var(--nd-violet);
}

.nd-badge.is-wrapper {
  position: relative;
  display: inline-flex;
}

.nd-badge__sup {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(50%, -50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  background: var(--nd-badge-color);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 0 10px rgba(var(--nd-badge-rgb), 0.6);
  pointer-events: none;
}

.nd-badge__pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: var(--nd-badge-color);
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  box-shadow: 0 0 10px rgba(var(--nd-badge-rgb), 0.55);
  clip-path: polygon(
    0 0,
    calc(100% - 4px) 0,
    100% 4px,
    100% 100%,
    4px 100%,
    0 calc(100% - 4px)
  );
}

.nd-badge__sup.is-dot,
.nd-badge__pill.is-dot {
  width: 8px;
  min-width: 8px;
  height: 8px;
  padding: 0;
}
</style>
