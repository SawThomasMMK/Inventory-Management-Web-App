<script setup>
defineEmits(['click'])
defineProps({
  variant: { type: String, default: 'secondary' },
  busy: Boolean,
  disabled: Boolean,
  type: { type: String, default: 'button' },
})
</script>
<template>
  <button
    :type="type"
    :class="['btn', variant]"
    :disabled="disabled || busy"
    :aria-busy="busy"
    @click="$emit('click', $event)"
  >
    <slot /><span v-if="busy" class="spinner" aria-hidden="true"></span>
  </button>
</template>
<style scoped>
.btn[aria-busy='true'] {
  color: transparent;
  opacity: 0.8;
  cursor: wait;
}
.spinner {
  position: absolute;
  color: var(--color-primary);
}
.primary .spinner,
.danger .spinner {
  color: white;
}
</style>
