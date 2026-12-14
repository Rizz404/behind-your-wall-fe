<script setup lang="ts">
import Button from 'primevue/button'

defineProps<{ message: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    role="alert"
    class="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center dark:border-red-900 dark:bg-red-950/40"
  >
    <i class="pi pi-exclamation-circle text-lg text-danger" aria-hidden="true" />
    <div class="flex-1">
      <p class="text-sm font-medium text-red-800 dark:text-red-200">Data gagal dimuat</p>
      <p class="text-sm text-red-700 dark:text-red-300">{{ message }}</p>
    </div>
    <Button label="Coba lagi" icon="pi pi-refresh" severity="secondary" outlined size="small" @click="emit('retry')" />
  </div>
</template>
