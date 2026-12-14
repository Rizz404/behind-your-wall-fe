<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import dayjs from 'dayjs'
import Button from 'primevue/button'
import Panel from 'primevue/panel'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { getVisitorByFingerprintId } from '@/services/visitors.service'
import { listBlockedIps } from '@/services/blocklist.service'
import { extractErrorMessage } from '@/services/api'
import type { BlockedIp, VisitorDetail } from '@/types/api'
import { formatDateTime, formatNumber } from '@/utils/format'
import LoadError from '@/components/common/LoadError.vue'
import BlockIpDialog from '@/components/blocklist/BlockIpDialog.vue'

const props = defineProps<{ fingerprintId: string }>()

const visitor = ref<VisitorDetail | null>(null)
const blockedIps = ref<BlockedIp[]>([])
const loading = ref(false)
const loadError = ref<string | null>(null)

const blockDialogVisible = ref(false)
const ipToBlock = ref<string | undefined>()

const activeBlockedIps = computed(
  () =>
    new Set(
      blockedIps.value
        .filter((b) => !b.expiresAt || dayjs(b.expiresAt).isAfter(dayjs()))
        .map((b) => b.ip),
    ),
)

const latestIp = computed(() => visitor.value?.visitLogs[0]?.ip)

async function loadBlocklist(): Promise<void> {
  try {
    blockedIps.value = await listBlockedIps()
  } catch {
    blockedIps.value = []
  }
}

async function load(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    const [detail] = await Promise.all([getVisitorByFingerprintId(props.fingerprintId), loadBlocklist()])
    visitor.value = detail
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function openBlock(ip: string): void {
  ipToBlock.value = ip
  blockDialogVisible.value = true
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
      <h1 class="flex-1 text-xl font-semibold text-ink">Visitor Detail</h1>
      <template v-if="!loading && latestIp">
        <Tag v-if="activeBlockedIps.has(latestIp)" severity="danger" icon="pi pi-ban" value="IP terakhir diblokir" />
        <Button
          v-else
          :label="`Block ${latestIp}`"
          icon="pi pi-ban"
          severity="danger"
          outlined
          size="small"
          @click="openBlock(latestIp)"
        />
      </template>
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
            <dt class="text-ink-muted">Fingerprint ID</dt>
            <dd class="font-mono break-all text-ink">{{ visitor.fingerprintId }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">Visit Count</dt>
            <dd class="tabular-nums text-ink">{{ formatNumber(visitor.visitCount) }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">Country / City</dt>
            <dd class="text-ink">{{ [visitor.city, visitor.country].filter(Boolean).join(', ') || '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">ISP</dt>
            <dd class="text-ink">{{ visitor.isp ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">Timezone</dt>
            <dd class="text-ink">{{ visitor.timezone ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">TZ Country</dt>
            <dd class="text-ink">{{ visitor.timezoneCountry ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">First Seen</dt>
            <dd class="tabular-nums text-ink">{{ formatDateTime(visitor.firstSeenAt) }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">Last Seen</dt>
            <dd class="tabular-nums text-ink">{{ formatDateTime(visitor.lastSeenAt) }}</dd>
          </div>
        </dl>
      </Panel>

      <Panel header="Fingerprint Components" toggleable :collapsed="true">
        <dl v-if="visitor.fingerprintComponent" class="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
          <div>
            <dt class="text-ink-muted">Canvas Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.canvasHash ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">WebGL Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.webglHash ?? '—' }}</dd>
          </div>
          <div>
            <dt class="text-ink-muted">Audio Hash</dt>
            <dd class="font-mono break-all">{{ visitor.fingerprintComponent.audioHash ?? '—' }}</dd>
          </div>
        </dl>
        <div v-if="visitor.fingerprintComponent?.raw" class="mt-4">
          <p class="mb-1 text-sm text-ink-muted">Components (raw)</p>
          <pre
            class="max-h-64 overflow-auto rounded-md border border-line bg-canvas p-3 text-xs"
            tabindex="0"
            >{{ JSON.stringify(visitor.fingerprintComponent.raw, null, 2) }}</pre
          >
        </div>
        <div v-if="visitor.fingerprintComponent?.uaChRaw" class="mt-4">
          <p class="mb-1 text-sm text-ink-muted">UA Client Hints (raw)</p>
          <pre
            class="max-h-64 overflow-auto rounded-md border border-line bg-canvas p-3 text-xs"
            tabindex="0"
            >{{ JSON.stringify(visitor.fingerprintComponent.uaChRaw, null, 2) }}</pre
          >
        </div>
        <p v-if="!visitor.fingerprintComponent" class="text-sm text-ink-muted">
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
            <template #body="{ data }">
              <div class="flex items-center gap-1">
                <span class="font-mono text-xs">{{ data.ip }}</span>
                <Tag
                  v-if="activeBlockedIps.has(data.ip)"
                  severity="danger"
                  value="Diblokir"
                  class="ml-1 px-1.5! py-0! text-xs!"
                />
                <Button
                  v-else
                  icon="pi pi-ban"
                  severity="danger"
                  text
                  rounded
                  size="small"
                  :aria-label="`Block IP ${data.ip}`"
                  v-tooltip.top="'Block IP ini'"
                  @click="openBlock(data.ip)"
                />
              </div>
            </template>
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
                <span v-if="data.geoAccuracy != null" class="text-ink-muted">(±{{ data.geoAccuracy }}m)</span>
              </span>
              <span v-else>—</span>
            </template>
          </Column>
          <template #empty>
            <p class="py-6 text-center text-sm text-ink-muted">Belum ada log kunjungan.</p>
          </template>
        </DataTable>
      </Panel>
    </template>

    <BlockIpDialog
      v-model:visible="blockDialogVisible"
      :initial-ip="ipToBlock"
      :initial-reason="`Visitor ${fingerprintId.slice(0, 16)}`"
      @created="loadBlocklist"
    />
  </div>
</template>
