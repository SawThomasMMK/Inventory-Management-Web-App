<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  ArrowRightIcon,
  Bars3Icon,
  XMarkIcon,
  PlusIcon,
  CubeIcon,
  ClipboardDocumentListIcon,
  UserGroupIcon,
  ChartBarIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline'
import { PlayIcon } from '@heroicons/vue/24/solid'
import Brand from '@/components/Brand.vue'
import ParcelScene from '@/components/ParcelScene.vue'

const links = { overview: 'Overview', features: 'Features', demo: 'How it works', faq: 'FAQ' }
const features = [
  [CubeIcon, 'Inventory tracking', 'Check quantities, update prices, and manage your catalog.'],
  [
    ClipboardDocumentListIcon,
    'Order management',
    'Follow each order from the first item to completion.',
  ],
  [UserGroupIcon, 'Team coordination', 'Assign service teams and see who’s handling each job.'],
  [
    ChartBarIcon,
    'Sales insights',
    'Spot sales trends and see which products bring in the most revenue.',
  ],
]
const questions = [
  [
    'What can I manage in Stockflow?',
    'Keep your product catalog, stock counts, customer details, orders, and service teams in one workspace. The dashboard shows total sales, top products, and recent activity.',
  ],
  [
    'How do I get started?',
    'Create an account, then open Products to add your inventory. Add a customer before creating your first order. You can add employees and service teams whenever you need them.',
  ],
  [
    'Can I assign a team to an order?',
    'Yes. Select the service option when you create or edit an order. Choose a team, an employee, and a service status. You can update these as the job progresses.',
  ],
  [
    'Can I use Stockflow on my phone?',
    'Yes. Open Stockflow in your mobile browser. Tables adapt into labeled records so you can look up orders, check quantities, and update products on smaller screens.',
  ],
]
const demoSteps = [
  ['Add a product', 'Enter your stock count and unit price to start a catalog.'],
  ['Create an order', 'Select a customer and add the products they ordered.'],
  ['Assign a team', 'Choose who will handle the installation and update the order status.'],
]
const step = ref(0)
const active = ref('overview')
const menu = ref(false)
const toggle = ref(null)
const home = ref(null)
let reveals
function updateNav() {
  active.value =
    Object.keys(links)
      .filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= 150)
      .pop() || 'overview'
}
function closeMenu() {
  if (menu.value) {
    menu.value = false
    toggle.value.focus()
  }
}
async function toggleMenu() {
  menu.value = !menu.value
  if (menu.value) {
    await nextTick()
    home.value.querySelector('#site-nav a').focus()
  }
}
onMounted(() => {
  reveals = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view')
          reveals.unobserve(entry.target)
        }
    },
    { rootMargin: '0px 0px -4%' },
  )
  home.value.querySelectorAll('[data-reveal]').forEach((el) => reveals.observe(el))
  updateNav()
  window.addEventListener('scroll', updateNav, { passive: true })
})
onBeforeUnmount(() => {
  reveals?.disconnect()
  window.removeEventListener('scroll', updateNav)
})
</script>

