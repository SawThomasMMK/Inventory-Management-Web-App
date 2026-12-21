<script setup>
import { computed } from 'vue'
import {
  Chart as ChartJS,
  Tooltip,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Filler,
} from 'chart.js'
import { Line } from 'vue-chartjs'
import {
  BanknotesIcon,
  ClipboardDocumentListIcon,
  UsersIcon,
  CubeIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ClockIcon,
} from '@heroicons/vue/24/outline'
import { request } from '@/api/apiClient'
import { useLoader } from '@/composables/useRecords'
import { money, dateLabel } from '@/format'
import PageHeader from '@/components/PageHeader.vue'
import DataState from '@/components/DataState.vue'
import Button from '@/components/Button.vue'

ChartJS.register(Tooltip, LineElement, CategoryScale, LinearScale, PointElement, Filler)

const source = useLoader(async (signal) => {
  const result = await request('dashboard/stats', { signal })
  return result.data || result
})
const stats = computed(() => source.data || {})
const metrics = [
  ['Total sales', 'total_sales', BanknotesIcon, 'orders'],
  ['Total orders', 'total_orders', ClipboardDocumentListIcon, 'orders'],
  ['Customers', 'total_customers', UsersIcon, 'customers'],
  ['Products', 'total_products', CubeIcon, 'products'],
]
const sales = computed(() => stats.value.sales_over_time || [])
const products = computed(() => stats.value.top_products || [])
const maxRevenue = computed(() =>
  Math.max(1, ...products.value.map((p) => Number(p.total_revenue))),
)
const color = (token) =>
  getComputedStyle(document.documentElement)
    .getPropertyValue('--color-' + token)
    .trim()
const primary = color('primary')
const chart = computed(() => ({
  labels: sales.value.map((point) => dateLabel(point.date, false)),
  datasets: [
    {
      label: 'Sales',
      data: sales.value.map((point) => Number(point.total_sales)),
      borderColor: primary,
      backgroundColor: ({ chart }) => {
        const gradient = chart.ctx.createLinearGradient(0, 0, 0, chart.height)
        gradient.addColorStop(0, primary + '45')
        gradient.addColorStop(1, primary + '00')
        return gradient
      },
      fill: true,
      tension: 0.32,
      pointBackgroundColor: primary,
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: sales.value.length > 35 ? 0 : 4,
      pointHoverRadius: 6,
    },
  ],
}))
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: matchMedia('(prefers-reduced-motion: reduce)').matches
    ? false
    : { duration: 900, easing: 'easeOutQuart' },
  interaction: { intersect: false, mode: 'index' },
  plugins: { tooltip: { callbacks: { label: (context) => money(context.parsed.y) } } },
  scales: {
    x: {
      grid: { display: false },
      border: { display: false },
      ticks: { maxTicksLimit: 6, maxRotation: 0, color: color('muted') },
    },
    y: {
      beginAtZero: true,
      grid: { color: color('line') },
      border: { display: false },
      ticks: {
        maxTicksLimit: 6,
        color: color('muted'),
        callback: (value) => '$' + value.toLocaleString('en-US', { notation: 'compact' }),
      },
    },
  },
}
</script>

