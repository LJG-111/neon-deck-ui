<script setup>
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  reactive,
  ref,
  watch,
} from 'vue'
import {
  computePosition,
  nextZIndex,
  useClickOutside,
  useEscape,
} from '../../utils'
import NdIcon from '../icon/Icon.vue'

defineOptions({ name: 'NdDatePicker', inheritAttrs: false })

const FORMAT_MAP = {
  date: 'YYYY-MM-DD',
  datetime: 'YYYY-MM-DD HH:mm:ss',
  month: 'YYYY-MM',
  year: 'YYYY',
}
const WEEKS = ['日', '一', '二', '三', '四', '五', '六']

const props = defineProps({
  /** 日期字符串，格式由 format 决定，配合 v-model 使用 */
  modelValue: { type: String, default: '' },
  /** date | datetime | month | year */
  type: { type: String, default: 'date' },
  /** 值格式，留空时按 type 自动取 YYYY-MM-DD / YYYY-MM-DD HH:mm:ss / YYYY-MM / YYYY */
  format: { type: String, default: '' },
  placeholder: { type: String, default: '请选择日期' },
  disabled: Boolean,
  clearable: Boolean,
  /** 判断日期是否禁用，返回 true 表示不可选（仅对日期面板生效） */
  disabledDate: { type: Function, default: null },
  /**
   * 快捷选项，不传时使用内置默认项，传 [] 可隐藏
   * 每项 { label, value }，value 可为 Date / 时间戳 / 符合 format 的字符串 / 返回它们的函数
   */
  shortcuts: { type: Array, default: null },
  /** sm | md | lg */
  size: { type: String, default: 'md' },
})

const emit = defineEmits(['update:modelValue', 'change', 'clear', 'visible-change'])
const formItem = inject('ndFormItem', null)

const rootRef = ref(null)
const panelRef = ref(null)
const open = ref(false)
const mode = ref('day')
const view = reactive({ year: 0, month: 0 })
const temp = ref(new Date())
const time = reactive({ hour: 0, minute: 0, second: 0 })
const panelStyle = ref({
  left: '-9999px',
  top: '-9999px',
  minWidth: '0px',
  zIndex: 2100,
})

const isError = computed(() => formItem?.validateState?.value === 'error')
const fmt = computed(() => props.format || FORMAT_MAP[props.type] || 'YYYY-MM-DD')
const isDateTime = computed(() => props.type === 'datetime')

const defaultShortcuts = computed(() => {
  const startOfDay = (offset = 0) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    d.setHours(0, 0, 0, 0)
    return d
  }
  if (props.type === 'datetime') {
    return [
      { label: '此刻', value: () => new Date() },
      { label: '1 小时前', value: () => new Date(Date.now() - 3600 * 1000) },
      { label: '今天 0 点', value: () => startOfDay(0) },
      { label: '昨天 0 点', value: () => startOfDay(-1) },
    ]
  }
  if (props.type === 'month') {
    const monthStart = (offset) => {
      const d = new Date()
      d.setDate(1)
      d.setMonth(d.getMonth() + offset)
      d.setHours(0, 0, 0, 0)
      return d
    }
    return [
      { label: '本月', value: () => monthStart(0) },
      { label: '上月', value: () => monthStart(-1) },
    ]
  }
  if (props.type === 'year') {
    return [
      { label: '今年', value: () => new Date(new Date().getFullYear(), 0, 1) },
      { label: '去年', value: () => new Date(new Date().getFullYear() - 1, 0, 1) },
    ]
  }
  return [
    { label: '今天', value: () => new Date() },
    { label: '昨天', value: () => startOfDay(-1) },
    { label: '7 天前', value: () => startOfDay(-7) },
  ]
})

const visibleShortcuts = computed(() =>
  props.shortcuts === null ? defaultShortcuts.value : props.shortcuts,
)

const pad = (n) => String(n).padStart(2, '0')

function formatDate(d, f) {
  return f
    .replace('YYYY', d.getFullYear())
    .replace('MM', pad(d.getMonth() + 1))
    .replace('DD', pad(d.getDate()))
    .replace('HH', pad(d.getHours()))
    .replace('mm', pad(d.getMinutes()))
    .replace('ss', pad(d.getSeconds()))
}

