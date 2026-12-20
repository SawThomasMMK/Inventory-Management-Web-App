<script setup>
import { ref, provide, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { CheckCircleIcon } from '@heroicons/vue/24/solid'
const message = ref('')
let timer
provide('notify', (text) => {
  clearTimeout(timer)
  message.value = text
  timer = setTimeout(() => (message.value = ''), 4000)
})
const route = useRoute()
watch(
  () => route.path,
  async () => {
    await nextTick()
    const heading = document.querySelector('main h1')
    if (heading) {
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  },
)
</script>
<template>
  <RouterView />
  <div class="notice" role="status">
    <Transition name="notice"
      ><p v-if="message" :key="message"><CheckCircleIcon />{{ message }}</p></Transition
    >
  </div>
</template>
<style scoped>
.notice {
  position: fixed;
  z-index: var(--layer-toast);
  bottom: 25px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  pointer-events: none;
}
.notice p {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  background: var(--color-ink);
  color: white;
  border-radius: 12px;
  box-shadow: 0 6px 30px #12234b25;
}
.notice svg {
  width: 23px;
  color: #47dba3;
}
.notice-enter-active,
.notice-leave-active {
  transition:
    opacity 0.3s,
    transform 0.3s var(--ease);
}
.notice-enter-from,
.notice-leave-to {
  opacity: 0;
  transform: translateY(15px);
}
</style>
