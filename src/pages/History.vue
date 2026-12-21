<script setup>
import { computed } from 'vue'
import {
  CheckBadgeIcon,
  ClipboardDocumentListIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/vue/24/outline'
import { useLoader } from '@/composables/useRecords'
import { list } from '@/api/apiClient'
import { person, money, dateLabel } from '@/format'
import Table from '@/components/Table.vue'
import PageHeader from '@/components/PageHeader.vue'
const source = useLoader((signal) => list('history', signal))
const headers = {
  activity: 'Activity',
  name: 'Name',
  created_at: 'Added',
  order_number: 'Order ID',
  address: 'Address',
  product: 'Products',
  personnel: 'Setup personnel',
  service_date: 'Order date',
  status: 'Status',
  amount: 'Amount',
}
const rows = computed(() =>
  (source.data || []).map((item) => ({
    ...item,
    service_date: item.order_number ? (item.order?.order_date || item.service_date) : null,
    name: item.subject || item.customer_name,
    personnel: person(item.handled_by || item.handled_by_employee),
  })),
)
const orders = computed(() => {
  const unique = new Map()
  for (const row of rows.value) {
    if (!row.order_number) continue
    const key = row.order?.id ?? row.order_number
    if (!unique.has(key)) unique.set(key, row)
  }
  return [...unique.values()]
})
const stats = computed(() => [
  ['Total orders', orders.value.length, ClipboardDocumentListIcon, 'orders'],
  [
    'With setup service',
    orders.value.filter(
      (row) => row.order?.service_required || row.handled_by || row.handled_by_employee,
    ).length,
    WrenchScrewdriverIcon,
    'service',
  ],
  [
    'Completed orders',
    orders.value.filter((row) => row.status === 'completed').length,
    CheckBadgeIcon,
    'completed',
  ],
])
</script>
<template>
  <PageHeader
    title="History"
    subtitle="Review new orders, customers, products, employees, and service teams."
  />
  <section class="summary" aria-label="Order history totals">
    <article
      class="panel metric"
      v-for="([label, value, icon, kind], index) in stats"
      :key="label"
      :class="[kind, { featured: index === 0 }]"
      :style="{ '--delay': index * 90 + 'ms' }"
    >
      <span><component :is="icon" aria-hidden="true" />{{ label }}</span>
      <strong>{{ source.data ? value.toLocaleString('en-US') : '—' }}</strong>
    </article>
  </section>
  <Table title="events" :source="source" :headers="headers" :rows="rows" status-filter>
    <template #cell-created_at="{ value }">{{ dateLabel(value) }}</template>
    <template #cell-amount="{ value }">{{ money(value) }}</template>
    <template #cell-service_date="{ value }">{{ dateLabel(value) }}</template>
  </Table>
</template>
<style scoped>
.summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(8px, 1.5vw, 20px);
  margin-bottom: 24px;
}
.metric {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 19px;
  padding: var(--space-gutter);
  animation: enter 0.48s var(--ease) var(--delay) backwards;
  transition:
    transform 0.22s var(--ease),
    box-shadow 0.22s var(--ease);
}
.metric:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 22px #14274a12;
}
.metric span {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-muted);
}
.metric svg {
  width: 38px;
  height: 38px;
  padding: 8px;
  border-radius: 12px;
  background: var(--color-tint);
  color: var(--color-primary);
  animation: icon-pop 0.45s var(--ease) calc(var(--delay) + 100ms) both;
}
.metric.featured {
  background: linear-gradient(120deg, var(--color-hover), var(--color-primary) 65%, #467aff);
  color: white;
  border-color: transparent;
}
.metric.featured span,
.metric.featured svg {
  color: white;
}
.metric.featured svg {
  background: #ffffff26;
}
.metric.service svg {
  color: var(--color-warning);
  background: #fff1de;
}
.metric.completed svg {
  color: var(--color-success);
  background: #dcf8ed;
}
.metric strong {
  font: 800 clamp(24px, 2.15vw, 36px)/1.15 var(--font-display);
  letter-spacing: -0.04em;
}
@keyframes icon-pop {
  from {
    opacity: 0;
    transform: scale(0.65) rotate(-12deg);
  }
  70% {
    transform: scale(1.08) rotate(3deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0);
  }
}
@media (max-width: 820px) {
  .summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 700px) {
  .metric {
    padding: 14px;
    gap: 14px;
  }
  .metric span {
    font-size: 13px;
    gap: 6px;
  }
  .metric svg {
    width: 26px;
    height: 26px;
    padding: 5px;
    border-radius: 8px;
  }
}
</style>