function parseDate(str) {
  if (!str) return null
  const order = []
  const pattern = fmt.value.replace(/YYYY|MM|DD|HH|mm|ss/g, (t) => {
    order.push(t)
    return '(\\d{1,4})'
  })
  const m = new RegExp(`^${pattern}$`).exec(String(str).trim())
  if (!m) return null
  const v = {}
  order.forEach((t, i) => {
    v[t] = Number(m[i + 1])
  })
  if (v.YYYY === undefined) return null
  const d = new Date(
    v.YYYY,
    (v.MM || 1) - 1,
    v.DD || 1,
    v.HH || 0,
    v.mm || 0,
    v.ss || 0,
  )
  return Number.isNaN(d.getTime()) ? null : d
}

const selected = computed(() => parseDate(props.modelValue))
const selectedKey = computed(() =>
  selected.value ? formatDate(selected.value, 'YYYY-MM-DD') : '',
)
const todayKey = formatDate(new Date(), 'YYYY-MM-DD')

const days = computed(() => {
  const start = new Date(view.year, view.month, 1).getDay()
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(view.year, view.month, 1 - start + i)
    return {
      date,
      inMonth: date.getMonth() === view.month,
      key: formatDate(date, 'YYYY-MM-DD'),
      disabled: props.disabledDate ? props.disabledDate(date) === true : false,
    }
  })
})

const decade = computed(() => Math.floor(view.year / 10) * 10)
const years = computed(() =>
  Array.from({ length: 12 }, (_, i) => ({
    year: decade.value - 1 + i,
    inRange: i >= 1 && i <= 10,
  })),
)

function updatePosition() {
  if (!rootRef.value || !panelRef.value) return
  const { left, top } = computePosition(rootRef.value, panelRef.value, 'bottom-start', 4)
  panelStyle.value = {
    left: `${left}px`,
    top: `${top}px`,
    minWidth: `${rootRef.value.offsetWidth}px`,
    zIndex: panelStyle.value.zIndex,
  }
}

function syncScroll(on) {
  const fn = on ? 'addEventListener' : 'removeEventListener'
  window[fn]('scroll', updatePosition, true)
  window[fn]('resize', updatePosition)
}

async function openPanel() {
  if (props.disabled || open.value) return
  const base = selected.value || new Date()
  view.year = base.getFullYear()
  view.month = base.getMonth()
  temp.value = new Date(base)
  time.hour = base.getHours()
  time.minute = base.getMinutes()
  time.second = base.getSeconds()
  mode.value = props.type === 'year' ? 'year' : props.type === 'month' ? 'month' : 'day'
  panelStyle.value.zIndex = nextZIndex()
  open.value = true
  emit('visible-change', true)
  await nextTick()
  updatePosition()
  syncScroll(true)
}

function closePanel() {
  if (!open.value) return
  open.value = false
  emit('visible-change', false)
  syncScroll(false)
}

function emitValue(v) {
  emit('update:modelValue', v)
  emit('change', v)
  formItem?.onFieldChange?.()
  formItem?.onFieldBlur?.()
}

function nav(delta, small) {
  if (mode.value === 'year') view.year += delta * 10
  else if (mode.value === 'month') view.year += delta
  else if (small) {
    const d = new Date(view.year, view.month + delta, 1)
    view.year = d.getFullYear()
    view.month = d.getMonth()
  } else view.year += delta
}

function goMonth(m) {
  view.month = m
  if (props.type === 'month') {
    const d = new Date(view.year, m, 1)
    emitValue(formatDate(d, fmt.value))
    closePanel()
    return
  }
  mode.value = 'day'
}

function goYear(y) {
  view.year = y
  if (props.type === 'year') {
    emitValue(formatDate(new Date(y, 0, 1), fmt.value))
    closePanel()
    return
  }
  mode.value = props.type === 'month' ? 'month' : 'day'
}

function pickDay(cell) {
  if (cell.disabled) return
  if (isDateTime.value) {
    temp.value = new Date(cell.date)
    return
  }
  emitValue(formatDate(cell.date, fmt.value))
  closePanel()
}

function setNow() {
  const now = new Date()
  time.hour = now.getHours()
  time.minute = now.getMinutes()
  time.second = now.getSeconds()
  temp.value = now
  view.year = now.getFullYear()
  view.month = now.getMonth()
}

