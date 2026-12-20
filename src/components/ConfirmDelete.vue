<script setup>
import Button from './Button.vue'
import Modal from './Modal.vue'
defineProps({
  title: String,
  description: String,
  verb: { type: String, default: 'Delete' },
  busy: Boolean,
  error: String,
})
defineEmits(['close', 'confirm'])
</script>
<template>
  <Modal :title="title" :description="description" :busy="busy" @close="$emit('close')">
    <p v-if="error" role="alert" class="error-text mt-3">{{ error }}</p>
    <template #footer>
      <Button data-focus :disabled="busy" @click="$emit('close')">Cancel</Button>
      <Button variant="danger" :busy="busy" @click="$emit('confirm')">{{ verb }}</Button>
    </template>
  </Modal>
</template>
