<script setup>
import { CubeIcon } from '@heroicons/vue/24/outline'
import { useRecords } from '@/composables/useRecords'
import { money } from '@/format'
import PageHeader from '@/components/PageHeader.vue'
import Table from '@/components/Table.vue'
import RowActions from '@/components/RowActions.vue'
import RecordDialog from '@/components/RecordDialog.vue'
import Input from '@/components/Input.vue'

const products = useRecords('products', 'Product')
const headers = {
  name: 'Product',
  description: 'Description',
  quantity: 'Quantity',
  price: 'Unit price',
  actions: 'Actions',
}
function edit({ id, name = '', description = '', quantity = 0, price = 0, image_url = '' } = {}) {
  products.edit({ name, description, quantity, price, image_url }, id, {
    body: (form) => ({ ...form, quantity: Number(form.quantity), price: Number(form.price) }),
  })
}
</script>

<template>
  <PageHeader
    title="Products"
    subtitle="Manage your catalog, stock counts, and prices."
    add="Add product"
    @add="edit()"
  />
  <Table title="products" :headers="headers" :source="products.source">
    <template #cell-name="{ row }">
      <div class="product">
        <span
          ><CubeIcon /><img
            v-if="row.image_url"
            :key="row.image_url"
            :src="row.image_url"
            alt=""
            loading="lazy"
            @error="$event.target.hidden = true"
        /></span>
        {{ row.name }}
      </div>
    </template>
    <template #cell-price="{ value }">{{ money(value) }}</template>
    <template #cell-quantity="{ value }"
      ><b>{{ Number(value).toLocaleString('en-US') }}</b> units</template
    >
    <template #cell-actions="{ row }"
      ><RowActions :name="row.name" @edit="edit(row)" @delete="products.remove(row, row.name)"
    /></template>
  </Table>
  <RecordDialog :record="products">
    <Input
      name="name"
      label="Product name"
      v-model="products.form.name"
      required
      placeholder="Enter product name"
    />
    <Input
      name="description"
      label="Description"
      type="textarea"
      v-model="products.form.description"
      placeholder="Describe this product"
    />
    <div class="grid grid-cols-2 gap-4">
      <Input
        name="quantity"
        label="Quantity"
        v-model="products.form.quantity"
        type="number"
        required
      />
      <Input
        name="price"
        label="Unit price ($)"
        v-model="products.form.price"
        type="number"
        step="any"
        required
      />
    </div>
    <Input
      name="image_url"
      label="Image URL"
      v-model="products.form.image_url"
      placeholder="https://example.com/image.jpg"
    />
  </RecordDialog>
</template>
<style scoped>
.product {
  display: flex;
  gap: 12px;
  align-items: center;
  text-align: left;
}
.product span {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  color: var(--color-primary);
  background: var(--color-tint);
  border-radius: 10px;
  overflow: hidden;
}
.product svg {
  width: 24px;
}
.product img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: white;
}
</style>