function confirm() {
  const d = new Date(temp.value)
  d.setHours(time.hour, time.minute, time.second, 0)
  emitValue(formatDate(d, fmt.value))
  closePanel()
}

function clear() {
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
  formItem?.onFieldChange?.()
}

function resolveShortcut(item) {
  const raw = typeof item?.value === 'function' ? item.value() : item?.value
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return { date: raw, text: formatDate(raw, fmt.value) }
  }
  if (typeof raw === 'number' && !Number.isNaN(raw)) {
    const d = new Date(raw)
    return { date: d, text: formatDate(d, fmt.value) }
  }
  if (typeof raw === 'string') {
    const d = parseDate(raw)
    return d ? { date: d, text: formatDate(d, fmt.value) } : { date: null, text: raw }
  }
  return { date: null, text: '' }
}

function pickShortcut(item) {
  if (item?.disabled) return
  const { date, text } = resolveShortcut(item)
  if (text === '') return
  if (date && props.disabledDate && props.disabledDate(date) === true) return
  emitValue(text)
  closePanel()
}

const hourOptions = Array.from({ length: 24 }, (_, i) => i)
const secondOptions = Array.from({ length: 60 }, (_, i) => i)

useClickOutside([rootRef, panelRef], closePanel, open)
useEscape(closePanel, open)

watch(
  () => props.disabled,
  (v) => {
    if (v) closePanel()
  },
)

onBeforeUnmount(() => syncScroll(false))
</script>

