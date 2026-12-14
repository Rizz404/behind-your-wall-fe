<script setup lang="ts">
import { onMounted, ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Skeleton from 'primevue/skeleton'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { deactivateSite, listSites } from '@/services/sites.service'
import { extractErrorMessage } from '@/services/api'
import type { Site } from '@/types/api'
import { formatDateTime } from '@/utils/format'
import { copyToClipboard } from '@/utils/clipboard'
import SiteFormDialog from '@/components/sites/SiteFormDialog.vue'
import EmbedSnippetDialog from '@/components/sites/EmbedSnippetDialog.vue'
import LoadError from '@/components/common/LoadError.vue'

const toast = useToast()
const confirm = useConfirm()

const sites = ref<Site[]>([])
const loading = ref(false)
const loadError = ref<string | null>(null)
const dialogVisible = ref(false)
const snippetVisible = ref(false)
const snippetSite = ref<Site | null>(null)

function openSnippet(site: Site): void {
  snippetSite.value = site
  snippetVisible.value = true
}

async function loadSites(): Promise<void> {
  loading.value = true
  loadError.value = null
  try {
    sites.value = await listSites()
  } catch (error) {
    loadError.value = extractErrorMessage(error)
  } finally {
    loading.value = false
  }
}

function copyApiKey(apiKey: string): Promise<void> {
  return copyToClipboard(toast, apiKey, 'API key disalin')
}

function confirmDeactivate(site: Site): void {
  confirm.require({
    message: `Nonaktifkan site "${site.name}"? Widget di ${site.domain} berhenti merekam visitor.`,
    header: 'Nonaktifkan site',
    icon: 'pi pi-exclamation-triangle',
    acceptProps: { severity: 'danger', label: 'Nonaktifkan' },
    rejectProps: { severity: 'secondary', outlined: true, label: 'Batal' },
    accept: async () => {
      try {
        await deactivateSite(site.id)
        toast.add({ severity: 'success', summary: 'Site dinonaktifkan', life: 2000 })
        await loadSites()
      } catch (error) {
        toast.add({ severity: 'error', summary: 'Gagal menonaktifkan site', detail: extractErrorMessage(error) })
      }
    },
  })
}

onMounted(loadSites)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-xl font-semibold text-surface-900">Sites</h1>
      <Button label="New Site" icon="pi pi-plus" @click="dialogVisible = true" />
    </div>

    <LoadError v-if="loadError" :message="loadError" @retry="loadSites" />
    <Skeleton v-else-if="loading" height="16rem" />
    <DataTable
      v-else
      :value="sites"
      data-key="id"
      striped-rows
      class="overflow-hidden rounded-lg border border-surface-200 [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap"
    >
      <Column field="name" header="Nama">
        <template #body="{ data }"><span class="font-medium text-surface-900">{{ data.name }}</span></template>
      </Column>
      <Column field="domain" header="Domain" />
      <Column header="API Key">
        <template #body="{ data }">
          <div class="flex items-center gap-1">
            <code class="max-w-[14rem] truncate font-mono text-xs" :title="data.apiKey">{{ data.apiKey }}</code>
            <Button
              icon="pi pi-copy"
              text
              rounded
              size="small"
              severity="secondary"
              :aria-label="`Salin API key ${data.name}`"
              v-tooltip.top="'Salin API key'"
              @click="copyApiKey(data.apiKey)"
            />
          </div>
        </template>
      </Column>
      <Column header="Status">
        <template #body="{ data }">
          <Tag :severity="data.isActive ? 'success' : 'secondary'" :value="data.isActive ? 'Active' : 'Inactive'" />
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
          <div class="flex justify-end gap-1">
            <Button label="Embed" icon="pi pi-code" text size="small" @click="openSnippet(data)" />
            <Button
              v-if="data.isActive"
              label="Deactivate"
              severity="danger"
              text
              size="small"
              @click="confirmDeactivate(data)"
            />
          </div>
        </template>
      </Column>
      <template #empty>
        <div class="flex flex-col items-center gap-3 py-10 text-center">
          <p class="text-sm text-surface-600">
            Belum ada site. Daftarkan domain website untuk mendapatkan API key dan embed snippet.
          </p>
          <Button label="New Site" icon="pi pi-plus" size="small" @click="dialogVisible = true" />
        </div>
      </template>
    </DataTable>

    <SiteFormDialog v-model:visible="dialogVisible" @created="loadSites" />
    <EmbedSnippetDialog v-model:visible="snippetVisible" :site="snippetSite" />
  </div>
</template>
