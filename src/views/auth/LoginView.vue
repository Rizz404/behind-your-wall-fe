<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { useAuthStore } from '@/stores/auth.store'
import { extractErrorMessage } from '@/services/api'
import ThemeToggle from '@/components/common/ThemeToggle.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const schema = toTypedSchema(
  z.object({
    username: z.string().min(1, 'Username wajib diisi'),
    password: z.string().min(1, 'Password wajib diisi'),
  }),
)

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: schema,
})

const [username, usernameAttrs] = defineField('username')
const [password, passwordAttrs] = defineField('password')

const submitting = ref(false)
const loginError = ref<string | null>(null)

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  loginError.value = null
  try {
    await authStore.login(values.username, values.password)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    router.push(redirect)
  } catch (error) {
    loginError.value = extractErrorMessage(error)
  } finally {
    submitting.value = false
  }
})
</script>

<template>
  <main class="relative flex min-h-dvh w-full items-center justify-center bg-canvas p-4">
    <div class="absolute top-3 right-3">
      <ThemeToggle />
    </div>
    <form
      class="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-line bg-panel p-6 sm:p-8"
      novalidate
      @submit="onSubmit"
    >
      <div class="mb-2 flex flex-col items-center gap-2 text-center">
        <span
          class="flex size-10 items-center justify-center rounded-lg bg-highlight"
          aria-hidden="true"
        >
          <i class="pi pi-shield text-lg" />
        </span>
        <div>
          <h1 class="text-xl font-semibold text-ink">Behind Your Wall</h1>
          <p class="text-sm text-ink-muted">Masuk ke dashboard admin</p>
        </div>
      </div>

      <Message v-if="loginError" severity="error" :closable="false" role="alert">{{ loginError }}</Message>

      <div class="flex flex-col gap-1">
        <label for="username" class="text-sm font-medium text-ink-soft">Username</label>
        <InputText
          id="username"
          v-model="username"
          v-bind="usernameAttrs"
          :invalid="!!errors.username"
          :aria-describedby="errors.username ? 'username-error' : undefined"
          autocomplete="username"
          autofocus
          fluid
        />
        <small v-if="errors.username" id="username-error" class="text-danger">{{ errors.username }}</small>
      </div>

      <div class="flex flex-col gap-1">
        <label for="password" class="text-sm font-medium text-ink-soft">Password</label>
        <Password
          input-id="password"
          v-model="password"
          v-bind="passwordAttrs"
          :invalid="!!errors.password"
          :input-props="{ 'aria-describedby': errors.password ? 'password-error' : undefined }"
          :feedback="false"
          toggle-mask
          fluid
          autocomplete="current-password"
        />
        <small v-if="errors.password" id="password-error" class="text-danger">{{ errors.password }}</small>
      </div>

      <Button type="submit" label="Masuk" :loading="submitting" class="mt-2" />
    </form>
  </main>
</template>
