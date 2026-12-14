import { readonly, ref } from 'vue'

const STORAGE_KEY = 'byw_theme'
const DARK_CLASS = 'app-dark'

function initialDark(): boolean {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === 'dark' || stored === 'light') return stored === 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

const isDark = ref(initialDark())

function apply(dark: boolean): void {
  document.documentElement.classList.toggle(DARK_CLASS, dark)
}

export function initTheme(): void {
  apply(isDark.value)
}

export function useTheme() {
  function toggle(): void {
    const next = !isDark.value
    localStorage.setItem(STORAGE_KEY, next ? 'dark' : 'light')
    apply(next)
    isDark.value = next
  }

  return { isDark: readonly(isDark), toggle }
}
