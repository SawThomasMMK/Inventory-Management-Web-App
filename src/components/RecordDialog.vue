<script setup>
import { ref, useId, onBeforeUnmount, watch } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import Button from './Button.vue'
import Modal from './Modal.vue'
import ConfirmDelete from './ConfirmDelete.vue'
import DataState from './DataState.vue'
const props = defineProps({ record: { type: Object, required: true }, wide: Boolean })
const formId = useId()
const discarding = ref(false)
let resume
function requestClose() {
  if (props.record.busy) return
  if (props.record.dirty) discarding.value = true
  else props.record.close()
}
function discard(accepted) {
  discarding.value = false
  if (accepted) props.record.close()
  resume?.(accepted)
  resume = null
}
function beforeUnload(event) {
  event.preventDefault()
  event.returnValue = ''
}
watch(
  () => props.record.dirty,
  (dirty) => {
    if (dirty) window.addEventListener('beforeunload', beforeUnload)
    else window.removeEventListener('beforeunload', beforeUnload)
  },
)
onBeforeUnmount(() => window.removeEventListener('beforeunload', beforeUnload))
onBeforeRouteLeave(() => {
  if (props.record.busy || discarding.value) return false
  if (!props.record.dirty) return true
  discarding.value = true
  return new Promise((resolve) => (resume = resolve))
})
</script>
<template>
  <ConfirmDelete
    v-if="record.dialog?.confirm"
    :title="record.dialog.title"
    :description="record.dialog.description"
    :verb="record.dialog.verb"
    :busy="record.busy"
    :error="record.error"
    @close="record.close"
    @confirm="record.save()"
  />
  <Modal
    v-else-if="record.dialog"
    :title="record.dialog.title"
    :busy="record.busy"
    :wide="wide"
    @close="requestClose"
  >
    <DataState
      v-if="record.options.failure || record.options.loading"
      :failure="record.options.failure"
      :loading="record.options.loading"
      @retry="record.options.reload"
    />
    <form v-else novalidate :id="formId" @submit.prevent="record.save($event.target)">
      <fieldset :disabled="record.busy" class="grid gap-4 min-w-0"><slot /></fieldset>
    </form>
    <template #footer>
      <p v-if="record.error" class="w-full error-text" role="alert">{{ record.error }}</p>
      <Button :disabled="record.busy" @click="requestClose">Cancel</Button>
      <Button
        type="submit"
        :form="formId"
        variant="primary"
        :disabled="!!record.options.failure || record.options.loading"
        :busy="record.busy"
        >{{ record.dialog.verb }}</Button
      >
    </template>
  </Modal>
  <ConfirmDelete
    v-if="discarding"
    title="Discard changes?"
    description="Your edits haven’t been saved."
    verb="Discard"
    @close="discard(false)"
    @confirm="discard(true)"
  />
</template>
