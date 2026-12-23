<script setup>
import { computed } from 'vue'

defineOptions({ name: 'NdPagination' })

const props = defineProps({
  modelValue: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  pageSize: { type: Number, default: 10 },
  showTotal: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'change'])

const pageCount = computed(() =>
  Math.max(1, Math.ceil(props.total / props.pageSize)),
)

const current = computed(() =>
  Math.min(pageCount.value, Math.max(1, Number(props.modelValue) || 1)),
)

const pages = computed(() => {
  const total = pageCount.value
  const cur = current.value
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const res = [1]
  const start = Math.max(2, cur - 2)
  const end = Math.min(total - 1, cur + 2)
  if (start > 2) res.push('prev-more')
  for (let i = start; i <= end; i++) res.push(i)
  if (end < total - 1) res.push('next-more')
  res.push(total)
  return res
})

function go(p) {
  const next = Math.min(pageCount.value, Math.max(1, p))
  if (next === current.value) return
  emit('update:modelValue', next)
  emit('change', next)
}

function onMore(type) {
  go(type === 'prev-more' ? current.value - 5 : current.value + 5)
}
</script>

<template>
  <nav class="nd-pagination" aria-label="pagination">
    <span v-if="showTotal" class="nd-pagination__total">
      共 {{ total }} 条 · PAGE {{ current }}/{{ pageCount }}
    </span>
    <button
      type="button"
      class="nd-pagination__btn nd-pagination__nav"
      :disabled="current <= 1"
      aria-label="prev page"
      @click="go(current - 1)"
    >
      <svg viewBox="0 0 8 12" width="7" height="10" aria-hidden="true">
        <path d="M6 1L1 6l5 5" stroke="currentColor" stroke-width="1.8" fill="none" />
      </svg>
    </button>
    <template v-for="p in pages" :key="p">
      <button
        v-if="typeof p === 'number'"
        type="button"
        class="nd-pagination__btn nd-pagination__page"
        :class="{ 'is-active': p === current }"
        :aria-current="p === current ? 'page' : undefined"
        @click="go(p)"
      >
        {{ p }}
      </button>
      <button
        v-else
        type="button"
        class="nd-pagination__btn nd-pagination__more"
        aria-label="more pages"
        @click="onMore(p)"
      >
        ···
      </button>
    </template>
    <button
      type="button"
      class="nd-pagination__btn nd-pagination__nav"
      :disabled="current >= pageCount"
      aria-label="next page"
      @click="go(current + 1)"
    >
      <svg viewBox="0 0 8 12" width="7" height="10" aria-hidden="true">
        <path d="M2 1l5 5-5 5" stroke="currentColor" stroke-width="1.8" fill="none" />
      </svg>
    </button>
  </nav>
</template>

<style scoped>
.nd-pagination {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--nd-font);
}

.nd-pagination__total {
  margin-right: 10px;
  color: var(--nd-text-3);
  font-size: 11px;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.nd-pagination__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 30px;
  height: 30px;
  padding: 0 6px;
  background: rgba(2, 6, 14, 0.6);
  border: 1px solid var(--nd-line);
  color: var(--nd-text-2);
  font-family: var(--nd-font);
  font-size: 12px;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 4px) 0,
    100% 4px,
    100% 100%,
    4px 100%,
    0 calc(100% - 4px)
  );
}

.nd-pagination__btn:hover:not(:disabled):not(.is-active) {
  border-color: var(--nd-cyan);
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.08);
}

.nd-pagination__btn.is-active {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.16);
  color: var(--nd-cyan);
  font-weight: 700;
  box-shadow: inset 0 0 12px rgba(0, 240, 255, 0.25);
}

.nd-pagination__btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.nd-pagination__more {
  border-color: transparent;
  background: transparent;
  letter-spacing: 0.05em;
}
.nd-pagination__more:hover {
  border-color: var(--nd-line);
}
</style>
