<script setup>
import Button from './Button.vue'
import { PlusIcon } from '@heroicons/vue/24/outline'
defineProps({ title: String, subtitle: String, add: String, disabled: Boolean })
defineEmits(['add'])
</script>
<template>
  <div class="page-header">
    <div>
      <h1 tabindex="-1">{{ title }}</h1>
      <p class="muted">{{ subtitle }}</p>
    </div>
    <Button v-if="add" variant="primary" :disabled="disabled" @click="$emit('add')"
      ><PlusIcon />{{ add }}</Button
    >
    <slot />
  </div>
</template>
<style scoped>
.page-header {
  display: flex;
  gap: 18px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 29px;
}
p {
  margin-top: 8px;
  font-size: 15px;
}
@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
    margin-bottom: 21px;
  }
}
</style>
