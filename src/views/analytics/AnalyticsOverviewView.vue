<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import { Bar, Line } from 'vue-chartjs'
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from 'chart.js'
import Skeleton from 'primevue/skeleton'
import Panel from 'primevue/panel'
import { getAnalyticsOverview } from '@/services/analytics.service'
import { extractErrorMessage } from '@/services/api'
import type { AnalyticsOverview } from '@/types/api'
import { formatNumber } from '@/utils/format'
import LoadError from '@/components/common/LoadError.vue'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Filler)

const overview = ref<AnalyticsOverview | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)

async function load(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    overview.value = await getAnalyticsOverview()
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function cssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

const primary = cssVar('--p-primary-500', '#10b981')
const primarySoft = cssVar('--p-primary-100', '#d1fae5')
const gridColor = cssVar('--p-surface-200', '#e2e8f0')
const tickColor = cssVar('--p-surface-500', '#64748b')

const totalLast30Days = computed(
  () => overview.value?.last30Days.reduce((sum, day) => sum + day.count, 0) ?? 0,
)

const topCountriesData = computed(() => ({
  labels: overview.value?.topCountries.map((c) => c.country) ?? [],
  datasets: [
    {
      label: 'Visitors',
      backgroundColor: primary,
      borderRadius: 4,
      maxBarThickness: 40,
      data: overview.value?.topCountries.map((c) => c.count) ?? [],
    },
  ],
}))

const last30DaysData = computed(() => ({
  labels: overview.value?.last30Days.map((d) => dayjs(d.day).format('DD MMM')) ?? [],
  datasets: [
    {
      label: 'Visits',
      borderColor: primary,
      backgroundColor: primarySoft,
      pointRadius: 0,
      pointHoverRadius: 4,
      tension: 0.3,
      fill: true,
      data: overview.value?.last30Days.map((d) => d.count) ?? [],
    },
  ],
}))

const scales = {
  x: { grid: { display: false }, ticks: { color: tickColor, maxRotation: 0, autoSkipPadding: 16 } },
  y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: tickColor, precision: 0 } },
}

const lineOptions: ChartOptions<'line'> = {
  responsive: true,
  maintainAspectRatio: false,
  locale: 'id-ID',
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: false } },
  scales,
}

const barOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  locale: 'id-ID',
  plugins: { legend: { display: false } },
  scales,
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold text-surface-900">Analytics Overview</h1>

    <div v-if="loading" class="flex flex-col gap-4" aria-busy="true" aria-label="Memuat analytics">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton v-for="n in 3" :key="n" height="6rem" />
      </div>
      <Skeleton height="20rem" />
    </div>

    <LoadError v-else-if="loadError" :message="loadError" @retry="load" />

    <template v-else-if="overview">
      <dl
        class="grid grid-cols-1 divide-y divide-surface-200 rounded-lg border border-surface-200 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div class="p-5">
          <dt class="text-sm text-surface-600">Total Visitors</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-surface-900">
            {{ formatNumber(overview.totalVisitors) }}
          </dd>
        </div>
        <div class="p-5">
          <dt class="text-sm text-surface-600">Total Visits</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-surface-900">
            {{ formatNumber(overview.totalVisits) }}
          </dd>
        </div>
        <div class="p-5">
          <dt class="text-sm text-surface-600">Visits 30 hari terakhir</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-surface-900">
            {{ formatNumber(totalLast30Days) }}
          </dd>
        </div>
      </dl>

      <Panel header="Visits — 30 Hari Terakhir">
        <div v-if="totalLast30Days > 0" class="relative h-72 min-w-0">
          <Line
            :data="last30DaysData"
            :options="lineOptions"
            role="img"
            :aria-label="`Grafik kunjungan 30 hari terakhir, total ${formatNumber(totalLast30Days)} visits`"
          />
        </div>
        <p v-else class="py-8 text-center text-sm text-surface-600">
          Belum ada kunjungan dalam 30 hari terakhir. Data akan muncul setelah snippet terpasang di
          website.
        </p>
      </Panel>

      <Panel header="Top Countries">
        <div v-if="overview.topCountries.length > 0" class="relative h-72 min-w-0">
          <Bar
            :data="topCountriesData"
            :options="barOptions"
            role="img"
            :aria-label="`Negara teratas: ${overview.topCountries.map((c) => `${c.country} ${c.count}`).join(', ')}`"
          />
        </div>
        <p v-else class="py-8 text-center text-sm text-surface-600">
          Belum ada data negara. Lokasi visitor tercatat otomatis saat mereka mengunjungi website.
        </p>
      </Panel>
    </template>
  </div>
</template>
