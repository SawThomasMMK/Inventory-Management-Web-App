<script setup>
import { reactive } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/vue/24/outline'
import { request } from '@/api/apiClient'
import { useForm } from '@/composables/useForm'
import ParcelScene from './ParcelScene.vue'
import Input from './Input.vue'
import Button from './Button.vue'
import Brand from './Brand.vue'

const props = defineProps({ register: Boolean })
const router = useRouter()
const data = reactive({
  email: '',
  password: '',
  ...(props.register ? { name: '', password_confirmation: '' } : {}),
})
const { busy, error, submit } = useForm()
let signedIn = false
onBeforeRouteLeave(() => !busy.value || signedIn)

function authenticate(event) {
  const validation =
    props.register && data.password !== data.password_confirmation
      ? { password_confirmation: 'Enter the same password in both fields.' }
      : {}
  submit(
    event.target,
    async () => {
      const result = await request(props.register ? 'auth/register' : 'auth/login', {
        method: 'POST',
        body: data,
      })
      if (!result?.access_token) throw new Error('No session was returned. Please log in again.')
      localStorage.setItem('token', result.access_token)
      signedIn = true
    },
    () => router.push('/dashboard'),
    validation,
  )
}
</script>

<template>
  <main class="auth">
    <section>
      <Brand />
      <div class="account enter">
        <RouterLink to="/" class="back"><ArrowLeftIcon />Back to home</RouterLink>
        <h1>{{ register ? 'Create your account' : 'Welcome back' }}</h1>
        <p class="muted">
          {{
            register ? 'Set up your Stockflow workspace.' : 'Log in to your Stockflow workspace.'
          }}
        </p>
        <form novalidate @submit.prevent="authenticate">
          <fieldset :disabled="busy">
            <Input
              v-if="register"
              label="Full name"
              name="name"
              v-model="data.name"
              required
              placeholder="Your name"
              autocomplete="name"
            />
            <Input
              type="email"
              name="email"
              label="Email address"
              v-model="data.email"
              required
              placeholder="you@company.com"
              autocomplete="email"
            />
            <Input
              type="password"
              name="password"
              label="Password"
              v-model="data.password"
              required
              placeholder="Enter your password"
              :autocomplete="register ? 'new-password' : 'current-password'"
            />
            <Input
              v-if="register"
              type="password"
              name="password_confirmation"
              label="Confirm password"
              v-model="data.password_confirmation"
              required
              placeholder="Repeat your password"
              autocomplete="new-password"
            />
          </fieldset>
          <p v-if="error" class="error-text" role="alert">{{ error }}</p>
          <Button type="submit" variant="primary" class="w-full large" :busy="busy"
            >{{ register ? 'Create account' : 'Log in' }}<ArrowRightIcon
          /></Button>
        </form>
        <p class="muted text-center">
          {{ register ? 'Already have an account?' : 'New to Stockflow?' }}
          <RouterLink :to="register ? '/login' : '/register'" class="text-link">{{
            register ? 'Log in' : 'Create an account'
          }}</RouterLink>
        </p>
      </div>
    </section>
    <aside>
      <div class="visual enter"><ParcelScene /></div>
      <h2>Inventory in <span>perfect sync.</span></h2>
      <p class="muted">Products, orders, and service teams in one workspace.</p>
    </aside>
  </main>
</template>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 100dvh;
}
section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(28px, 4vw, 66px) 6vw;
}
.account {
  width: min(100%, 410px);
  margin: auto;
  padding-block: 48px 30px;
}
.back {
  font-size: 14px;
  color: var(--color-muted);
  display: inline-flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 28px;
  font-weight: 600;
}
.back:hover {
  color: var(--color-primary);
  transform: translateX(-3px);
}
h1 {
  margin-bottom: 10px;
  font-size: clamp(31px, 3vw, 40px);
}
form,
fieldset {
  display: grid;
  gap: 19px;
  min-width: 0;
}
form {
  margin: 30px 0 21px;
}
form .btn {
  margin-top: 4px;
}
aside {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5vw 3vw;
  text-align: center;
  background:
    linear-gradient(#316afc0c 1px, transparent 1px),
    linear-gradient(90deg, #316afc0c 1px, transparent 1px), radial-gradient(#d4e4ff, #f4f8ff);
  background-size:
    46px 46px,
    46px 46px,
    auto;
}
.visual {
  width: min(100%, 650px);
}
h2 {
  font-size: clamp(28px, 2.7vw, 46px);
  margin: 36px 0 13px;
}
h2 span {
  color: var(--color-primary);
}
@media (max-width: 850px) {
  .auth {
    grid-template-columns: 1fr;
  }
  section {
    padding: 30px var(--space-gutter);
  }
  aside {
    display: none;
  }
  .account {
    padding-top: 36px;
  }
}
</style>