<template>
  <div ref="home" class="home" @keydown.esc="closeMenu">
    <header
      class="site-header"
      @focusout="!$event.currentTarget.contains($event.relatedTarget) && (menu = false)"
    >
      <div class="wrap topbar">
        <Brand @click="menu = false" />
        <nav id="site-nav" :class="{ open: menu }" aria-label="Main navigation">
          <RouterLink
            v-for="(text, id) in links"
            :key="id"
            :to="'/#' + id"
            :aria-current="active === id ? 'location' : null"
            @click="menu = false"
            >{{ text }}</RouterLink
          >
        </nav>
        <div class="account">
          <RouterLink class="login" to="/login">Log in</RouterLink>
          <RouterLink class="btn primary" to="/register">Get started <ArrowRightIcon /></RouterLink>
          <button
            ref="toggle"
            class="icon-btn menu-toggle"
            :aria-label="menu ? 'Close menu' : 'Open menu'"
            :aria-expanded="menu"
            aria-controls="site-nav"
            @click="toggleMenu"
          >
            <XMarkIcon v-if="menu" /><Bars3Icon v-else />
          </button>
        </div>
      </div>
    </header>

    <main>
      <section class="hero" id="overview">
        <div class="wrap hero-layout">
          <div class="copy">
            <p class="eyebrow enter"><i></i> Inventory management</p>
            <h1 class="enter" style="--delay: 0.08s">
              Inventory in<br /><span>perfect sync.</span>
            </h1>
            <p class="lead enter" style="--delay: 0.16s">
              Track stock, manage orders, and coordinate your service teams in one connected
              workspace.
            </p>
            <div class="ctas enter" style="--delay: 0.24s">
              <RouterLink to="/register" class="btn large primary"
                >Get started <ArrowRightIcon
              /></RouterLink>
              <RouterLink to="/#demo" class="btn large"
                ><span class="play"><PlayIcon /></span>View demo</RouterLink
              >
            </div>
          </div>
          <div class="art"><ParcelScene /></div>
        </div>
      </section>

      <section class="wrap features" aria-label="Features" id="features">
        <article
          v-for="([icon, title, text], index) in features"
          :key="title"
          data-reveal
          :style="{ '--delay': index * 0.07 + 's' }"
        >
          <div class="feature-icon"><component :is="icon" /></div>
          <h2>{{ title }}</h2>
          <p>{{ text }}</p>
        </article>
      </section>

      <section class="tour" id="demo">
        <div class="wrap demo-layout">
          <div data-reveal>
            <p class="eyebrow">How it works</p>
            <h2>From shelf to service.</h2>
            <button
              v-for="([title, description], i) in demoSteps"
              :key="title"
              :aria-pressed="step === i"
              @click="step = i"
              class="step"
            >
              <span>{{ i + 1 }}</span
              ><span
                ><strong>{{ title }}</strong
                >{{ description }}</span
              >
            </button>
          </div>
          <div class="demo-frame" data-reveal>
            <div class="panel preview">
              <div class="preview-top"><Brand /><span>Sample data</span></div>
              <div :key="step" class="enter" aria-live="polite">
                <div class="demo-row">
                  <h3>{{ ['Products', 'Order #1048', 'Service assignment'][step] }}</h3>
                  <span class="tag">{{ ['In stock', 'Processing', 'Assigned'][step] }}</span>
                </div>
                <div class="item">
                  <span class="feature-icon"><CubeIcon /></span>
                  <div>
                    <strong>Studio monitor</strong>
                    <p>SKU 0248</p>
                  </div>
                  <b>$249.00</b>
                </div>
                <div
                  v-for="[label, value] of [
                    [
                      ['Quantity', '24 units'],
                      ['Unit price', '$249.00'],
                    ],
                    [
                      ['Customer', 'Alex Lee'],
                      ['Order total · 2 units', '$498.00'],
                    ],
                    [
                      ['Service team', 'North team'],
                      ['Handled by', 'Sam Chen'],
                    ],
                  ][step]"
                  :key="label"
                  class="demo-row"
                >
                  <span>{{ label }}</span
                  ><b>{{ value }}</b>
                </div>
              </div>
              <button class="btn primary w-full" @click="step = (step + 1) % 3">
                {{ ['Create an order', 'Assign a team', 'Replay demo'][step] }}
                <ArrowPathIcon v-if="step === 2" /><ArrowRightIcon v-else />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="wrap faq" id="faq" data-reveal>
        <div>
          <p class="eyebrow">FAQ</p>
          <h2>Common questions</h2>
        </div>
        <div>
          <details v-for="[q, a] of questions" :key="q" name="questions">
            <summary>{{ q }}<PlusIcon /></summary>
            <p class="enter">{{ a }}</p>
          </details>
        </div>
      </section>
      <section class="closing">
        <div class="wrap" data-reveal>
          <h2>Get your inventory in sync.</h2>
          <RouterLink to="/register" class="btn large">Get started <ArrowRightIcon /></RouterLink>
        </div>
      </section>
    </main>
    <footer class="wrap">
      <Brand /><RouterLink to="/login">Log in</RouterLink
      ><RouterLink to="/#overview">Back to top ↑</RouterLink>
    </footer>
  </div>
