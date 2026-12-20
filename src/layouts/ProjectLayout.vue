<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Bars3Icon } from '@heroicons/vue/24/outline'
import { request } from '@/api/apiClient'
import ConfirmLogout from '@/components/ConfirmLogout.vue'
import Navbar from '@/components/Navbar.vue'
import Brand from '@/components/Brand.vue'
const drawer = ref(null)
const confirm = ref(false)
const busy = ref(false)
const router = useRouter()
const desktop = matchMedia('(min-width: 961px)')
function closeDrawer() {
  drawer.value?.close()
}
desktop.addEventListener('change', closeDrawer)
onBeforeUnmount(() => desktop.removeEventListener('change', closeDrawer))
function showLogout() {
  closeDrawer()
  confirm.value = true
}
async function logout() {
  if (busy.value) return
  busy.value = true
  if (localStorage.getItem('token')) {
    try {
      await request('auth/logout', { method: 'POST' })
    } catch {
      /* Local logout remains available when the API is offline. */
    }
  }
  localStorage.removeItem('token')
  router.push('/login')
}
</script>
<template>
  <div class="workspace">
    <aside><Navbar @logout="showLogout" /></aside>
    <header class="mobile-top">
      <Brand /><button
        type="button"
        class="icon-btn"
        aria-label="Open navigation"
        @click="drawer.showModal()"
      >
        <Bars3Icon />
      </button>
    </header>
    <dialog ref="drawer" aria-label="Navigation" @click.self="closeDrawer">
      <Navbar mobile @logout="showLogout" @close="closeDrawer" />
    </dialog>
    <main>
      <RouterView v-slot="{ Component, route }">
        <div class="enter" :key="route.path"><component :is="Component" /></div>
      </RouterView>
    </main>
    <ConfirmLogout v-if="confirm" :busy="busy" @close="confirm = false" @confirm="logout" />
  </div>
</template>
<style scoped>
.workspace {
  --rail: 242px;
  min-height: 100dvh;
  background: var(--color-canvas);
  padding-left: var(--rail);
}
aside {
  width: var(--rail);
  position: fixed;
  inset: 0 auto 0 0;
  overflow: auto;
  border-right: 1px solid var(--color-line);
}
main {
  padding: clamp(26px, 3.2vw, 56px);
  max-width: 1580px;
  margin: auto;
}
.mobile-top {
  display: none;
}
dialog {
  position: fixed;
  inset: 0 0 0 auto;
  width: min(90vw, 300px);
  height: 100dvh;
  max-height: none;
  margin: 0;
  color: var(--color-ink);
  animation: drawer 0.32s var(--ease);
}
dialog::backdrop {
  background: #1021498a;
  backdrop-filter: blur(3px);
}
@keyframes drawer {
  from {
    transform: translateX(100%);
  }
}
@media (max-width: 960px) {
  .workspace {
    padding-left: 0;
  }
  aside {
    display: none;
  }
  .mobile-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: white;
    padding: 14px var(--space-gutter);
    border-bottom: 1px solid var(--color-line);
  }
  main {
    padding: 28px var(--space-gutter);
  }
}
</style>
