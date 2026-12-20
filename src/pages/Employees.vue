<script setup>
import { computed } from 'vue'
import { useRecords } from '@/composables/useRecords'
import { person } from '@/format'
import PageHeader from '@/components/PageHeader.vue'
import Table from '@/components/Table.vue'
import RowActions from '@/components/RowActions.vue'
import RecordDialog from '@/components/RecordDialog.vue'
import Input from '@/components/Input.vue'
const employees = useRecords('employees', 'Employee', ['service-teams'])
const teams = computed(() => employees.options.data?.['service-teams'] || [])
const headers = {
  name: 'Name',
  job_title: 'Position',
  department: 'Department',
  email: 'Email',
  phone: 'Phone',
  status: 'Status',
  actions: 'Actions',
}
function memberships(employee) {
  return (
    employee.service_teams?.map((team) => team.id) ||
    (employee.service_team_id ? [employee.service_team_id] : [])
  )
}
const rows = computed(() =>
  (employees.source.data || []).map((employee) => ({
    ...employee,
    name: person(employee),
    department:
      teams.value
        .filter((t) => memberships(employee).includes(t.id))
        .map((t) => t.name)
        .join(', ') || '—',
    status: employee.is_active ? 'Active' : 'Inactive',
  })),
)
function edit(employee = {}) {
  const {
    id,
    first_name = '',
    last_name = '',
    email = '',
    phone = '',
    job_title = '',
    address = '',
    hired_at,
    is_active = true,
  } = employee
  employees.edit(
    {
      first_name,
      last_name,
      email,
      phone,
      job_title,
      address,
      hired_at: hired_at?.split('T')[0] || '',
      is_active: !!is_active,
      teams: memberships(employee),
    },
    id,
    { body: (form) => ({ ...form, member_ids: form.teams }) },
  )
}
</script>
<template>
  <PageHeader
    title="Employees"
    subtitle="Manage employee profiles, roles, and team assignments."
    add="Add employee"
    @add="edit()"
  />
  <p v-if="employees.options.failure" role="alert" class="error-text mb-4">
    Team details are unavailable.
    <button class="text-link" @click="employees.options.reload">Try again</button>
  </p>
  <Table title="employees" :headers="headers" :rows="rows" :source="employees.source">
    <template #cell-actions="{ row }"
      ><RowActions :name="row.name" @edit="edit(row)" @delete="employees.remove(row, row.name)"
    /></template>
  </Table>
  <RecordDialog :record="employees" wide>
    <div class="grid gap-4 sm:grid-cols-2">
      <Input label="First name" name="first_name" v-model="employees.form.first_name" required />
      <Input label="Last name" name="last_name" v-model="employees.form.last_name" required />
      <Input label="Email" name="email" v-model="employees.form.email" type="email" />
      <Input label="Phone" name="phone" v-model="employees.form.phone" type="tel" />
      <Input label="Job title" name="job_title" v-model="employees.form.job_title" />
      <Input label="Hire date" name="hired_at" v-model="employees.form.hired_at" type="date" />
    </div>
    <fieldset v-if="teams.length">
      <legend class="text-sm font-semibold mb-2">Service teams</legend>
      <div class="flex flex-wrap gap-3">
        <label v-for="team in teams" :key="team.id" class="choice"
          ><input v-model="employees.form.teams" type="checkbox" :value="team.id" />{{
            team.name
          }}</label
        >
      </div>
    </fieldset>
    <Input label="Address" name="address" type="textarea" v-model="employees.form.address" />
    <label class="choice"
      ><input type="checkbox" v-model="employees.form.is_active" />Active employee</label
    >
  </RecordDialog>
</template>
