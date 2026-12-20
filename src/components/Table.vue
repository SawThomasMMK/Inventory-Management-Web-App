<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import DataState from './DataState.vue'
import Input from './Input.vue'
import StatusBadge from './StatusBadge.vue'

const props = defineProps({
  headers: Object,
  rows: Array,
  source: Object,
  title: String,
  statusFilter: Boolean,
  searchKeys: { type: Array, default: () => [] },
})
const route = useRoute()
const router = useRouter()
const search = ref('')
const pageSize = 10
const filters = ['processing', 'completed', 'cancelled']
const status = computed(() =>
  props.statusFilter && filters.includes(route.query.status) ? route.query.status : '',
)
const filtered = computed(() => {
  const needle = search.value.trim().toLowerCase()
  return (props.rows || props.source.data || []).filter((row) => {
    if (status.value && status.value !== row.status) return false
    return (
      !needle ||
      [...Object.keys(props.headers), 'id', 'image_url', 'order_number', ...props.searchKeys].some(
        (key) =>
          String(row[key] ?? '')
            .toLowerCase()
            .includes(needle),
      )
    )
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const requested = computed(() => Math.max(1, parseInt(route.query.page, 10) || 1))
const page = computed(() => Math.min(requested.value, pageCount.value))
const start = computed(() => (page.value - 1) * pageSize)
const visible = computed(() => filtered.value.slice(start.value, start.value + pageSize))
const frame = ref(null)
function navigate(number, filter = status.value) {
  router.replace({
    query: {
      ...route.query,
      page: number === 1 ? undefined : String(number),
      status: filter || undefined,
    },
  })
}
function changePage(number) {
  navigate(number)
  frame.value.scrollIntoView({ block: 'start' })
}
watch(search, () => {
  if (requested.value !== 1) navigate(1)
})
watch([() => props.source.loading, pageCount], () => {
  if (!props.source.loading && !props.source.failure && page.value !== requested.value)
    navigate(page.value)
})
function reset() {
  search.value = ''
  navigate(1, '')
  frame.value.querySelector('input').focus()
}
</script>

<template>
  <div ref="frame" class="panel table-panel" :aria-busy="source.loading">
    <div class="toolbar">
      <Input
        v-model="search"
        type="search"
        name="search"
        :label="'Search ' + title"
        :placeholder="'Search ' + title + '…'"
      />
      <Input
        v-if="statusFilter"
        type="select"
        label="Order status"
        name="filter"
        :model-value="status"
        @update:model-value="navigate(1, $event)"
      >
        <option value="">All statuses</option>
        <option v-for="option in filters" :key="option" :value="option">
          {{ option[0].toUpperCase() + option.slice(1) }}
        </option>
      </Input>
      <span class="count" role="status"
        >{{ filtered.length.toLocaleString('en-US') }}
        {{ filtered.length === 1 ? title.slice(0, -1) : title }}</span
      >
    </div>
    <DataState
      v-if="source.failure || !visible.length"
      :loading="source.loading"
      :failure="source.failure"
      :empty="'No ' + title + ' yet'"
      :filtered="!!(search || status)"
      @reset="reset"
      @retry="source.reload"
    />
    <template v-else>
      <div class="scroll" tabindex="0" role="region" :aria-label="title + ' table'">
        <table :aria-label="title">
          <thead>
            <tr>
              <th v-for="(label, key) in headers" :key="key" scope="col">{{ label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, i) in visible"
              :key="row.id ?? i"
              :style="{ '--delay': i * 0.025 + 's' }"
            >
              <td v-for="(label, key) in headers" :key="key" :data-label="label">
                <div>
                  <slot :name="'cell-' + key" :row="row" :value="row[key]">
                    <StatusBadge
                      v-if="key === 'status' || key === 'service_status'"
                      :value="row[key]"
                    />
                    <template v-else>{{ row[key] ?? '—' }}</template>
                  </slot>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer>
        <span role="status">{{
          source.loading
            ? 'Refreshing…'
            : start + 1 + '–' + (start + visible.length) + ' of ' + filtered.length
        }}</span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="icon-btn"
            aria-label="Previous page"
            :disabled="page === 1"
            @click="changePage(page - 1)"
          >
            <ChevronLeftIcon />
          </button>
          {{ page }} / {{ pageCount }}
          <button
            type="button"
            class="icon-btn"
            aria-label="Next page"
            :disabled="page === pageCount"
            @click="changePage(page + 1)"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </footer>
    </template>
  </div>
</template>

<style scoped>
.table-panel {
  overflow: hidden;
}
.toolbar,
footer {
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 20px var(--space-gutter);
  flex-wrap: wrap;
}
.toolbar .search {
  flex: 1;
  max-width: 370px;
  min-width: 160px;
}
.toolbar :deep(.field:not(.search) label) {
  position: absolute;
  clip-path: inset(50%);
  width: 1px;
  height: 1px;
}
.toolbar :deep(select) {
  padding-right: 24px;
}
.count,
footer {
  color: var(--color-muted);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.count {
  margin-left: auto;
}
.scroll {
  overflow: auto;
}
.scroll:focus-visible {
  outline-offset: -3px;
}
table {
  width: 100%;
  text-align: left;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
th,
td {
  padding: 16px clamp(10px, 1vw, 18px);
  border-block: 1px solid var(--color-line);
}
th {
  white-space: nowrap;
  background: var(--color-canvas);
  font-size: 13px;
  color: var(--color-muted);
  font-weight: 650;
}
tr {
  transition: background 0.2s;
}
tbody tr {
  animation: enter 0.38s var(--ease) var(--delay) backwards;
}
tbody tr:hover {
  background: #f8faff;
}
td {
  color: var(--color-muted);
  max-width: 370px;
  overflow-wrap: anywhere;
}
td > div {
  min-width: 75px;
}
td:first-child {
  font-weight: 650;
  color: var(--color-ink);
  min-width: 128px;
}
td:first-child,
th:first-child {
  padding-left: var(--space-gutter);
}
td:last-child,
th:last-child {
  padding-right: var(--space-gutter);
  text-align: right;
}
footer {
  justify-content: space-between;
  padding-block: 12px;
}
@media (max-width: 760px) {
  .toolbar .search {
    max-width: none;
    flex-basis: 100%;
  }
  .count {
    margin-left: 0;
  }
  table,
  tbody,
  tr,
  td {
    display: block;
  }
  thead {
    position: absolute;
    clip-path: inset(50%);
    height: 1px;
    width: 1px;
    overflow: hidden;
  }
  tbody tr {
    border-top: 1px solid var(--color-line);
    padding: 9px var(--space-gutter);
  }
  td,
  td:first-child,
  td:last-child {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding: 7px 0;
    border: none;
    text-align: right;
    max-width: none;
  }
  td:before {
    content: attr(data-label);
    font-size: 13px;
    font-weight: 500;
    flex-shrink: 0;
    color: var(--color-muted);
  }
  td:first-child {
    font-size: 16px;
  }
  footer {
    border-top: 1px solid var(--color-line);
    font-size: 13px;
    gap: 4px;
  }
}
</style>
