<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import DataTable, { type DataTablePageEvent, type DataTableRowClickEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import Skeleton from 'primevue/skeleton'
import { listVisitorsSummary } from '@/services/visitors.service'
import { extractErrorMessage } from '@/services/api'
import type { VisitorSummary } from '@/types/api'
import { formatDateTime, formatNumber } from '@/utils/format'
import LoadError from '@/components/common/LoadError.vue'

const router = useRouter()

const visitors = ref<VisitorSummary[]>([])
const total = ref(0)
const loading = ref(false)
const loadError = ref<string | null>(null)

const query = reactive({
  skip: 0,
  take: 25,
  country: '',
  from: null as Date | null,
  to: null as Date | null,
})

const hasFilter = computed(() => !!query.country || !!query.from || !!query.to)

async function loadVisitors(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    const result = await listVisitorsSummary({
      skip: query.skip,
      take: query.take,
      country: query.country.trim().toUpperCase() || undefined,
      from: query.from ? dayjs(query.from).startOf('day').toISOString() : undefined,
      to: query.to ? dayjs(query.to).endOf('day').toISOString() : undefined,
    })
    visitors.value = result.items
    total.value = result.total
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function applyFilter(): void {
  query.skip = 0
  loadVisitors()
}

function resetFilter(): void {
  query.country = ''
  query.from = null
  query.to = null
  query.skip = 0
  loadVisitors()
}

function onPage(event: DataTablePageEvent): void {
  query.skip = event.first
  query.take = event.rows
  loadVisitors()
}

function onRowClick(event: DataTableRowClickEvent): void {
  const target = event.originalEvent.target as HTMLElement | null
  if (target?.closest('a')) return
  const visitor = event.data as VisitorSummary
  router.push({ name: 'visitor-detail', params: { fingerprintId: visitor.fingerprintId } })
}

onMounted(loadVisitors)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h1 class="text-xl font-semibold text-surface-900">Visitors</h1>
      <p v-if="!loadError && total > 0" class="text-sm tabular-nums text-surface-600">
        {{ formatNumber(total) }} visitor
      </p>
    </div>

    <form
      class="flex flex-wrap items-end gap-3 rounded-lg border border-surface-200 bg-white p-4"
      role="search"
      aria-label="Filter visitors"
      @submit.prevent="applyFilter"
    >
      <div class="flex w-full flex-col gap-1 sm:w-40">
        <label for="filter-country" class="text-sm font-medium text-surface-700">Country</label>
        <InputText
          id="filter-country"
          v-model="query.country"
          placeholder="ID, US, …"
          maxlength="2"
          fluid
        />
      </div>
      <div class="flex w-full flex-col gap-1 sm:w-48">
        <label for="filter-from" class="text-sm font-medium text-surface-700">From</label>
        <DatePicker
          v-model="query.from"
          input-id="filter-from"
          date-format="yy-mm-dd"
          :max-date="query.to ?? undefined"
          show-icon
          fluid
        />
      </div>
      <div class="flex w-full flex-col gap-1 sm:w-48">
        <label for="filter-to" class="text-sm font-medium text-surface-700">To</label>
        <DatePicker
          v-model="query.to"
          input-id="filter-to"
          date-format="yy-mm-dd"
          :min-date="query.from ?? undefined"
          show-icon
          fluid
        />
      </div>
      <div class="flex gap-2">
        <Button type="submit" label="Terapkan" icon="pi pi-filter" />
        <Button
          type="button"
          label="Reset"
          severity="secondary"
          outlined
          :disabled="!hasFilter"
          @click="resetFilter"
        />
      </div>
    </form>

    <LoadError v-if="loadError" :message="loadError" @retry="loadVisitors" />
    <Skeleton v-else-if="loading && visitors.length === 0" height="20rem" />
    <DataTable
      v-else
      :value="visitors"
      data-key="visitorId"
      striped-rows
      lazy
      paginator
      :rows="query.take"
      :rows-per-page-options="[25, 50, 100]"
      :total-records="total"
      :first="query.skip"
      :loading="loading"
      row-hover
      size="small"
      class="cursor-pointer overflow-hidden rounded-lg border border-surface-200 [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
      @page="onPage"
      @row-click="onRowClick"
    >
      <Column field="fingerprintId" header="Fingerprint ID">
        <template #body="{ data }">
          <router-link
            :to="{ name: 'visitor-detail', params: { fingerprintId: data.fingerprintId } }"
            class="font-mono text-xs text-primary-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
            :aria-label="`Detail visitor ${data.fingerprintId.slice(0, 16)}`"
          >
            {{ data.fingerprintId.slice(0, 16) }}…
          </router-link>
        </template>
      </Column>
      <Column field="visitCount" header="Visits">
        <template #body="{ data }">{{ formatNumber(data.visitCount) }}</template>
      </Column>
      <Column header="Site">
        <template #body="{ data }">{{ data.siteName ?? data.siteDomain ?? '—' }}</template>
      </Column>
      <Column header="Location">
        <template #body="{ data }">
          {{ [data.city, data.country].filter(Boolean).join(', ') || '—' }}
        </template>
      </Column>
      <Column field="isp" header="ISP">
        <template #body="{ data }">{{ data.isp ?? '—' }}</template>
      </Column>
      <Column field="timezoneCountry" header="TZ Country">
        <template #body="{ data }">{{ data.timezoneCountry ?? '—' }}</template>
      </Column>
      <Column header="Last Page">
        <template #body="{ data }">
          <span class="block max-w-[16rem] truncate" :title="data.lastPageUrl ?? undefined">
            {{ data.lastPageUrl ?? '—' }}
          </span>
        </template>
      </Column>
      <Column header="Last Browser / OS / Device">
        <template #body="{ data }">
          <span class="whitespace-nowrap">
            {{ [data.lastBrowser, data.lastOs, data.lastDeviceType].filter(Boolean).join(' · ') || '—' }}
          </span>
        </template>
      </Column>
      <Column header="Last IP">
        <template #body="{ data }">
          <span class="font-mono text-xs">{{ data.lastIp ?? '—' }}</span>
        </template>
      </Column>
      <Column header="First Seen">
        <template #body="{ data }">
          <span class="whitespace-nowrap">{{ formatDateTime(data.firstSeenAt) }}</span>
        </template>
      </Column>
      <Column header="Last Seen">
        <template #body="{ data }">
          <span class="whitespace-nowrap">{{ formatDateTime(data.lastSeenAt) }}</span>
        </template>
      </Column>
      <template #empty>
        <div class="py-8 text-center text-sm text-surface-600">
          <template v-if="hasFilter">
            Tidak ada visitor yang cocok dengan filter ini.
            <Button label="Reset filter" link size="small" class="p-0!" @click="resetFilter" />
          </template>
          <template v-else>
            Belum ada visitor. Pasang embed snippet di menu
            <router-link :to="{ name: 'sites' }" class="text-primary-700 underline underline-offset-2">Sites</router-link>
            untuk mulai merekam.
          </template>
        </div>
      </template>
    </DataTable>
  </div>
</template>
