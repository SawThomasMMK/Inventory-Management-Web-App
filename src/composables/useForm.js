import { ref, nextTick, provide, onScopeDispose, watch } from 'vue'

export function useForm() {
  const errors = ref({})
  const error = ref('')
  const busy = ref(false)
  let active = true
  onScopeDispose(() => {
    active = false
  })
  provide('fieldErrors', errors)
  watch(
    errors,
    (fields) => {
      if (!Object.keys(fields).length && error.value.startsWith('Check the highlighted fields'))
        error.value = ''
    },
    { deep: true },
  )

  function resetErrors() {
    errors.value = {}
    error.value = ''
  }

  function focusInvalid(form) {
    nextTick(() => form?.querySelector('[aria-invalid=true]')?.focus())
  }

  async function submit(form, action, success, extraErrors = {}) {
    if (busy.value) return
    resetErrors()
    for (const field of form?.elements || []) {
      if (!field.name || !field.willValidate) continue
      if (field.required && (!field.value.trim() || field.selectedOptions?.[0]?.disabled))
        errors.value[field.name] =
          field.tagName === 'SELECT' ? 'Choose an option.' : 'Fill in this field.'
      else if (!field.validity.valid) errors.value[field.name] = field.validationMessage
    }
    Object.assign(errors.value, extraErrors)
    if (Object.keys(errors.value).length) {
      error.value = 'Check the highlighted fields.'
      focusInvalid(form)
      return
    }

    busy.value = true
    try {
      const result = await action()
      if (active) await success(result)
    } catch (err) {
      if (!active) return
      error.value = err.message
      for (const [name, messages] of Object.entries(err.fields || {})) {
        const message = Array.isArray(messages) ? messages[0] : messages
        if (form?.elements.namedItem(name)) errors.value[name] = message
        else error.value = message
      }
      focusInvalid(form)
    } finally {
      busy.value = false
    }
  }
  return { busy, error, submit, resetErrors }
}
