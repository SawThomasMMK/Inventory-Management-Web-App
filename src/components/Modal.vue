<script setup>
import { onMounted, onBeforeUnmount, ref, useId } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/outline'

defineProps({ title: String, busy: Boolean, wide: Boolean, description: String })
const emit = defineEmits(['close'])
const dialog = ref(null)
const id = useId()
let trigger
onMounted(() => {
  trigger = document.activeElement
  dialog.value.showModal()
  dialog.value.querySelector('[data-focus],input:not([type=checkbox]),select')?.focus()
})
onBeforeUnmount(() => {
  dialog.value.close()
  if (trigger?.isConnected) trigger.focus({ preventScroll: true })
  else document.querySelector('main h1')?.focus({ preventScroll: true })
})
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      :class="{ wide }"
      :aria-labelledby="id"
      :aria-describedby="description ? id + '-desc' : undefined"
      @cancel.prevent="!busy && emit('close')"
      @click.self="!busy && emit('close')"
    >
      <div class="sheet">
        <header>
          <h2 :id="id">{{ title }}</h2>
          <button
            type="button"
            class="icon-btn"
            aria-label="Close dialog"
            :disabled="busy"
            @click="emit('close')"
          >
            <XMarkIcon />
          </button>
        </header>
        <div class="body">
          <p v-if="description" :id="id + '-desc'" class="muted">{{ description }}</p>
          <slot />
        </div>
        <footer v-if="$slots.footer"><slot name="footer" /></footer>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  color: var(--color-ink);
  border: none;
  width: min(480px, calc(100% - 28px));
  max-width: 100%;
  max-height: calc(100dvh - 28px);
  border-radius: var(--radius-panel);
  box-shadow: 0 28px 90px #061d4938;
  overflow: hidden;
  animation: pop 0.28s var(--ease);
}
.wide {
  width: min(680px, calc(100% - 28px));
}
dialog::backdrop {
  background: #0c1d40a1;
  backdrop-filter: blur(4px);
  animation: fade 0.25s;
}
.sheet {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 28px);
}
header,
footer {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 16px var(--space-gutter);
  flex-wrap: wrap;
}
header {
  justify-content: space-between;
  border-bottom: 1px solid var(--color-line);
}
.body {
  overflow: auto;
  overscroll-behavior: contain;
  padding: var(--space-gutter);
  overflow-wrap: anywhere;
  scroll-padding-block: 18px;
}
footer {
  justify-content: flex-end;
  border-top: 1px solid var(--color-line);
  background: var(--color-canvas);
}
@keyframes pop {
  from {
    opacity: 0;
    transform: scale(0.95) translateY(18px);
  }
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>
