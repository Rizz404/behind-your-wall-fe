import type { ToastServiceMethods } from 'primevue/toastservice'

export async function copyToClipboard(
  toast: ToastServiceMethods,
  text: string,
  successSummary: string,
): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ severity: 'success', summary: successSummary, life: 2000 })
  } catch {
    toast.add({
      severity: 'error',
      summary: 'Gagal menyalin',
      detail: 'Browser menolak akses clipboard. Salin teks secara manual.',
      life: 4000,
    })
  }
}
