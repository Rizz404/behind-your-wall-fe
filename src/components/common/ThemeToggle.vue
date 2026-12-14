<script setup lang="ts">
import Button from 'primevue/button'
import { useTheme } from '@/composables/useTheme'

const { isDark, toggle } = useTheme()
</script>

<template>
  <Button
    :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'"
    text
    rounded
    severity="secondary"
    :aria-label="isDark ? 'Gunakan tema terang' : 'Gunakan tema gelap'"
    v-tooltip.bottom="isDark ? 'Tema terang' : 'Tema gelap'"
    @click="toggle"
  />
</template>
