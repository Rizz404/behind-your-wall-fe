<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import Skeleton from 'primevue/skeleton'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { getVisitorByFingerprintId } from '@/services/visitors.service'
import { extractErrorMessage } from '@/services/api'
import type { VisitorDetail } from '@/types/api'
import { formatDateTime, formatNumber } from '@/utils/format'
import LoadError from '@/components/common/LoadError.vue'

const props = defineProps<{ fingerprintId: string }>()

const visitor = ref<VisitorDetail | null>(null)
const loading = ref(false)
const loadError = ref<string | null>(null)

async function load(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    visitor.value = await getVisitorByFingerprintId(props.fingerprintId)
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => props.fingerprintId, load)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center gap-2">
      <Button
        as="router-link"
        :to="{ name: 'visitors' }"
        icon="pi pi-arrow-left"
        text
        rounded
        severity="secondary"
        aria-label="Kembali ke daftar visitors"
      />
      <h1 class="text-xl font-semibold text-surface-900">Visitor Detail</h1>
    </div>

    <div v-if="loading" class="flex flex-col gap-4" aria-busy="true" aria-label="Memuat detail visitor">
      <Skeleton height="10rem" />
      <Skeleton height="16rem" />
    </div>

    <LoadError v-else-if="loadError" :message="loadError" @retry="load" />

    <template v-else-if="visitor">
      <Panel header="Info">
        <dl class="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div class="sm:col-span-2 lg:col-span-4">
            <dt class="text-surface-600">Fingerprint ID</dt>
            <dd class="font-mono break-all text-surface-900">{{ visitor.fingerprintId }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">Visit Count</dt>
            <dd class="tabular-nums text-surface-900">{{ formatNumber(visitor.visitCount) }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">Country / City</dt>
            <dd class="text-surface-900">{{ [visitor.city, visitor.country].filter(Boolean).join(', ') || '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">ISP</dt>
            <dd class="text-surface-900">{{ visitor.isp ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">Timezone</dt>
            <dd class="text-surface-900">{{ visitor.timezone ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">TZ Country</dt>
            <dd class="text-surface-900">{{ visitor.timezoneCountry ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">First Seen</dt>
            <dd class="tabular-nums text-surface-900">{{ formatDateTime(visitor.firstSeenAt) }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">Last Seen</dt>
            <dd class="tabular-nums text-surface-900">{{ formatDateTime(visitor.lastSeenAt) }}</dd>
          </div>
        </dl>
      </Panel>

      <Panel header="Fingerprint Components" toggleable :collapsed="true">
        <dl v-if="visitor.fingerprintComponent" class="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
          <div>
            <dt class="text-surface-600">Canvas Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.canvasHash ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">WebGL Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.webglHash ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-surface-600">Audio Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.audioHash ?? '—' }}</dd>
          </div>
        </dl>
        <div v-if="visitor.fingerprintComponent?.raw" class="mt-4">
          <p class="mb-1 text-sm text-surface-600">Components (raw)</p>
          <pre
            class="max-h-64 overflow-auto rounded-md border border-surface-200 bg-surface-50 p-3 text-xs"
            tabindex="0"
            >{{ JSON.stringify(visitor.fingerprintComponent.raw, null, 2) }}</pre
          >
        </div>
        <div v-if="visitor.fingerprintComponent?.uaChRaw" class="mt-4">
          <p class="mb-1 text-sm text-surface-600">UA Client Hints (raw)</p>
          <pre
            class="max-h-64 overflow-auto rounded-md border border-surface-200 bg-surface-50 p-3 text-xs"
            tabindex="0"
            >{{ JSON.stringify(visitor.fingerprintComponent.uaChRaw, null, 2) }}</pre
          >
        </div>
        <p v-if="!visitor.fingerprintComponent" class="text-sm text-surface-600">
          Tidak ada data fingerprint components.
        </p>
      </Panel>

      <Panel header="Visit Logs (50 terakhir)">
        <DataTable
          :value="visitor.visitLogs"
          data-key="id"
          striped-rows
          size="small"
          class="[&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
        >
          <Column header="Time">
            <template #body="{ data }">
              <span class="whitespace-nowrap">{{ formatDateTime(data.createdAt) }}</span>
            </template>
          </Column>
          <Column field="ip" header="IP">
            <template #body="{ data }"><span class="font-mono text-xs">{{ data.ip }}</span></template>
          </Column>
          <Column field="pageUrl" header="Page URL">
            <template #body="{ data }">
              <span class="block max-w-[20rem] truncate" :title="data.pageUrl ?? undefined">
                {{ data.pageUrl ?? '—' }}
              </span>
            </template>
          </Column>
          <Column field="referrer" header="Referrer">
            <template #body="{ data }">
              <span class="block max-w-[14rem] truncate" :title="data.referrer ?? undefined">
                {{ data.referrer ?? '—' }}
              </span>
            </template>
          </Column>
          <Column field="browser" header="Browser">
            <template #body="{ data }">{{ data.browser ?? '—' }}</template>
          </Column>
          <Column field="os" header="OS">
            <template #body="{ data }">{{ data.os ?? '—' }}</template>
          </Column>
          <Column field="deviceType" header="Device">
            <template #body="{ data }">{{ data.deviceType ?? '—' }}</template>
          </Column>
          <Column header="Platform">
            <template #body="{ data }">
              {{ [data.uaPlatform, data.uaPlatformVersion].filter(Boolean).join(' ') || '—' }}
            </template>
          </Column>
          <Column header="Mobile">
            <template #body="{ data }">
              {{ data.uaMobile === null || data.uaMobile === undefined ? '—' : data.uaMobile ? 'Ya' : 'Tidak' }}
            </template>
          </Column>
          <Column header="Geo">
            <template #body="{ data }">
              <span v-if="data.geoLat != null && data.geoLon != null" class="whitespace-nowrap">
                {{ data.geoLat.toFixed(4) }}, {{ data.geoLon.toFixed(4) }}
                <span v-if="data.geoAccuracy != null" class="text-surface-600">(±{{ data.geoAccuracy }}m)</span>
              </span>
              <span v-else>—</span>
            </template>
          </Column>
          <template #empty>
            <p class="py-6 text-center text-sm text-surface-600">Belum ada log kunjungan.</p>
          </template>
        </DataTable>
      </Panel>
    </template>
  </div>
</template>
