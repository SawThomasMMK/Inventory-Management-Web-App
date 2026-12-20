<script setup>
import { computed, ref, inject, useId } from 'vue'
import { MagnifyingGlassIcon, XMarkIcon, EyeIcon, EyeSlashIcon } from '@heroicons/vue/24/outline'
defineOptions({ inheritAttrs: false })
const props = defineProps({
  label: String,
  name: String,
  type: { type: String, default: 'text' },
  required: Boolean,
  error: String,
})
const value = defineModel()
const errors = inject('fieldErrors', ref({}))
const id = useId()
const input = ref(null)
const visible = ref(false)
const message = computed(() => props.error || errors.value[props.name])
const fieldAttrs = computed(() => ({
  id,
  name: props.name,
  required: props.required,
  'aria-invalid': message.value ? 'true' : undefined,
  'aria-describedby': message.value ? id + '-error' : undefined,
}))
function clear() {
  value.value = ''
  input.value.focus()
}
</script>

<template>
  <div
    class="field"
    :class="{ search: type === 'search' }"
    @input="delete errors[name]"
    @change="delete errors[name]"
  >
    <label :for="id" :class="{ 'sr-only': type === 'search' }"
      >{{ label }} <span v-if="required" aria-hidden="true">*</span></label
    >
    <div class="control">
      <MagnifyingGlassIcon v-if="type === 'search'" class="glass" />
      <textarea
        v-if="type === 'textarea'"
        rows="3"
        class="resize-none"
        v-bind="{ ...$attrs, ...fieldAttrs }"
        v-model="value"
      />
      <select v-else-if="type === 'select'" v-bind="{ ...$attrs, ...fieldAttrs }" v-model="value">
        <slot />
      </select>
      <input
        v-else
        ref="input"
        v-model="value"
        :type="visible ? 'text' : type"
        v-bind="{ ...$attrs, ...fieldAttrs }"
      />
      <button
        v-if="type === 'search' && value"
        type="button"
        aria-label="Clear search"
        class="icon-btn"
        @click="clear"
      >
        <XMarkIcon />
      </button>
      <button
        v-if="type === 'password'"
        type="button"
        class="icon-btn"
        :aria-label="visible ? 'Hide password' : 'Show password'"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <EyeSlashIcon v-if="visible" /><EyeIcon v-else />
      </button>
    </div>
    <p v-if="message" :id="id + '-error'" class="error-text">{{ message }}</p>
  </div>
</template>

<style scoped>
.field {
  min-width: 0;
  text-align: left;
}
label {
  display: block;
  font-size: 0.88rem;
  font-weight: 650;
  margin-bottom: 6px;
}
label span {
  color: var(--color-danger);
}
.control {
  position: relative;
}
.control :is(input, select, textarea) {
  display: block;
  width: 100%;
  min-width: 0;
  max-width: 100%;
  border: 1px solid #becbe0;
  border-radius: var(--radius-control);
  background: white;
  padding: 11px 12px;
  font-size: 15px;
  line-height: 21px;
  min-height: 45px;
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
  color: var(--color-ink);
}
.control textarea {
  min-height: 90px;
  max-height: 220px;
  field-sizing: content;
  overflow-y: auto;
}
.control :is(input, select, textarea):hover:not(:disabled) {
  border-color: #849cc7;
}
.control :is(input, select, textarea):focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px #2157eb24;
}
.control [aria-invalid] {
  border-color: var(--color-danger);
}
.control :is(input, textarea)::placeholder {
  color: #697a94;
}
.control:has(button) input {
  padding-right: 43px;
}
.icon-btn,
.glass {
  position: absolute;
  top: 50%;
  translate: 0 -50%;
}
.icon-btn {
  right: 4px;
  min-height: 34px;
  width: 34px;
}
.glass {
  width: 20px;
  color: var(--color-muted);
  left: 14px;
  pointer-events: none;
}
.control input[type='search'] {
  padding-left: 43px;
}
input[type='search']::-webkit-search-cancel-button {
  display: none;
}
.error-text {
  margin-top: 5px;
}
@media (max-width: 640px) {
  .control :is(input, select, textarea) {
    font-size: 16px;
  }
}
</style>
