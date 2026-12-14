<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import ToggleSwitch from 'primevue/toggleswitch'
import Button from 'primevue/button'
import { useToast } from 'primevue/usetoast'
import type { Site } from '@/types/api'
import { copyToClipboard } from '@/utils/clipboard'

const props = defineProps<{ site: Site | null }>()
const visible = defineModel<boolean>('visible', { required: true })

const toast = useToast()

const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

const blockRedirect = ref(false)
const geoEnabled = ref(false)
const geoTrigger = ref('')

watch(visible, (isVisible) => {
  if (isVisible) {
    blockRedirect.value = false
    geoEnabled.value = false
    geoTrigger.value = ''
  }
})

const snippet = computed(() => {
  if (!props.site) return ''
  const attrs = [
    `  src="${apiBase}/static/widget.js"`,
    `  data-site-key="${props.site.apiKey}"`,
    `  data-api-base="${apiBase}"`,
  ]
  if (blockRedirect.value) attrs.push(`  data-block-redirect="true"`)
  if (geoEnabled.value) attrs.push(`  data-geo="true"`)
  if (geoEnabled.value && geoTrigger.value.trim()) {
    attrs.push(`  data-geo-trigger="${geoTrigger.value.trim().replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`)
  }
  const closeTag = '</' + 'script>'
  return `<script\n${attrs.join('\n')}\n>${closeTag}`
})

function copySnippet(): Promise<void> {
  return copyToClipboard(toast, snippet.value, 'Snippet disalin')
}

function close(): void {
  visible.value = false
}
</script>

<template>
  <Dialog v-model:visible="visible" modal header="Embed Snippet" class="mx-4 w-full max-w-xl">
    <div v-if="site" class="flex flex-col gap-5">
      <p class="text-sm text-surface-600">
        Tempel tag <code class="font-mono">&lt;script&gt;</code> ini sebelum
        <code class="font-mono">&lt;/body&gt;</code> di website <strong class="text-surface-900">{{ site.domain }}</strong>.
      </p>

      <div class="flex flex-col divide-y divide-surface-200 rounded-lg border border-surface-200">
        <div class="flex items-center justify-between gap-4 p-3">
          <div>
            <p id="opt-redirect-label" class="text-sm font-medium text-surface-800">Redirect ke /blocked</p>
            <p id="opt-redirect-desc" class="text-sm text-surface-600">
              Visitor yang diblokir otomatis diarahkan ke halaman /blocked di website kamu.
            </p>
          </div>
          <ToggleSwitch
            v-model="blockRedirect"
            aria-labelledby="opt-redirect-label"
            aria-describedby="opt-redirect-desc"
          />
        </div>

        <div class="flex flex-col gap-3 p-3">
          <div class="flex items-center justify-between gap-4">
            <div>
              <p id="opt-geo-label" class="text-sm font-medium text-surface-800">Geolocation (HTML5)</p>
              <p id="opt-geo-desc" class="text-sm text-surface-600">
                Aktifkan dialog izin lokasi untuk koordinat presisi (GPS-level).
              </p>
            </div>
            <ToggleSwitch v-model="geoEnabled" aria-labelledby="opt-geo-label" aria-describedby="opt-geo-desc" />
          </div>

          <div v-if="geoEnabled" class="flex flex-col gap-1">
            <label for="geo-trigger" class="text-sm font-medium text-surface-700">
              Geo trigger selector (opsional)
            </label>
            <InputText
              id="geo-trigger"
              v-model="geoTrigger"
              placeholder="#btn-cari-toko"
              aria-describedby="geo-trigger-hint"
              spellcheck="false"
              class="font-mono"
              fluid
            />
            <small id="geo-trigger-hint" class="text-surface-600">
              Isi CSS selector agar dialog izin lokasi baru muncul saat elemen tersebut diklik, bukan
              saat halaman load.
            </small>
          </div>
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between">
          <span id="embed-code-label" class="text-sm font-medium text-surface-700">Kode Embed</span>
          <Button icon="pi pi-copy" label="Salin" text size="small" @click="copySnippet" />
        </div>
        <pre
          class="max-h-72 overflow-auto rounded-md border border-surface-200 bg-surface-50 p-3 font-mono text-xs"
          tabindex="0"
          aria-labelledby="embed-code-label"
          >{{ snippet }}</pre
        >
      </div>

      <div class="flex justify-end">
        <Button label="Selesai" @click="close" />
      </div>
    </div>
  </Dialog>
</template>
