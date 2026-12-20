<script setup>
import { computed } from 'vue'
import { useLoader } from '@/composables/useRecords'
import { list } from '@/api/apiClient'
import { person, money, dateLabel } from '@/format'
import Table from '@/components/Table.vue'
import PageHeader from '@/components/PageHeader.vue'
const source = useLoader((signal) => list('history', signal))
const headers = {
  order_number: 'Order ID',
  customer_name: 'Customer',
  address: 'Address',
  product: 'Products',
  personnel: 'Setup personnel',
  service_date: 'Order date',
  status: 'Status',
  amount: 'Amount',
}
const rows = computed(() =>
  (source.data || []).map((item) => ({ ...item, personnel: person(item.handled_by_employee) })),
)
const stats = computed(() => [
  ['Total orders', rows.value.length],
  ['With setup service', rows.value.filter((row) => row.handled_by_employee).length],
  ['Completed orders', rows.value.filter((row) => row.status === 'completed').length],
])
</script>
<template>
  <PageHeader
    title="Order history"
    subtitle="Review previous orders, service assignments, and amounts."
  />
  <div class="summary">
    <div class="panel" v-for="[label, value] in stats" :key="label">
      <p class="muted">{{ label }}</p>
      <strong>{{ source.data ? value.toLocaleString('en-US') : '—' }}</strong>
    </div>
  </div>
  <Table title="orders" :source="source" :headers="headers" :rows="rows" status-filter>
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
.summary .panel {
  padding: clamp(11px, 1.65vw, 24px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  font-size: clamp(12px, 1.4vw, 15px);
}
.summary strong {
  font-size: clamp(22px, 2.5vw, 30px);
  margin-top: 5px;
  overflow-wrap: anywhere;
}
</style>