<template>
  <div
    ref="rootRef"
    v-bind="$attrs"
    class="nd-date-picker"
    :class="[
      `nd-date-picker--${size}`,
      { 'is-open': open, 'is-disabled': disabled, 'is-error': isError },
    ]"
    @click="openPanel"
  >
    <span :class="modelValue ? 'nd-date-picker__text' : 'nd-date-picker__placeholder'">
      {{ modelValue || placeholder }}
    </span>
    <span
      v-if="clearable && modelValue && !disabled"
      class="nd-date-picker__clear"
      @click.stop="clear"
    >
      <nd-icon name="close" :size="12" />
    </span>
    <nd-icon class="nd-date-picker__icon" name="calendar" :size="14" />
  </div>

  <Teleport to="body">
    <Transition name="nd-pop">
      <div
        v-if="open"
        ref="panelRef"
        class="nd-date-picker__panel"
        :style="panelStyle"
        @click.stop
      >
        <div class="nd-date-picker__body">
          <div v-if="visibleShortcuts.length" class="nd-date-picker__shortcuts nd-scroll">
            <button
              v-for="(item, i) in visibleShortcuts"
              :key="i"
              type="button"
              class="nd-date-picker__shortcut"
              :class="{ 'is-disabled': item.disabled }"
              :disabled="item.disabled"
              @click="pickShortcut(item)"
            >
              {{ item.label }}
            </button>
          </div>
          <div class="nd-date-picker__main">
        <div class="nd-date-picker__head">
          <button type="button" class="nd-date-picker__nav" @click="nav(-1)">
            <nd-icon name="chevrons-left" :size="12" />
          </button>
          <button
            v-if="mode === 'day'"
            type="button"
            class="nd-date-picker__nav"
            @click="nav(-1, true)"
          >
            <nd-icon name="chevron-left" :size="12" />
          </button>
          <span class="nd-date-picker__label">
            <button type="button" class="nd-date-picker__label-btn" @click="mode = 'year'">
              {{ mode === 'year' ? `${decade} - ${decade + 9}` : `${view.year}年` }}
            </button>
            <button
              v-if="mode === 'day'"
              type="button"
              class="nd-date-picker__label-btn"
              @click="mode = 'month'"
            >
              {{ view.month + 1 }}月
            </button>
          </span>
          <button
            v-if="mode === 'day'"
            type="button"
            class="nd-date-picker__nav"
            @click="nav(1, true)"
          >
            <nd-icon name="chevron-right" :size="12" />
          </button>
          <button type="button" class="nd-date-picker__nav" @click="nav(1)">
            <nd-icon name="chevrons-right" :size="12" />
          </button>
        </div>

        <template v-if="mode === 'day'">
          <div class="nd-date-picker__weeks">
            <span v-for="w in WEEKS" :key="w">{{ w }}</span>
          </div>
          <div class="nd-date-picker__days">
            <button
              v-for="cell in days"
              :key="cell.key"
              type="button"
              class="nd-date-picker__day"
              :class="{
                'is-out': !cell.inMonth,
                'is-today': cell.key === todayKey,
                'is-selected': isDateTime
                  ? cell.key === formatDate(temp, 'YYYY-MM-DD')
                  : cell.key === selectedKey,
                'is-disabled': cell.disabled,
              }"
              :disabled="cell.disabled"
              @click="pickDay(cell)"
            >
              {{ cell.date.getDate() }}
            </button>
          </div>
        </template>

        <div v-else-if="mode === 'month'" class="nd-date-picker__months">
          <button
            v-for="m in 12"
            :key="m"
            type="button"
            class="nd-date-picker__month"
            :class="{
              'is-selected':
                selected && selected.getFullYear() === view.year && selected.getMonth() === m - 1,
            }"
            @click="goMonth(m - 1)"
          >
            {{ m }}月
          </button>
        </div>

        <div v-else class="nd-date-picker__months">
          <button
            v-for="y in years"
            :key="y.year"
            type="button"
            class="nd-date-picker__month"
            :class="{ 'is-out': !y.inRange, 'is-selected': selected?.getFullYear() === y.year }"
            @click="goYear(y.year)"
          >
            {{ y.year }}
          </button>
        </div>

        <div v-if="isDateTime" class="nd-date-picker__time">
          <select v-model.number="time.hour" class="nd-date-picker__select">
            <option v-for="h in hourOptions" :key="h" :value="h">{{ pad(h) }}</option>
          </select>
          <span>:</span>
          <select v-model.number="time.minute" class="nd-date-picker__select">
            <option v-for="m in secondOptions" :key="m" :value="m">{{ pad(m) }}</option>
          </select>
          <span>:</span>
          <select v-model.number="time.second" class="nd-date-picker__select">
            <option v-for="s in secondOptions" :key="s" :value="s">{{ pad(s) }}</option>
          </select>
          <span class="nd-date-picker__time-actions">
            <button type="button" class="nd-date-picker__btn" @click="setNow">此刻</button>
            <button type="button" class="nd-date-picker__btn is-primary" @click="confirm">
              确定
            </button>
          </span>
        </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.nd-date-picker {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: var(--nd-control-h);
  padding: 0 10px;
  background: rgba(2, 6, 14, 0.72);
  border: 1px solid var(--nd-line);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
  transition: var(--nd-transition);
  clip-path: polygon(
    0 0,
    calc(100% - 6px) 0,
    100% 6px,
    100% 100%,
    6px 100%,
    0 calc(100% - 6px)
  );
}
.nd-date-picker:hover:not(.is-disabled) {
  border-color: rgba(0, 240, 255, 0.45);
}
.nd-date-picker.is-open {
  border-color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: inset 0 0 18px rgba(0, 240, 255, 0.14);
}
.nd-date-picker.is-error {
  border-color: rgba(var(--nd-red-rgb), 0.8);
}
.nd-date-picker.is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.nd-date-picker--sm {
  min-height: var(--nd-control-h-sm);
  font-size: 12px;
  padding: 0 8px;
}
.nd-date-picker--lg {
  min-height: var(--nd-control-h-lg);
  font-size: 14px;
  padding: 0 14px;
}
.nd-date-picker__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.nd-date-picker__placeholder {
  flex: 1;
  color: var(--nd-text-3);
}
.nd-date-picker__clear,
.nd-date-picker__icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  color: var(--nd-text-3);
  transition: var(--nd-transition);
}
.nd-date-picker__clear:hover {
  color: var(--nd-red);
}

.nd-date-picker__panel {
  position: fixed;
  z-index: var(--nd-z-popup);
  min-width: 272px;
  padding: 10px;
  background: var(--nd-panel);
  border: 1px solid rgba(0, 240, 255, 0.4);
  color: var(--nd-text);
  font-family: var(--nd-font);
  font-size: 12px;
  user-select: none;
  filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.6))
    drop-shadow(0 0 12px rgba(0, 240, 255, 0.16));
  clip-path: polygon(
    0 0,
    calc(100% - 8px) 0,
    100% 8px,
    100% 100%,
    8px 100%,
    0 calc(100% - 8px)
  );
}

