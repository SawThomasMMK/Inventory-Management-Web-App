<script setup>
import { useRoute } from 'vue-router'
import {
  Squares2X2Icon,
  CubeIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
  IdentificationIcon,
  UserGroupIcon,
  ClockIcon,
  ArrowLeftStartOnRectangleIcon,
  ArrowUpRightIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline'
import Brand from './Brand.vue'
defineProps({ mobile: Boolean })
defineEmits(['close', 'logout'])
const route = useRoute()
const groups = [
  [
    'Workspace',
    [
      ['dashboard', 'Dashboard', Squares2X2Icon],
      ['products', 'Products', CubeIcon],
      ['orders', 'Orders', ClipboardDocumentListIcon],
      ['customers', 'Customers', UsersIcon],
    ],
  ],
  [
    'Operations',
    [
      ['employees', 'Employees', IdentificationIcon],
      ['service-teams', 'Service teams', UserGroupIcon],
      ['history', 'History', ClockIcon],
    ],
  ],
]
</script>
<template>
  <div class="rail">
    <div class="rail-top">
      <Brand @click="$emit('close')" /><button
        v-if="mobile"
        aria-label="Close navigation"
        type="button"
        class="icon-btn"
        @click="$emit('close')"
      >
        <XMarkIcon />
      </button>
    </div>
    <nav aria-label="Workspace">
      <div v-for="[group, items] in groups" :key="group">
        <p>{{ group }}</p>
        <RouterLink
          v-for="[path, title, icon] in items"
          :key="path"
          :to="'/' + path"
          :class="{ selected: route.path === '/' + path }"
          @click="$emit('close')"
        >
          <component :is="icon" />{{ title }}
        </RouterLink>
      </div>
    </nav>
    <div class="rail-end">
      <RouterLink to="/" @click="$emit('close')">Visit website <ArrowUpRightIcon /></RouterLink>
      <button type="button" @click="$emit('logout')">
        <ArrowLeftStartOnRectangleIcon />Log out
      </button>
    </div>
  </div>
</template>
<style scoped>
.rail {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 26px 16px 20px;
  background: white;
}
.rail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
}
.brand {
  font-size: 23px;
}
nav {
  flex: 1;
  margin: 8px 0 30px;
}
nav p {
  font-size: 11px;
  font-weight: 750;
  text-transform: uppercase;
  letter-spacing: 0.11em;
  color: #65738b;
  margin: 34px 15px 11px;
}
nav a,
.rail-end > * {
  display: flex;
  align-items: center;
  gap: 13px;
  width: 100%;
  font-weight: 580;
  color: var(--color-muted);
  font-size: 15px;
  min-height: 45px;
  padding: 11px 14px;
  margin: 4px 0;
  border-radius: var(--radius-control);
}
.rail :deep(svg) {
  width: 21px;
}
nav a:hover,
.rail-end > *:hover {
  background: var(--color-canvas);
  color: var(--color-primary);
  transform: translateX(2px);
}
nav .selected {
  color: var(--color-primary);
  background: var(--color-tint);
  font-weight: 730;
}
.selected svg {
  stroke-width: 2;
}
.rail-end {
  border-top: 1px solid var(--color-line);
  padding-top: 12px;
}
.rail-end a {
  justify-content: space-between;
}
.rail-end a svg {
  width: 17px;
}
</style>