</template>

<style scoped>
.home {
  --pad: clamp(24px, 6.7vw, 108px);
}
.wrap {
  max-width: var(--space-page-max);
  width: calc(100% - var(--pad) * 2);
  margin: auto;
}
.site-header {
  position: sticky;
  top: 0;
  z-index: var(--layer-header);
  background: #fffffffa;
  border-bottom: 1px solid var(--color-line);
}
.topbar,
.account,
nav,
footer {
  display: flex;
  align-items: center;
}
.topbar {
  height: 84px;
  justify-content: space-between;
}
nav,
.account,
footer {
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -0.012em;
}
nav {
  gap: clamp(24px, 2.8vw, 48px);
  color: #41506b;
}
nav a {
  position: relative;
  padding: 11px 0;
}
nav a:after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 0;
  right: 0;
  background: currentColor;
  height: 2px;
  transform: scaleX(0);
  transition: transform 0.25s var(--ease);
  border-radius: 100px;
}
nav a[aria-current],
nav a:hover {
  color: var(--color-primary);
}
nav a:hover:after,
nav a[aria-current]:after {
  transform: scaleX(1);
}
.account {
  gap: 27px;
}
.menu-toggle {
  display: none;
}
.hero {
  overflow: clip;
  background:
    radial-gradient(ellipse 55% 85% at 78% 65%, #dfebff 0%, transparent 92%),
    linear-gradient(108deg, #fff 18%, #f5f9ff 92%);
  position: relative;
  border-bottom: 1px solid var(--color-line);
}
.hero:before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(#5582de17 1px, transparent 1px),
    linear-gradient(90deg, #5582de17 1px, transparent 1px);
  background-size: 52px 52px;
  mask-image: linear-gradient(95deg, transparent 27%, #000 76%);
  pointer-events: none;
}
.hero-layout {
  position: relative;
  display: grid;
  align-items: center;
  grid-template-columns: 46% 54%;
  padding: clamp(44px, 4.1vw, 65px) 0;
}
.copy {
  position: relative;
  z-index: 1;
}
.eyebrow {
  color: var(--color-primary);
  font-weight: 750;
  font-size: 13px;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  display: flex;
  gap: 11px;
  align-items: center;
}
.eyebrow i {
  width: 8px;
  height: 8px;
  display: inline-block;
  margin-left: 4px;
  background: var(--color-primary);
  box-shadow: 0 0 0 5px #e1ebff;
  border-radius: 50%;
}
h1 {
  font-size: clamp(55px, 6.18vw, 91px);
  line-height: 1.055;
  letter-spacing: -0.055em;
  margin: 22px 0 24px;
}
h1 span {
  color: var(--color-primary);
}
.lead {
  font-size: clamp(17px, 1.45vw, 21px);
  letter-spacing: -0.018em;
  line-height: 1.6;
  max-width: 24em;
  color: var(--color-muted);
}
.ctas {
  margin-top: 34px;
  display: flex;
  gap: 15px;
}
.ctas .primary {
  box-shadow:
    0 6px 16px #2157eb30,
    inset 0 1px 0 #ffffff30;
}
.play {
  width: 21px;
  height: 21px;
  border: 1.9px solid;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.play svg {
  width: 11px;
  margin-left: 1px;
}
.art {
  margin-right: -6%;
  margin-left: -3%;
  animation: assemble 0.85s var(--ease);
}
@keyframes assemble {
  from {
    opacity: 0;
    transform: translate(24px, 18px) scale(0.94);
  }
}
.features {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding: 48px 0 56px;
  gap: 0;
}
article {
  position: relative;
  padding: 0 clamp(23px, 2.7vw, 42px);
}
article:first-child {
  padding-left: 0;
}
article:last-child {
  padding-right: 0;
}
article + article:before {
  content: '';
  position: absolute;
  left: 0;
  top: 5%;
  height: 90%;
  width: 1px;
  background: var(--color-line);
}
.feature-icon {
  width: 50px;
  height: 50px;
  color: var(--color-primary);
  display: grid;
  place-items: center;
  background: var(--color-tint);
  border-radius: 14px;
  flex: none;
  transition: transform 0.35s var(--ease);
}
.feature-icon svg {
  width: 28px;
  stroke-width: 1.7;
}
article:hover .feature-icon {
  transform: translateY(-5px) rotate(-7deg);
}
article h2 {
  font-size: clamp(17px, 1.45vw, 21px);
  margin: 18px 0 9px;
  letter-spacing: -0.03em;
}
article p,
details p,
.step {
  color: var(--color-muted);
  font-size: 15px;
  line-height: 1.58;
}
.tour {
  background: var(--color-canvas);
  border-block: 1px solid var(--color-line);
}
.demo-layout,
.faq {
  display: grid;
  grid-template-columns: 0.87fr 1.13fr;
  gap: 8%;
  padding: 100px 0;
}
.tour h2,
.faq h2,
.closing h2 {
  font-size: clamp(32px, 3.5vw, 54px);
  letter-spacing: -0.055em;
  margin: 14px 0 30px;
}
.step {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  width: 100%;
  text-align: left;
  padding: 15px 10px 15px 0;
  border-bottom: 1px solid var(--color-line);
}
.step > span:first-child {
  width: 36px;
  height: 36px;
  line-height: 36px;
  background: #e2e9f6;
  color: var(--color-muted);
  border-radius: 50%;
  text-align: center;
  flex: none;
  font-weight: 700;
  transition:
    background 0.25s,
    color 0.25s;
}
.step strong {
  display: block;
  font-size: 18px;
  color: var(--color-ink);
  margin-bottom: 4px;
  letter-spacing: -0.02em;
}
.step:hover strong,
.step[aria-pressed='true'] strong {
  color: var(--color-primary);
}
.step[aria-pressed='true'] > span:first-child {
  background: var(--color-primary);
  color: white;
}
.demo-frame {
  display: grid;
  place-items: center;
  border-radius: 28px;
  background:
    repeating-linear-gradient(135deg, #d6e4ff 0px, #d6e4ff 1px, transparent 1px, transparent 18px),
    #e0ebff;
  padding: clamp(18px, 3.5vw, 60px);
  min-width: 0;
}
.preview {
  width: min(100%, 450px);
  padding: clamp(16px, 2.1vw, 32px);
  box-shadow: 0 24px 60px #173e9118;
}
.preview-top,
.demo-row,
.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.preview-top {
  padding-bottom: 22px;
  border-bottom: 1px solid var(--color-line);
  font-size: 13px;
  color: var(--color-muted);
}
.preview-top .brand {
  font-size: 19px;
  color: var(--color-ink);
}
.item {
  background: var(--color-canvas);
  padding: 18px 12px;
  border-radius: 12px;
  margin-bottom: 12px;
}
.item b {
  margin-left: auto;
}
.item p,
.demo-row > span {
  font-size: 14px;
  color: var(--color-muted);
}
.demo-row {
  padding: 9px 0;
}
.demo-row:first-child {
  padding: 24px 0 17px;
}
.demo-row .tag {
  font-size: 12px;
  background: #e0f8ef;
  color: var(--color-success);
  border-radius: 30px;
  padding: 5px 11px;
  font-weight: 650;
}
.preview button {
  margin-top: 21px;
}
details {
  border-bottom: 1px solid var(--color-line);
}
summary {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 18px;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
  padding: 23px 0;
}
summary::-webkit-details-marker {
  display: none;
}
summary:hover,
details[open] summary {
  color: var(--color-primary);
}
summary svg {
  width: 22px;
  transition: transform 0.35s var(--ease);
}
details[open] summary svg {
  transform: rotate(135deg);
}
details p {
  padding-bottom: 24px;
  max-width: 62ch;
}
.closing {
  background: var(--color-primary);
  color: white;
}
.closing .wrap {
  display: flex;
  align-items: center;
  gap: 30px;
  justify-content: space-between;
  padding: 64px 0;
}
.closing h2 {
  margin: 0;
}
footer {
  padding: 40px 0;
  gap: 28px;
}
footer .brand {
  margin-right: auto;
}
@media (prefers-reduced-motion: no-preference) {
  [data-reveal] {
    transform: translateY(22px);
    transition: transform 0.65s var(--ease) var(--delay, 0s);
  }
  .in-view[data-reveal] {
    transform: none;
  }
  .features article:not(.in-view) .feature-icon {
    transform: scale(0.8) rotate(-12deg);
  }
}
@media (max-width: 1080px) {
  .home {
    --pad: 5vw;
  }
  .account {
    gap: 18px;
  }
  nav {
    gap: 22px;
  }
  .art {
    margin-right: -5%;
  }
  h1 {
    font-size: 6.55vw;
  }
  .ctas {
    gap: 10px;
  }
  .ctas .btn {
    padding-inline: 17px;
  }
  .features {
    grid-template-columns: 1fr 1fr;
    row-gap: 35px;
  }
  article:nth-child(odd) {
    padding-left: 0;
  }
  article:nth-child(odd):before {
    display: none;
  }
  article {
    padding-left: 35px;
  }
  .demo-layout,
  .faq {
    gap: 4%;
  }
}
@media (max-width: 900px) {
  .topbar {
    height: 72px;
  }
  .menu-toggle {
    display: inline-flex;
  }
  nav {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: white;
    box-shadow: 0 20px 26px #152b4b12;
    padding: 8px var(--pad) 20px;
    border-block: 1px solid var(--color-line);
  }
  nav.open {
    display: grid;
    gap: 5px;
    animation: enter 0.3s var(--ease);
  }
  nav a {
    justify-self: start;
  }
  .demo-layout,
  .faq {
    grid-template-columns: 1fr;
    gap: 26px;
    padding: 62px 0;
  }
}
@media (max-width: 780px) {
  .hero-layout {
    grid-template-columns: 1fr;
    text-align: center;
    padding: 55px 0 25px;
  }
  .hero:before {
    mask-image: linear-gradient(transparent 25%, black);
  }
  .hero {
    background: radial-gradient(ellipse 100% 53% at 50% 82%, #dfeaff, transparent), white;
  }
  .lead {
    margin: auto;
    max-width: 27em;
  }
  .eyebrow,
  .ctas {
    justify-content: center;
  }
  .ctas {
    margin-top: 25px;
  }
  .art {
    width: min(100%, 520px);
    margin: 30px auto 0;
  }
  .copy h1 {
    font-size: clamp(44px, 13vw, 74px);
    margin: 16px 0 18px;
  }
  .tour h2,
  .faq h2 {
    text-align: center;
  }
  .closing .wrap {
    flex-direction: column;
    text-align: center;
  }
  .faq h2 {
    margin-bottom: 0;
  }
  footer {
    gap: 16px;
    font-size: 14px;
  }
}
@media (max-width: 560px) {
  .topbar {
    height: 65px;
  }
  .account {
    gap: 7px;
  }
  .account .btn {
    display: none;
  }
  .login {
    padding: 8px;
  }
  .eyebrow {
    font-size: 11px;
  }
  .lead {
    font-size: 16px;
    max-width: 22em;
  }
  .ctas .btn {
    padding-inline: 14px;
  }
  .art {
    width: 105%;
    margin-inline: -2.5%;
  }
  .features {
    gap: 26px 18px;
    padding: 40px 0;
  }
  article,
  article:nth-child(even) {
    padding: 0;
  }
  article + article:before {
    display: none;
  }
  article p {
    font-size: 14px;
  }
  .feature-icon {
    width: 43px;
    height: 43px;
  }
  .feature-icon svg {
    width: 24px;
  }
  .demo-frame {
    padding: 10px;
  }
  .preview {
    font-size: 14px;
  }
  .item .feature-icon {
    display: none;
  }
  .preview-top .brand {
    font-size: 16px;
  }
  .demo-row h3 {
    font-size: 16px;
  }
  footer {
    flex-wrap: wrap;
  }
  footer .brand {
    font-size: 18px;
  }
}
@media (max-width: 360px) {
  .ctas {
    flex-direction: column;
  }
  .preview {
    padding: 12px;
  }
  .preview-top {
    font-size: 11px;
  }
}
</style>