.nd-date-picker__body {
  display: flex;
  gap: 10px;
}
.nd-date-picker__main {
  flex: 1;
  min-width: 0;
}
.nd-date-picker__shortcuts {
  display: flex;
  flex-direction: column;
  gap: 2px;
  width: 88px;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 8px;
  border-right: 1px dashed var(--nd-line-soft);
}
.nd-date-picker__shortcut {
  padding: 6px 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--nd-text-2);
  font-family: inherit;
  font-size: 12px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-date-picker__shortcut:hover:not(:disabled) {
  color: var(--nd-cyan);
  background: rgba(0, 240, 255, 0.12);
  border-color: rgba(0, 240, 255, 0.35);
}
.nd-date-picker__shortcut.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.nd-date-picker__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  margin-bottom: 6px;
  padding: 2px 2px 8px;
  border-bottom: 1px dashed var(--nd-line-soft);
}
.nd-date-picker__nav,
.nd-date-picker__label-btn,
.nd-date-picker__btn {
  padding: 3px 7px;
  border: none;
  background: transparent;
  color: var(--nd-text-2);
  font-family: inherit;
  font-size: inherit;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-date-picker__nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--nd-cyan);
  line-height: 1;
}
.nd-date-picker__nav:hover,
.nd-date-picker__label-btn:hover {
  color: #ffffff;
  background: rgba(0, 240, 255, 0.14);
}
.nd-date-picker__label {
  flex: 1;
  display: flex;
  justify-content: center;
  gap: 2px;
}
.nd-date-picker__label-btn {
  color: var(--nd-text);
  font-weight: 600;
  letter-spacing: 0.08em;
}

.nd-date-picker__weeks {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  color: var(--nd-text-3);
  font-size: 10px;
  letter-spacing: 0.1em;
  padding: 4px 0 2px;
}
.nd-date-picker__days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}
.nd-date-picker__day,
.nd-date-picker__month {
  padding: 0;
  border: 1px solid transparent;
  background: transparent;
  color: var(--nd-text);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: var(--nd-transition);
}
.nd-date-picker__day {
  width: 34px;
  height: 30px;
}
.nd-date-picker__day:hover:not(.is-disabled),
.nd-date-picker__month:hover {
  border-color: var(--nd-cyan);
  color: var(--nd-cyan);
}
.nd-date-picker__day.is-out {
  color: var(--nd-text-3);
  opacity: 0.55;
}
.nd-date-picker__day.is-today::after {
  content: '';
  display: block;
  width: 3px;
  height: 3px;
  margin: 1px auto 0;
  background: var(--nd-magenta);
}
.nd-date-picker__day.is-selected,
.nd-date-picker__month.is-selected {
  color: var(--nd-text-inverse);
  background: var(--nd-cyan);
  border-color: var(--nd-cyan);
  box-shadow: 0 0 10px rgba(0, 240, 255, 0.5);
}
.nd-date-picker__day.is-disabled {
  color: var(--nd-text-3);
  cursor: not-allowed;
  text-decoration: line-through;
}

.nd-date-picker__months {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 6px 0;
}
.nd-date-picker__month {
  height: 36px;
}
.nd-date-picker__month.is-out {
  color: var(--nd-text-3);
  opacity: 0.55;
}

.nd-date-picker__time {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--nd-line-soft);
  color: var(--nd-text-3);
}
.nd-date-picker__select {
  padding: 3px 4px;
  background: rgba(2, 6, 14, 0.8);
  border: 1px solid var(--nd-line);
  color: var(--nd-cyan);
  font-family: inherit;
  font-size: 12px;
  outline: none;
}
.nd-date-picker__select:focus {
  border-color: var(--nd-cyan);
}
.nd-date-picker__time-actions {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}
.nd-date-picker__btn {
  border: 1px solid rgba(0, 240, 255, 0.35);
  color: var(--nd-cyan);
}
.nd-date-picker__btn:hover {
  color: #ffffff;
  background: rgba(0, 240, 255, 0.14);
}
.nd-date-picker__btn.is-primary {
  color: var(--nd-text-inverse);
  background: var(--nd-cyan);
  font-weight: 700;
}
.nd-date-picker__btn.is-primary:hover {
  background: #5ff6ff;
}
</style>
