<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'
import { navigation } from '@/config/navigation'
import { useAuthStore } from '@/stores/auth.store'
import ThemeToggle from '@/components/common/ThemeToggle.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const sidebarOpen = ref(false)

function isActive(to: string, matchPrefix?: boolean): boolean {
  return matchPrefix ? route.path.startsWith(to) : route.path === to
}

function closeSidebar(): void {
  sidebarOpen.value = false
}

function logout(): void {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="flex h-dvh w-full overflow-hidden bg-canvas" @keydown.esc="closeSidebar">
    <a
      href="#main-content"
      class="sr-only z-50 rounded-md bg-panel px-3 py-2 text-sm font-medium text-link shadow focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
    >
      Lewati ke konten
    </a>

    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-30 bg-black/40 md:hidden"
      aria-hidden="true"
      @click="closeSidebar"
    />

    <aside
      id="app-sidebar"
      class="fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-line bg-panel transition-[translate,visibility] duration-200 ease-out md:visible md:static md:z-auto md:w-60 md:translate-x-0"
      :class="sidebarOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'"
    >
      <div class="flex h-14 items-center justify-between border-b border-line px-5">
        <span class="flex items-center gap-2 text-base font-semibold text-ink">
          <i class="pi pi-shield text-primary" aria-hidden="true" />
          Behind Your Wall
        </span>
        <Button
          icon="pi pi-times"
          text
          rounded
          size="small"
          severity="secondary"
          aria-label="Tutup menu"
          class="md:hidden"
          @click="closeSidebar"
        />
      </div>
      <nav aria-label="Navigasi utama" class="flex flex-1 flex-col gap-1 px-3 py-4">
        <router-link
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          :aria-current="isActive(item.to, item.matchPrefix) ? 'page' : undefined"
          class="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
          :class="
            isActive(item.to, item.matchPrefix)
              ? 'bg-highlight'
              : 'text-ink-muted hover:bg-subtle hover:text-ink'
          "
          @click="closeSidebar"
        >
          <i :class="item.icon" aria-hidden="true" />
          {{ item.label }}
        </router-link>
      </nav>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col overflow-hidden">
      <header
        class="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-4 sm:px-6"
      >
        <Button
          icon="pi pi-bars"
          text
          rounded
          severity="secondary"
          aria-label="Buka menu"
          aria-controls="app-sidebar"
          :aria-expanded="sidebarOpen"
          class="md:hidden"
          @click="sidebarOpen = true"
        />
        <div class="flex-1" />
        <ThemeToggle />
        <span class="flex min-w-0 items-center gap-2 text-sm text-ink-muted">
          <i class="pi pi-user text-ink-muted" aria-hidden="true" />
          <span class="truncate">{{ authStore.username }}</span>
        </span>
        <Button
          label="Logout"
          icon="pi pi-sign-out"
          size="small"
          severity="secondary"
          outlined
          @click="logout"
        />
      </header>
      <main id="main-content" tabindex="-1" class="flex-1 overflow-auto p-4 focus:outline-none sm:p-6">
        <div class="mx-auto w-full max-w-7xl">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>
