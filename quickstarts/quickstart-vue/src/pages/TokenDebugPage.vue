<script setup>
import { computed, onMounted, ref } from 'vue'
import { useThunderID } from '@thunderid/vue'
import CopyButton from '../components/CopyButton.vue'
import JsonBlock from '../components/JsonBlock.vue'
import { useNow } from '../composables/useNow'

const { getAccessToken } = useThunderID()

function decodeJwtPart(part) {
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

const now = useNow()
const rawToken = ref(null)

const parts = computed(() => rawToken.value ? rawToken.value.split('.') : [])
const isJwt = computed(() => parts.value.length === 3)
const jwtHeader = computed(() => isJwt.value ? decodeJwtPart(parts.value[0]) : null)
const jwtPayload = computed(() => isJwt.value ? decodeJwtPart(parts.value[1]) : null)

const secsLeft = computed(() => jwtPayload.value?.exp ? jwtPayload.value.exp - now.value : null)

const details = computed(() =>
  [
    { label: 'Issuer', value: jwtPayload.value?.iss },
    { label: 'Audience', value: [jwtPayload.value?.aud].flat().join(', ') },
    { label: 'Scopes', value: jwtPayload.value?.scope },
  ].filter(({ value }) => value)
)

onMounted(() => {
  getAccessToken().then((token) => { rawToken.value = token }).catch(() => {})
})
</script>

<template>
  <main class="page">
    <div class="page-heading">
      <h1 class="title">Token debug</h1>
      <p class="lead">The access token, its header, and every claim in its payload.</p>
      <template v-if="secsLeft !== null">
        <p v-if="secsLeft <= 0" class="bad">Expired</p>
        <p v-else class="ok">Valid, expires in {{ Math.floor(secsLeft / 60) }} min</p>
      </template>
    </div>

    <section class="code-section">
      <div class="code-header">
        <h2 class="label">Access token</h2>
        <CopyButton :value="rawToken" label="access token" />
      </div>
      <!-- On one line, so that no spaces end up inside the token. -->
      <code v-if="isJwt" class="code token-raw"><span class="token-part--header">{{ parts[0] }}</span>.<span class="token-part--payload">{{ parts[1] }}</span>.<span class="token-part--signature">{{ parts[2] }}</span></code>
      <code v-else class="code token-raw">{{ rawToken ?? 'Loading…' }}</code>
      <p v-if="rawToken && !isJwt" class="muted">This access token is opaque, so it has no claims to decode.</p>
    </section>

    <div v-if="!rawToken || isJwt" class="columns">
      <section class="column code-section">
        <h2 class="label">JWT header</h2>
        <JsonBlock :value="jwtHeader" />
      </section>
      <section class="column column--narrow code-section">
        <h2 class="label">JWT payload</h2>
        <JsonBlock :value="jwtPayload" />
      </section>
    </div>

    <dl v-if="details.length > 0" class="rows">
      <div v-for="{ label, value } in details" :key="label" class="row">
        <dt class="row-term">{{ label }}</dt>
        <dd class="row-body mono">{{ value }}</dd>
      </div>
    </dl>
  </main>
</template>
