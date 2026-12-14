<script setup lang="ts">
import { ref, watch } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import dayjs from 'dayjs'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { useToast } from 'primevue/usetoast'
import { createBlockedIp } from '@/services/blocklist.service'
import { extractErrorMessage } from '@/services/api'
import type { BlockedIp } from '@/types/api'

const IP_REGEX =
  /^(((\d{1,3}\.){3}\d{1,3})|([0-9a-fA-F:]+:[0-9a-fA-F:]*))$/

const props = defineProps<{ initialIp?: string; initialReason?: string }>()
const visible = defineModel<boolean>('visible', { required: true })
const emit = defineEmits<{ created: [blockedIp: BlockedIp] }>()

const toast = useToast()

const schema = toTypedSchema(
  z.object({
    ip: z.string().min(1, 'IP wajib diisi').regex(IP_REGEX, 'Format IP tidak valid'),
    reason: z.string().max(1000).optional(),
    expiresAt: z.date().nullable().optional(),
  }),
)

const { defineField, handleSubmit, errors, resetForm } = useForm({
  validationSchema: schema,
})

const [ip, ipAttrs] = defineField('ip')
const [reason, reasonAttrs] = defineField('reason')
const [expiresAt, expiresAtAttrs] = defineField('expiresAt')

const submitting = ref(false)
const formError = ref<string | null>(null)
const minExpiry = ref(new Date())

watch(visible, (isVisible) => {
  if (isVisible) {
    minExpiry.value = new Date()
    formError.value = null
    resetForm({ values: { ip: props.initialIp ?? '', reason: props.initialReason ?? '' } })
  }
})

const onSubmit = handleSubmit(async (values) => {
  submitting.value = true
  formError.value = null
  try {
    const blockedIp = await createBlockedIp({
      ip: values.ip,
      reason: values.reason || undefined,
      expiresAt: values.expiresAt ? dayjs(values.expiresAt).toISOString() : undefined,
    })
    emit('created', blockedIp)
    toast.add({ severity: 'success', summary: `IP ${blockedIp.ip} diblokir`, life: 2000 })
    visible.value = false
  } catch (error) {
    formError.value = extractErrorMessage(error)
  } finally {
    submitting.value = false
  }
})
</script>

<template>
  <Dialog v-model:visible="visible" modal header="Block IP" class="mx-4 w-full max-w-md">
    <form class="flex flex-col gap-4" novalidate @submit.prevent="onSubmit">
      <Message v-if="formError" severity="error" :closable="false" role="alert">{{ formError }}</Message>

      <div class="flex flex-col gap-1">
        <label for="block-ip" class="text-sm font-medium text-ink-soft">IP Address</label>
        <InputText
          id="block-ip"
          v-model="ip"
          v-bind="ipAttrs"
          :invalid="!!errors.ip"
          :aria-describedby="errors.ip ? 'block-ip-error' : undefined"
          placeholder="203.0.113.7"
          spellcheck="false"
          autofocus
          class="font-mono"
          fluid
        />
        <small v-if="errors.ip" id="block-ip-error" class="text-danger">{{ errors.ip }}</small>
      </div>

      <div class="flex flex-col gap-1">
        <label for="block-reason" class="text-sm font-medium text-ink-soft">Reason (opsional)</label>
        <Textarea
          id="block-reason"
          v-model="reason"
          v-bind="reasonAttrs"
          :invalid="!!errors.reason"
          :aria-describedby="errors.reason ? 'block-reason-error' : undefined"
          rows="3"
          auto-resize
          fluid
        />
        <small v-if="errors.reason" id="block-reason-error" class="text-danger">{{ errors.reason }}</small>
      </div>

      <div class="flex flex-col gap-1">
        <label for="block-expires" class="text-sm font-medium text-ink-soft">Expires At (opsional)</label>
        <DatePicker
          v-model="expiresAt"
          v-bind="expiresAtAttrs"
          input-id="block-expires"
          :min-date="minExpiry"
          aria-describedby="block-expires-hint"
          show-time
          hour-format="24"
          date-format="yy-mm-dd"
          show-icon
          show-button-bar
          fluid
        />
        <small id="block-expires-hint" class="text-ink-muted">Kosongkan untuk block permanen.</small>
      </div>

      <div class="flex justify-end gap-2">
        <Button type="button" label="Batal" severity="secondary" outlined @click="visible = false" />
        <Button type="submit" label="Block IP" severity="danger" :loading="submitting" />
      </div>
    </form>
  </Dialog>
</template>
