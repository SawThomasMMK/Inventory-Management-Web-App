<script setup>
import { computed } from 'vue'
import { PlusIcon, StarIcon, UserGroupIcon } from '@heroicons/vue/24/outline'
import { useRecords } from '@/composables/useRecords'
import { person } from '@/format'
import PageHeader from '@/components/PageHeader.vue'
import DataState from '@/components/DataState.vue'
import RowActions from '@/components/RowActions.vue'
import Button from '@/components/Button.vue'
import Input from '@/components/Input.vue'
import RecordDialog from '@/components/RecordDialog.vue'

const teams = useRecords('service-teams', 'Team', ['employees'])
const source = teams.source
const employees = computed(() => teams.options.data?.employees || [])
const form = computed(() => teams.form)
function leader(team) {
  return team.leader_employee_id ?? team.leader?.id ?? null
}
function memberIds(team) {
  return team.employees?.map((m) => m.id) || []
}
function members(team) {
  return [...(team.employees || [])].sort(
    (a, b) => Number(b.id === leader(team)) - Number(a.id === leader(team)),
  )
}
function edit(team = {}) {
  teams.edit(
    { name: team.name || '', leader_employee_id: leader(team), member_ids: memberIds(team) },
    team.id,
  )
}
function editMember(team, member) {
  teams.edit(
    { employee_id: member?.id ?? null, is_leader: member ? member.id === leader(team) : false },
    team.id,
    {
      team,
      member,
      title: member ? 'Edit team member' : 'Add team member',
      verb: member ? 'Save changes' : 'Add member',
      message: member ? 'Member updated.' : 'Member added.',
      body: (values) => ({
        name: team.name,
        member_ids: member ? memberIds(team) : [...memberIds(team), values.employee_id],
        leader_employee_id: values.is_leader
          ? values.employee_id
          : leader(team) === values.employee_id
            ? null
            : leader(team),
      }),
    },
  )
}
function removeMember(team, member) {
  teams.remove(team, person(member), {
    title: 'Remove team member?',
    verb: 'Remove',
    message: 'Member removed.',
    description:
      'Remove ' +
      person(member) +
      ' from ' +
      team.name +
      '? Their employee profile will stay in the workspace.',
    body: () => ({
      name: team.name,
      member_ids: memberIds(team).filter((id) => id !== member.id),
      leader_employee_id: leader(team) === member.id ? null : leader(team),
    }),
  })
}
</script>

<template>
  <PageHeader
    title="Service teams"
    subtitle="Organize employees into teams and choose team leaders."
    add="Add team"
    @add="edit()"
  />
  <DataState
    v-if="source.failure || !source.data?.length"
    class="panel"
    :loading="source.loading"
    :failure="source.failure"
    empty="No service teams yet"
    @retry="source.reload"
  />
  <div v-else class="teams">
    <article
      v-for="(team, i) in source.data"
      :key="team.id"
      class="panel enter"
      :style="{ '--delay': Math.min(i, 6) * 0.055 + 's' }"
    >
      <header>
        <span class="team-icon"><UserGroupIcon /></span>
        <div>
          <h2>{{ team.name }}</h2>
          <p class="muted">
            {{ team.employees?.length || 0 }}
            {{ team.employees?.length === 1 ? 'member' : 'members' }}
          </p>
        </div>
        <RowActions :name="team.name" @edit="edit(team)" @delete="teams.remove(team, team.name)" />
      </header>
      <ul>
        <li v-for="member in members(team)" :key="member.id">
          <div>
            <strong>{{ person(member) }}</strong
            ><span v-if="member.id === leader(team)" class="leader"><StarIcon /> Leader</span>
            <p class="muted">{{ member.job_title || 'Team member' }}</p>
          </div>
          <RowActions
            :name="person(member)"
            remove
            @edit="editMember(team, member)"
            @delete="removeMember(team, member)"
          />
        </li>
      </ul>
      <Button class="w-full" @click="editMember(team)"><PlusIcon />Add member</Button>
    </article>
  </div>
  <RecordDialog :record="teams">
    <template v-if="!teams.dialog.team">
      <Input
        label="Team name"
        name="name"
        v-model="form.name"
        placeholder="Enter team name"
        required
      />
      <Input
        label="Team leader"
        name="leader_employee_id"
        type="select"
        v-model="form.leader_employee_id"
      >
        <option :value="null">No leader</option>
        <option v-for="employee in employees" :key="employee.id" :value="employee.id">
          {{ person(employee) }}
        </option>
      </Input>
    </template>
    <template v-else>
      <p class="muted">{{ teams.dialog.team.name }}</p>
      <strong v-if="teams.dialog.member"
        >{{ person(teams.dialog.member) }} ·
        {{ teams.dialog.member.job_title || 'Team member' }}</strong
      >
      <Input
        v-else
        label="Employee"
        name="employee_id"
        type="select"
        v-model="form.employee_id"
        required
      >
        <option disabled :value="null">Select an employee</option>
        <option
          v-for="employee in employees"
          :key="employee.id"
          :value="employee.id"
          :disabled="memberIds(teams.dialog.team).includes(employee.id)"
        >
          {{ person(employee) }}
        </option>
      </Input>
      <p v-if="!teams.dialog.member && leader(teams.dialog.team)" class="muted text-sm">
        This team already has a leader. Edit the team to change the leader.
      </p>
      <label v-else class="choice"
        ><input type="checkbox" v-model="form.is_leader" />Set as team leader</label
      >
    </template>
  </RecordDialog>
</template>
<style scoped>
.teams {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 370px), 1fr));
  gap: 22px;
  align-items: start;
}
article {
  padding: var(--space-gutter);
  overflow-wrap: anywhere;
}
header,
li {
  display: flex;
  align-items: center;
  gap: 12px;
}
header > div:first-of-type {
  flex: 1;
}
.team-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: var(--color-tint);
  color: var(--color-primary);
  display: grid;
  place-items: center;
  flex: none;
}
.team-icon svg {
  width: 24px;
}
ul {
  margin: 20px 0;
  max-height: 360px;
  overflow: auto;
}
li {
  padding: 14px 0;
  border-top: 1px solid var(--color-line);
  justify-content: space-between;
  font-size: 15px;
}
p {
  font-size: 14px;
}
.leader {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 8px;
  color: var(--color-warning);
  font-size: 13px;
}
.leader svg {
  width: 15px;
}
@media (max-width: 410px) {
  .team-icon {
    display: none;
  }
}
</style>
