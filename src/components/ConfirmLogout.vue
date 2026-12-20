<script setup>
import Button from './Button.vue'
import Modal from './Modal.vue'
defineProps({ busy: Boolean })
defineEmits(['close', 'confirm'])
</script>
<template>
  <Modal
    title="Log out?"
    description="You’ll need to log in again to access your workspace."
    :busy="busy"
    @close="$emit('close')"
  >
    <template #footer>
      <Button data-focus :disabled="busy" @click="$emit('close')">Cancel</Button>
      <Button variant="primary" :busy="busy" @click="$emit('confirm')">Log out</Button>
    </template>
  </Modal>
</template>
