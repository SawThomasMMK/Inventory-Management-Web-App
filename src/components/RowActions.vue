<script setup>
import { PencilSquareIcon, TrashIcon } from '@heroicons/vue/24/outline'
defineProps({ name: [String, Number], remove: Boolean, disabled: Boolean })
defineEmits(['edit', 'delete'])
</script>
<template>
  <div class="actions">
    <button
      type="button"
      class="icon-btn"
      :disabled="disabled"
      :aria-label="'Edit ' + name"
      @click="$emit('edit')"
    >
      <PencilSquareIcon /><span>Edit</span>
    </button>
    <button
      type="button"
      class="icon-btn danger"
      :disabled="disabled"
      :aria-label="(remove ? 'Remove ' : 'Delete ') + name"
      @click="$emit('delete')"
    >
      <TrashIcon /><span>{{ remove ? 'Remove' : 'Delete' }}</span>
    </button>
  </div>
</template>
<style scoped>
.actions {
  display: inline-flex;
  gap: 2px;
}
.icon-btn span {
  position: absolute;
  pointer-events: none;
  opacity: 0;
  background: var(--color-ink);
  color: white;
  font-weight: 500;
  bottom: 100%;
  font-size: 12px;
  border-radius: 6px;
  padding: 4px 8px;
  transition: opacity 0.2s 0.25s;
  z-index: 2;
}
@media (hover: hover) {
  .icon-btn:hover span,
  .icon-btn:focus-visible span {
    opacity: 1;
  }
}
</style>
