<script setup>
import { useRecords } from '@/composables/useRecords'
import PageHeader from '@/components/PageHeader.vue'
import Table from '@/components/Table.vue'
import RowActions from '@/components/RowActions.vue'
import RecordDialog from '@/components/RecordDialog.vue'
import Input from '@/components/Input.vue'
const customers = useRecords('customers', 'Customer')
const headers = {
  name: 'Customer',
  email: 'Email',
  phone: 'Phone',
  address: 'Address',
  actions: 'Actions',
}
function edit({ id, name = '', email = '', phone = '', address = '' } = {}) {
  customers.edit({ name, email, phone, address }, id)
}
</script>
<template>
  <PageHeader
    title="Customers"
    subtitle="Keep contact details and service addresses up to date."
    add="Add customer"
    @add="edit()"
  />
  <Table title="customers" :headers="headers" :source="customers.source">
    <template #cell-actions="{ row }"
      ><RowActions :name="row.name" @edit="edit(row)" @delete="customers.remove(row, row.name)"
    /></template>
  </Table>
  <RecordDialog :record="customers">
    <Input
      label="Customer name"
      name="name"
      v-model="customers.form.name"
      required
      placeholder="Enter customer name"
    />
    <Input
      label="Email"
      type="email"
      name="email"
      v-model="customers.form.email"
      placeholder="name@example.com"
    />
    <Input
      label="Phone"
      type="tel"
      name="phone"
      v-model="customers.form.phone"
      placeholder="Enter phone number"
    />
    <Input
      label="Address"
      type="textarea"
      name="address"
      v-model="customers.form.address"
      placeholder="Enter service address"
    />
  </RecordDialog>
</template>
