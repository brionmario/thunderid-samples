<script setup>
import { ref } from 'vue'

const props = defineProps({
  value: { type: String, default: null },
  label: { type: String, required: true },
})

const copied = ref(false)

async function handleCopy() {
  try {
    await navigator.clipboard.writeText(props.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 1500)
  } catch {
    // The Clipboard API is unavailable, for example in an insecure context.
  }
}
</script>

<template>
  <button
    type="button"
    class="btn btn-secondary btn--small"
    :aria-label="copied ? `Copied ${label}` : `Copy ${label}`"
    :disabled="!value"
    @click="handleCopy"
  >
    {{ copied ? 'Copied' : 'Copy' }}
  </button>
</template>
