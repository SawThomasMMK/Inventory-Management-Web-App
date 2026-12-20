<script setup>
import { computed } from 'vue'
import { PlusIcon, TrashIcon } from '@heroicons/vue/24/outline'
import { useRecords } from '@/composables/useRecords'
import { money, person, dateLabel } from '@/format'
import PageHeader from '@/components/PageHeader.vue'
import Table from '@/components/Table.vue'
import Input from '@/components/Input.vue'
import RecordDialog from '@/components/RecordDialog.vue'
import RowActions from '@/components/RowActions.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const orders = useRecords('orders', 'Order', [
  'customers',
  'products',
  'service-teams',
  'employees',
])
const headers = {
  id: 'Order',
  customer_name: 'Customer',
  products: 'Products',
  total_amount: 'Total',
  status: 'Status',
  service_status: 'Service',
  actions: 'Actions',
}
const rows = computed(() =>
  (orders.source.data || []).map((order) => ({
    ...order,
    customer_name: order.customer?.name || order.customer_name,
    products: order.items?.map((item) => item.product?.name).join(', '),
    service_team: order.service_team?.name,
    handled_by: person(order.handled_by),
  })),
)
const form = computed(() => orders.form)
const total = computed(() =>
  form.value.items.reduce((sum, item) => sum + Number(item.unit_price) * Number(item.quantity), 0),
)
const options = computed(() => orders.options.data)
function newItem() {
  return { product_id: '', quantity: 1, unit_price: null }
}
function edit(order = {}) {
  const items = order.items?.map((item) => ({
    product_id: item.product_id ?? item.product?.id,
    quantity: item.quantity,
    unit_price: Number(item.unit_price),
  }))
  orders.edit(
    {
      order_number: order.order_number ?? '',
      order_date: order.order_date?.split('T')[0] || '',
      customer_id: order.customer?.id ?? order.customer_id ?? '',
      order_by: order.order_by ?? '',
      status: order.status || 'processing',
      items: items?.length ? items : [newItem()],
      service_required: !!order.service_required,
      service_status: order.service_required ? order.service_status : 'pending',
      service_team_id: order.service_team?.id ?? order.service_team_id ?? null,
      handled_by_employee_id: order.handled_by?.id ?? order.handled_by_employee_id ?? null,
      notes: order.notes ?? '',
    },
    order.id,
    {
      body: (values) => ({
        ...values,
        service_status: values.service_required ? values.service_status : 'not_required',
      }),
    },
  )
}
function selectCustomer(id) {
  form.value.order_by = options.value.customers.find((c) => c.id === id)?.name || ''
}
function selectProduct(item, id) {
  const product = options.value.products.find((p) => p.id === id)
  if (product) item.unit_price = Number(product.price)
}
</script>
<template>
  <PageHeader
    title="Orders"
    subtitle="Track customer orders and coordinate service assignments."
    add="Add order"
    :disabled="orders.opening"
    @add="edit()"
  />
  <p v-if="orders.opening" role="status" class="muted mb-4">Loading order…</p>
  <p v-if="orders.readError" role="alert" class="error-text mb-4">{{ orders.readError.message }}</p>
  <Table
    :headers="headers"
    :source="orders.source"
    :rows="rows"
    title="orders"
    status-filter
    :search-keys="['order_date', 'service_team', 'handled_by']"
  >
    <template #cell-id="{ row }"
      >{{ row.order_number || '#' + row.id
      }}<small>{{ dateLabel(row.order_date) }}</small></template
    >
    <template #cell-service_status="{ row, value }">
      <StatusBadge :value="value" />
      <small v-if="row.service_team || row.handled_by !== '—'"
        >{{ row.service_team }} · {{ row.handled_by }}</small
      >
    </template>
    <template #cell-total_amount="{ value }">{{ money(value) }}</template>
    <template #cell-actions="{ row }">
      <RowActions
        :name="row.order_number || row.id"
        :disabled="orders.opening"
        @edit="orders.loadDetail(row.id, edit)"
        @delete="orders.remove(row, row.order_number || 'Order #' + row.id)"
      />
    </template>
  </Table>

  <RecordDialog :record="orders" wide>
    <div class="pair">
      <Input label="Order ID" name="order_number" v-model="form.order_number" required />
      <Input label="Order date" name="order_date" type="date" v-model="form.order_date" required />
    </div>
    <Input
      label="Customer"
      name="customer_id"
      type="select"
      v-model="form.customer_id"
      @update:model-value="selectCustomer"
      required
    >
      <option value="" disabled>Select a customer</option>
      <option v-for="customer in options.customers" :key="customer.id" :value="customer.id">
        {{ customer.name }}
      </option>
    </Input>
    <div v-for="(item, index) of form.items" :key="index" class="line-item">
      <Input
        type="select"
        label="Product"
        :name="'items.' + index + '.product_id'"
        required
        v-model="item.product_id"
        @update:model-value="selectProduct(item, $event)"
      >
        <option value="" disabled>Select a product</option>
        <option v-for="p in options.products" :key="p.id" :value="p.id">
          {{ p.name }} · {{ money(p.price) }}
        </option>
      </Input>
      <Input
        type="number"
        label="Quantity"
        :name="'items.' + index + '.quantity'"
        v-model="item.quantity"
        min="1"
        required
      />
      <button
        type="button"
        class="icon-btn danger"
        :aria-label="'Remove product ' + (index + 1)"
        @click="form.items.splice(index, 1)"
      >
        <TrashIcon />
      </button>
    </div>
    <div class="subtotal">
      <button type="button" class="text-link" @click="form.items.push(newItem())">
        <PlusIcon /> Add product
      </button>
      <span
        >Total <strong>{{ money(total) }}</strong></span
      >
    </div>
    <div class="pair">
      <Input type="select" label="Status" name="status" v-model="form.status">
        <option value="processing">Processing</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </Input>
      <label class="choice"
        ><input type="checkbox" v-model="form.service_required" />Service team required</label
      >
    </div>
    <div v-if="form.service_required" class="service enter">
      <Input
        type="select"
        name="service_status"
        label="Service status"
        v-model="form.service_status"
      >
        <option value="pending">Pending</option>
        <option value="assigned">Assigned</option>
        <option value="on_field">On field</option>
        <option value="completed">Completed</option>
      </Input>
      <Input
        type="select"
        name="service_team_id"
        label="Service team"
        v-model="form.service_team_id"
        required
      >
        <option disabled :value="null">Select a team</option>
        <option v-for="team in options['service-teams']" :key="team.id" :value="team.id">
          {{ team.name }}
        </option>
      </Input>
      <Input
        type="select"
        name="handled_by_employee_id"
        label="Handled by"
        v-model="form.handled_by_employee_id"
        required
      >
        <option disabled :value="null">Select an employee</option>
        <option v-for="employee in options.employees" :key="employee.id" :value="employee.id">
          {{ person(employee) }}
        </option>
      </Input>
    </div>
    <Input
      type="textarea"
      name="notes"
      label="Notes"
      v-model="form.notes"
      placeholder="Add order or service details"
    />
  </RecordDialog>
</template>
<style scoped>
small {
  display: block;
  color: var(--color-muted);
  font-size: 13px;
  font-weight: 450;
  margin-top: 4px;
}
.line-item,
.pair,
.service {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 98px 38px;
  gap: 10px;
  align-items: start;
}
.pair {
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.service {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.line-item button,
.choice {
  margin-top: 29px;
}
.subtotal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  border-bottom: 1px solid var(--color-line);
  padding-bottom: 14px;
  font-size: 15px;
}
.subtotal button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.subtotal strong {
  font-size: 18px;
  margin-left: 5px;
}
@media (max-width: 590px) {
  .pair,
  .service {
    grid-template-columns: minmax(0, 1fr);
  }
  .choice {
    margin: 0;
  }
  .line-item {
    grid-template-columns: minmax(0, 1fr) 80px 36px;
    gap: 6px;
  }
}
</style>
