<script setup>
import { InboxIcon, ExclamationCircleIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import Button from './Button.vue'
defineProps({ loading: Boolean, failure: Object, empty: String, filtered: Boolean })
defineEmits(['retry', 'reset'])
</script>
<template>
  <div class="state" role="status">
    <template v-if="loading"><span class="spinner"></span>Loading…</template>
    <template v-else-if="failure">
      <ExclamationCircleIcon class="warning" /><strong>{{ failure.message }}</strong>
      <RouterLink v-if="failure.status === 401" class="btn" to="/login">Log in</RouterLink>
      <Button v-else @click="$emit('retry')"><ArrowPathIcon />Try again</Button>
    </template>
    <template v-else>
      <InboxIcon /><strong>{{ filtered ? 'No matching results' : empty }}</strong>
      <Button v-if="filtered" @click="$emit('reset')">Clear filters</Button>
    </template>
  </div>
</template>
<style scoped>
.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  min-height: 260px;
  text-align: center;
  padding: 20px;
  color: var(--color-muted);
}
.state > svg {
  width: 40px;
  color: var(--color-primary);
}
.state .warning {
  color: var(--color-warning);
}
</style>
