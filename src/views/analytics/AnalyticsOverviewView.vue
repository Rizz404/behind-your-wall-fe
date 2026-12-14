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
import { useTheme } from '@/composables/useTheme'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Tooltip, Filler)

const { isDark } = useTheme()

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

const palette = computed(() => {
  const dark = isDark.value
  return {
    primary: cssVar(dark ? '--p-primary-400' : '--p-primary-500', '#10b981'),
    primarySoft: cssVar(dark ? '--p-primary-900' : '--p-primary-100', '#d1fae5'),
    grid: cssVar(dark ? '--p-surface-700' : '--p-surface-200', '#e2e8f0'),
    tick: cssVar(dark ? '--p-surface-400' : '--p-surface-500', '#64748b'),
  }
})

const totalLast30Days = computed(
  () => overview.value?.last30Days.reduce((sum, day) => sum + day.count, 0) ?? 0,
)

const topCountriesData = computed(() => ({
  labels: overview.value?.topCountries.map((c) => c.country) ?? [],
  datasets: [
    {
      label: 'Visitors',
      backgroundColor: palette.value.primary,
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
      borderColor: palette.value.primary,
      backgroundColor: palette.value.primarySoft,
      pointRadius: 0,
      pointHoverRadius: 4,
      tension: 0.3,
      fill: true,
      data: overview.value?.last30Days.map((d) => d.count) ?? [],
    },
  ],
}))

const scales = computed(() => ({
  x: {
    grid: { display: false },
    border: { color: palette.value.grid },
    ticks: { color: palette.value.tick, maxRotation: 0, autoSkipPadding: 16 },
  },
  y: {
    beginAtZero: true,
    border: { color: palette.value.grid },
    grid: { color: palette.value.grid },
    ticks: { color: palette.value.tick, precision: 0 },
  },
}))

const lineOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  locale: 'id-ID',
  interaction: { mode: 'index', intersect: false },
  plugins: { legend: { display: false } },
  scales: scales.value,
}))

const barOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  locale: 'id-ID',
  plugins: { legend: { display: false } },
  scales: scales.value,
}))

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-xl font-semibold text-ink">Analytics Overview</h1>

    <div v-if="loading" class="flex flex-col gap-4" aria-busy="true" aria-label="Memuat analytics">
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton v-for="n in 3" :key="n" height="6rem" />
      </div>
      <Skeleton height="20rem" />
    </div>

    <LoadError v-else-if="loadError" :message="loadError" @retry="load" />

    <template v-else-if="overview">
      <dl
        class="grid grid-cols-1 divide-y divide-line rounded-lg border border-line bg-panel sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        <div class="p-5">
          <dt class="text-sm text-ink-muted">Total Visitors</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-ink">
            {{ formatNumber(overview.totalVisitors) }}
          </dd>
        </div>
        <div class="p-5">
          <dt class="text-sm text-ink-muted">Total Visits</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-ink">
            {{ formatNumber(overview.totalVisits) }}
          </dd>
        </div>
        <div class="p-5">
          <dt class="text-sm text-ink-muted">Visits 30 hari terakhir</dt>
          <dd class="mt-1 text-3xl font-semibold tabular-nums text-ink">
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
        <p v-else class="py-8 text-center text-sm text-ink-muted">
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
        <p v-else class="py-8 text-center text-sm text-ink-muted">
          Belum ada data negara. Lokasi visitor tercatat otomatis saat mereka mengunjungi website.
        </p>
      </Panel>
    </template>
  </div>
</template>
