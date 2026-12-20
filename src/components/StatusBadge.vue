<script setup>
defineProps({ value: String })
</script>
<template>
  <span v-if="value" :class="['badge', value.toLowerCase()]">{{
    value[0].toUpperCase() + value.slice(1).replaceAll('_', ' ')
  }}</span
  ><span v-else>—</span>
</template>
<style scoped>
.badge {
  background: #edf1f7;
  color: var(--color-muted);
  display: inline-block;
  padding: 4px 10px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
}
.badge::first-letter {
  text-transform: uppercase;
}
.badge:before {
  content: '';
  display: inline-block;
  background: currentColor;
  width: 6px;
  height: 6px;
  margin-right: 6px;
  border-radius: 50%;
  vertical-align: 2px;
}
.completed,
.active {
  background: #e2f8ef;
  color: var(--color-success);
}
.processing,
.pending {
  background: #fff3dc;
  color: var(--color-warning);
}
.cancelled {
  background: #ffe9ec;
  color: var(--color-danger);
}
.assigned,
.on_field {
  background: var(--color-tint);
  color: var(--color-primary);
}
</style>
