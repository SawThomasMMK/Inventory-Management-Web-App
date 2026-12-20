import { computed, inject, onMounted, onScopeDispose, reactive, ref } from 'vue'
import { list, request } from '@/api/apiClient'
import { useForm } from './useForm'

export function useLoader(read) {
  const data = ref()
  const loading = ref(true)
  const failure = ref(null)
  let controller
  async function reload() {
    controller?.abort()
    controller = new AbortController()
    const { signal } = controller
    loading.value = true
    failure.value = null
    try {
      const next = await read(signal)
      if (!signal.aborted) data.value = next
    } catch (err) {
      if (!signal.aborted) failure.value = err
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }
  onMounted(reload)
  onScopeDispose(() => controller?.abort())
  return reactive({ data, loading, failure, reload })
}

// Every list owns its draft and keeps the last confirmed result during refresh.
export function useRecords(path, label, dependencies = []) {
  const source = useLoader((signal) => list(path, signal))
  const options = useLoader(async (signal) =>
    Object.fromEntries(
      await Promise.all(dependencies.map(async (key) => [key, await list(key, signal)])),
    ),
  )
  const notify = inject('notify')
  const { submit, resetErrors, error, busy } = useForm()
  const dialog = ref(null)
  const form = ref({})
  let initial = ''
  let pendingRead
  const opening = ref(false)
  const readError = ref(null)
  onScopeDispose(() => pendingRead?.abort())

  async function loadDetail(id, open) {
    if (opening.value) return
    pendingRead = new AbortController()
    const { signal } = pendingRead
    opening.value = true
    readError.value = null
    try {
      const result = await request(path + '/' + id, { signal })
      if (!signal.aborted) open(result.data)
    } catch (err) {
      if (!signal.aborted) readError.value = err
    } finally {
      opening.value = false
    }
  }

  function edit(values, id = null, custom = {}) {
    resetErrors()
    form.value = values
    initial = JSON.stringify(values)
    dialog.value = {
      id,
      title: (id == null ? 'Add ' : 'Edit ') + label.toLowerCase(),
      verb: id == null ? 'Add ' + label.toLowerCase() : 'Save changes',
      message: label + (id == null ? ' added.' : ' updated.'),
      ...custom,
    }
  }
  function remove(row, name, custom = {}) {
    resetErrors()
    dialog.value = {
      id: row.id,
      title: 'Delete ' + label.toLowerCase() + '?',
      confirm: true,
      verb: 'Delete',
      description: 'Delete “' + name + '”? This action cannot be undone here.',
      message: label + ' deleted.',
      ...custom,
    }
  }
  const dirty = computed(
    () => dialog.value && !dialog.value.confirm && JSON.stringify(form.value) !== initial,
  )
  function close() {
    dialog.value = null
    resetErrors()
  }
  function save(element) {
    const { id, confirm, body, message } = dialog.value
    const method = confirm && !body ? 'DELETE' : id == null ? 'POST' : 'PUT'
    const url = id == null ? path : path + '/' + id
    return submit(
      element,
      () =>
        request(url, {
          method,
          body: method === 'DELETE' ? undefined : body ? body(form.value) : form.value,
        }),
      () => {
        close()
        notify(message)
        source.reload()
      },
    )
  }
  return reactive({
    source,
    options,
    dialog,
    form,
    error,
    busy,
    dirty,
    edit,
    remove,
    close,
    save,
    opening,
    loadDetail,
    readError,
  })
}
