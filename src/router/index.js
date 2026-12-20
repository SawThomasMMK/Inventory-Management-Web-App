import { createRouter, createWebHistory } from 'vue-router'
import ProjectLayout from '@/layouts/ProjectLayout.vue'
import Landing from '@/pages/Landing.vue'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, saved) {
    if (saved) return saved
    if (to.hash && document.getElementById(to.hash.slice(1)))
      return {
        el: to.hash,
        top: document.querySelector('.site-header')?.offsetHeight || 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      }
    if (to.path !== from.path || from.hash) return { top: 0 }
  },
  routes: [
    { path: '/', name: 'Inventory management', component: Landing },
    { path: '/login', name: 'Login', component: () => import('@/pages/Login.vue') },
    { path: '/register', name: 'Register', component: () => import('@/pages/Register.vue') },
    {
      path: '/',
      component: ProjectLayout,
      children: [
        { path: 'dashboard', name: 'Dashboard', component: () => import('@/pages/Dashboard.vue') },
        { path: 'products', name: 'Products', component: () => import('@/pages/Products.vue') },
        { path: 'orders', name: 'Orders', component: () => import('@/pages/Orders.vue') },
        { path: 'customers', name: 'Customers', component: () => import('@/pages/Customers.vue') },
        { path: 'employees', name: 'Employees', component: () => import('@/pages/Employees.vue') },
        {
          path: 'service-teams',
          name: 'ServiceTeams',
          component: () => import('@/pages/ServiceTeams.vue'),
        },
        { path: 'history', name: 'History', component: () => import('@/pages/History.vue') },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  document.title = (to.name === 'ServiceTeams' ? 'Service teams' : to.name) + ' · Stockflow'
})
export default router
