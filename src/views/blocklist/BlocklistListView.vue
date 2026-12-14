<script setup lang="ts">
import { onMounted, ref } from 'vue'
import dayjs from 'dayjs'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { listBlockedIps, removeBlockedIp } from '@/services/blocklist.service'
import { extractErrorMessage } from '@/services/api'
import type { BlockedIp } from '@/types/api'
import { formatDateTime } from '@/utils/format'
import BlockIpDialog from '@/components/blocklist/BlockIpDialog.vue'
import LoadError from '@/components/common/LoadError.vue'

const toast = useToast()
const confirm = useConfirm()

const blockedIps = ref<BlockedIp[]>([])
const loading = ref(false)
const loadError = ref<string | null>(null)
const dialogVisible = ref(false)

async function load(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    blockedIps.value = await listBlockedIps()
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function isExpired(blockedIp: BlockedIp): boolean {
  return !!blockedIp.expiresAt && dayjs(blockedIp.expiresAt).isBefore(dayjs())
}

function confirmRemove(blockedIp: BlockedIp): void {
  confirm.require({
    message: `Hapus blokir untuk IP "${blockedIp.ip}"? Visitor dari IP ini bisa mengakses website lagi.`,
    header: 'Hapus blokir',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { severity: 'danger', label: 'Hapus' },
    rejectProps: { severity: 'secondary', outlined: true, label: 'Batal' },
    accept: async () => {
      try {
        await removeBlockedIp(blockedIp.ip)
        toast.add({ severity: 'success', summary: 'IP dihapus dari blocklist', life: 2000 })
        await load()
      } catch (error) {
        toast.add({ severity: 'error', summary: 'Gagal menghapus IP', detail: extractErrorMessage(error) })
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-xl font-semibold text-ink">Blocklist</h1>
      <Button label="Block IP" icon="pi pi-ban" severity="danger" @click="dialogVisible = true" />
    </div>

    <LoadError v-if="loadError" :message="loadError" @retry="load" />
    <Skeleton v-else-if="loading" height="16rem" />
    <DataTable
      v-else
      :value="blockedIps"
      data-key="id"
      striped-rows
      class="overflow-hidden rounded-lg border border-line [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
    >
      <Column field="ip" header="IP">
        <template #body="{ data }"><span class="font-mono text-sm">{{ data.ip }}</span></template>
      </Column>
      <Column field="reason" header="Reason">
        <template #body="{ data }">
          <span class="block max-w-[20rem] truncate" :title="data.reason ?? undefined">{{ data.reason ?? '—' }}</span>
        </template>
      </Column>
      <Column field="blockedBy" header="Blocked By">
        <template #body="{ data }">{{ data.blockedBy ?? '—' }}</template>
      </Column>
      <Column header="Expires">
        <template #body="{ data }">
          <Tag v-if="!data.expiresAt" severity="info" value="Permanent" />
          <Tag
            v-else
            :severity="isExpired(data) ? 'secondary' : 'warn'"
            :value="isExpired(data) ? `Expired · ${formatDateTime(data.expiresAt)}` : formatDateTime(data.expiresAt)"
          />
        </template>
      </Column>
      <Column header="Dibuat">
        <template #body="{ data }">
          <span class="whitespace-nowrap tabular-nums">{{ formatDateTime(data.createdAt) }}</span>
        </template>
      </Column>
      <Column>
        <template #header><span class="sr-only">Aksi</span></template>
        <template #body="{ data }">
          <div class="flex justify-end">
            <Button
              icon="pi pi-trash"
              severity="danger"
              text
              rounded
              size="small"
              :aria-label="`Hapus blokir ${data.ip}`"
              v-tooltip.left="'Hapus blokir'"
              @click="confirmRemove(data)"
            />
          </div>
        </template>
      </Column>
      <template #empty>
        <p class="py-10 text-center text-sm text-ink-muted">
          Belum ada IP yang diblokir. Gunakan tombol Block IP, atau blokir langsung dari halaman detail visitor.
        </p>
      </template>
    </DataTable>

    <BlockIpDialog v-model:visible="dialogVisible" @created="load" />
  </div>
</template>