<template>
  <PageHeader title="Dashboard" subtitle="Your sales, inventory, and service activity.">
    <Button @click="source.reload" :busy="source.loading"><ArrowPathIcon />Refresh</Button>
  </PageHeader>
  <DataState
    v-if="source.failure || !source.data"
    class="panel"
    :failure="source.failure"
    :loading="source.loading"
    @retry="source.reload"
  />
  <div v-else class="overview">
    <section class="metrics" aria-label="Totals">
      <RouterLink
        v-for="([title, key, icon, path], i) in metrics"
        :key="key"
        :to="'/' + path"
        class="panel metric"
        :style="{ '--delay': i * 0.07 + 's' }"
      >
        <span><component :is="icon" />{{ title }}</span>
        <strong>{{
          key === 'total_sales'
            ? money(stats[key])
            : stats[key] != null
              ? Number(stats[key]).toLocaleString('en-US')
              : '—'
        }}</strong>
      </RouterLink>
    </section>

    <div class="charts">
      <section class="panel enter">
        <h2>Sales over time</h2>
        <div v-if="sales.length" class="graph">
          <Line
            :data="chart"
            :options="chartOptions"
            aria-label="Sales over time"
            aria-describedby="sales-values"
          />
          <ul id="sales-values" class="sr-only">
            <li v-for="entry in sales" :key="entry.date">
              {{ dateLabel(entry.date) }} · {{ money(entry.total_sales) }}
            </li>
          </ul>
        </div>
        <p v-else class="empty">Sales will appear here as orders come in.</p>
      </section>
      <section class="panel enter" style="--delay: 0.1s">
        <h2>Top products</h2>
        <p class="muted">By revenue</p>
        <ol v-if="products.length" class="ranking" tabindex="0" aria-label="Product revenue">
          <li v-for="(product, index) in products" :key="product.id">
            <div>
              <span>{{ product.name }}</span
              ><b>{{ money(product.total_revenue) }}</b>
            </div>
            <div class="track">
              <div
                :style="{
                  width: Math.max(0, (product.total_revenue / maxRevenue) * 100) + '%',
                  '--delay': index * 0.075 + 's',
                }"
              ></div>
            </div>
          </li>
        </ol>
        <p v-else class="empty">No product sales yet.</p>
      </section>
    </div>
    <section class="panel activity enter" style="--delay: 0.15s">
      <div class="activity-title">
        <h2>Recent activity</h2>
        <RouterLink class="text-link" to="/history">View history <ArrowRightIcon /></RouterLink>
      </div>
      <p v-if="!stats.recent_activity?.length" class="empty">No recent activity.</p>
      <ul v-else>
        <li v-for="(entry, index) in stats.recent_activity" :key="index">
          <ClockIcon />
          <div>
            <strong>{{ entry.subject || entry.customer_name }}</strong>
            <p v-if="entry.order_number" class="muted">{{ entry.order_number }}</p>
          </div>
          <p>{{ entry.notes || entry.activity }}</p>
          <span class="muted">{{ dateLabel(entry.created_at || entry.service_date) }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.overview {
  --gap: clamp(14px, 1.5vw, 24px);
  display: grid;
  gap: var(--gap);
  grid-template-columns: minmax(0, 1fr);
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.panel {
  padding: var(--space-gutter);
}
.metrics,
.charts {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--gap);
}
.metric {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 19px;
  animation: enter 0.48s var(--ease) var(--delay) backwards;
}
.metric:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 22px #14274a12;
}
.metric span {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-muted);
}
.metric svg {
  width: 38px;
  height: 38px;
  background: var(--color-tint);
  color: var(--color-primary);
  padding: 8px;
  border-radius: 12px;
}
.metric:first-child {
  background: linear-gradient(120deg, var(--color-hover), var(--color-primary) 65%, #467aff);
  color: white;
  border-color: transparent;
}
.metric:first-child span,
.metric:first-child svg {
  color: white;
}
.metric:first-child svg {
  background: #ffffff26;
}
.metric:nth-child(3) svg {
  color: var(--color-success);
  background: #dcf8ed;
}
.metric:nth-child(4) svg {
  color: var(--color-warning);
  background: #fff1de;
}
.metric strong {
  font: 800 clamp(24px, 2.15vw, 36px)/1.15 var(--font-display);
  letter-spacing: -0.04em;
}
.charts {
  grid-template-columns: minmax(0, 1.6fr) minmax(300px, 1fr);
}
.graph {
  height: 245px;
  position: relative;
  margin: 28px 0 0;
}
.empty {
  padding: 54px 0;
  color: var(--color-muted);
  text-align: center;
  font-size: 15px;
}
.ranking {
  margin-top: 22px;
  max-height: 232px;
  overflow: auto;
}
.ranking li + li {
  margin-top: 11px;
}
.ranking li > div:first-child,
.activity-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
}
.ranking b {
  flex: none;
}
.track {
  height: 8px;
  background: var(--color-tint);
  border-radius: 8px;
  margin-top: 8px;
}
.track div {
  background: var(--color-primary);
  height: 100%;
  border-radius: 8px;
  transform-origin: left;
  animation: grow 0.85s var(--ease) var(--delay) backwards;
}
@keyframes grow {
  from {
    transform: scaleX(0);
  }
}
.muted {
  font-size: 14px;
  margin-top: 4px;
}
.text-link {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}
.activity-title {
  margin-bottom: 18px;
  flex-wrap: wrap;
}
.activity li {
  display: grid;
  grid-template-columns: 24px 1fr 2fr auto;
  gap: 20px;
  align-items: center;
  font-size: 15px;
  border-top: 1px solid var(--color-line);
  padding: 16px 0;
}
.activity li:last-child {
  padding-bottom: 0;
}
.activity li svg {
  width: 22px;
  color: var(--color-primary);
}
@media (max-width: 1120px) {
  .metric {
    padding: 16px;
  }
}
@media (max-width: 820px), (min-width: 961px) and (max-width: 1080px) {
  .metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .charts {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .metric {
    padding: 14px;
    gap: 14px;
  }
  .metric span {
    font-size: 13px;
    gap: 6px;
  }
  .metric svg {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    padding: 5px;
  }
  .metric strong {
    font-size: clamp(17px, 4.7vw, 24px);
  }
  .activity li {
    grid-template-columns: 1fr auto;
    gap: 8px;
  }
  .activity li svg {
    display: none;
  }
  .activity li > p {
    grid-row: 2;
    grid-column: 1/-1;
  }
  .activity li span {
    font-size: 12px;
  }
}
</style>
