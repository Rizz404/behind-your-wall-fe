<script setup lang="ts">
import Button from 'primevue/button'
import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
</script>

<template>
  <main class="flex min-h-dvh w-full flex-col items-center justify-center gap-4 bg-surface-50 p-4 text-center">
    <p class="text-6xl font-bold tabular-nums text-surface-400" aria-hidden="true">404</p>
    <h1 class="text-lg font-semibold text-surface-900">Halaman tidak ditemukan</h1>
    <p class="text-sm text-surface-600">Alamat ini tidak ada atau sudah dipindahkan.</p>
    <Button
      as="router-link"
      :to="authStore.isAuthenticated ? '/' : '/login'"
      :label="authStore.isAuthenticated ? 'Ke Dashboard' : 'Ke Login'"
      icon="pi pi-arrow-left"
    />
  </main>
</template>
