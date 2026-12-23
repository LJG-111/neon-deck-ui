<script setup>
defineOptions({ name: 'NdTable' })

const props = defineProps({
  columns: { type: Array, default: () => [] },
  data: { type: Array, default: () => [] },
  loading: Boolean,
  stripe: Boolean,
  bordered: Boolean,
  /** sm | md */
  size: { type: String, default: 'md' },
  emptyText: { type: String, default: '// NO DATA' },
  rowKey: { type: [String, Function], default: '' },
})

const emit = defineEmits(['row-click'])

const CellRender = (p) => p.render(p.row, p.index)

function getRowKey(row, index) {
  if (typeof props.rowKey === 'function') return props.rowKey(row)
  if (props.rowKey) return row[props.rowKey]
  return index
}

function colStyle(col) {
  return {
    width: col.width ? (typeof col.width === 'number' ? `${col.width}px` : col.width) : undefined,
    minWidth: col.minWidth
      ? typeof col.minWidth === 'number'
        ? `${col.minWidth}px`
        : col.minWidth
      : undefined,
  }
}

function formatValue(v) {
  if (v === null || v === undefined || v === '') return '—'
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'
  return v
}
</script>

<template>
  <div
    class="nd-table"
    :class="[
      `nd-table--${size}`,
      { 'is-striped': stripe, 'is-bordered': bordered },
    ]"
  >
    <div class="nd-table__scroll nd-scroll">
      <table class="nd-table__inner">
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="colStyle(col)"
              :class="`is-${col.align || 'left'}`"
            >
              {{ col.title }}
            </th>
          </tr>
        </thead>
        <tbody v-if="!loading">
          <tr
            v-for="(row, rowIndex) in data"
            :key="getRowKey(row, rowIndex)"
            @click="emit('row-click', row, rowIndex)"
          >
            <td
              v-for="col in columns"
              :key="col.key"
              :style="colStyle(col)"
              :class="`is-${col.align || 'left'}`"
            >
              <slot
                :name="`cell-${col.key}`"
                :row="row"
                :column="col"
                :value="row[col.key]"
                :index="rowIndex"
              >
                <CellRender
                  v-if="col.render"
                  :render="col.render"
                  :row="row"
                  :index="rowIndex"
                />
                <template v-else>{{ formatValue(row[col.key]) }}</template>
              </slot>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="loading" class="nd-table__loading">
        <span class="nd-table__spinner" />
        <span>LOADING...</span>
      </div>
      <div v-else-if="!data.length" class="nd-table__empty">
        <slot name="empty">{{ emptyText }}</slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nd-table {
  position: relative;
  width: 100%;
  background: rgba(10, 16, 32, 0.72);
  border: 1px solid var(--nd-line);
  color: var(--nd-text);
  font-family: var(--nd-font);
  clip-path: polygon(
    0 0,
    calc(100% - 10px) 0,
    100% 10px,
    100% 100%,
    10px 100%,
    0 calc(100% - 10px)
  );
}

.nd-table__scroll {
  position: relative;
  overflow-x: auto;
}

.nd-table__inner {
  width: 100%;
  border-collapse: collapse;
  table-layout: auto;
}

.nd-table__inner th {
  padding: 11px 14px;
  background: rgba(0, 240, 255, 0.06);
  border-bottom: 1px solid rgba(0, 240, 255, 0.32);
  color: var(--nd-text-2);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  text-align: left;
}

.nd-table__inner td {
  padding: 11px 14px;
  border-bottom: 1px dashed var(--nd-line-soft);
  color: var(--nd-text);
  font-size: 12.5px;
  line-height: 1.5;
  vertical-align: middle;
}

.nd-table__inner tbody tr:last-child td {
  border-bottom: none;
}

.nd-table__inner tbody tr {
  transition: background var(--nd-transition);
}
.nd-table__inner tbody tr:hover {
  background: rgba(0, 240, 255, 0.07);
}

.nd-table.is-striped .nd-table__inner tbody tr:nth-child(even) {
  background: rgba(0, 240, 255, 0.025);
}
.nd-table.is-striped .nd-table__inner tbody tr:nth-child(even):hover {
  background: rgba(0, 240, 255, 0.08);
}

.nd-table.is-bordered .nd-table__inner th,
.nd-table.is-bordered .nd-table__inner td {
  border-right: 1px solid var(--nd-line-soft);
}
.nd-table.is-bordered .nd-table__inner th:last-child,
.nd-table.is-bordered .nd-table__inner td:last-child {
  border-right: none;
}

.is-center {
  text-align: center !important;
}
.is-right {
  text-align: right !important;
}

.nd-table--sm .nd-table__inner th,
.nd-table--sm .nd-table__inner td {
  padding: 7px 10px;
  font-size: 11.5px;
}

.nd-table__loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(5, 7, 13, 0.72);
  color: var(--nd-cyan);
  font-size: 11px;
  letter-spacing: 0.18em;
}

.nd-table__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(0, 240, 255, 0.25);
  border-top-color: var(--nd-cyan);
  border-radius: 50%;
  animation: nd-table-spin 0.7s linear infinite;
}

.nd-table__empty {
  padding: 22px 12px;
  text-align: center;
  color: var(--nd-text-3);
  font-size: 11px;
  letter-spacing: 0.16em;
}

@keyframes nd-table-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
