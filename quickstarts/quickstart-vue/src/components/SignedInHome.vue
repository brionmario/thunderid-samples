<script setup>
import { computed, onMounted, ref } from 'vue'
import { User, useThunderID } from '@thunderid/vue'
import CopyButton from './CopyButton.vue'
import JsonBlock from './JsonBlock.vue'
import { useNow } from '../composables/useNow'

const NEXT_STEPS = [
  {
    title: 'Explore use cases',
    body: 'Auth flows for web, mobile, APIs and agents.',
    cta: 'Browse',
    href: 'https://thunderid.dev/docs/next/use-cases/overview/',
  },
  {
    title: 'Learn about flows',
    body: 'Authorization code, PKCE, client credentials and device flows.',
    cta: 'Read guide',
    href: 'https://thunderid.dev/docs/next/guides/flows/what-are-flows/',
  },
  {
    title: 'Style your experience',
    body: 'Login UI, branding and email templates.',
    cta: 'Design guide',
    href: 'https://thunderid.dev/docs/next/guides/design/overview/',
  },
  {
    title: 'Explore SDK APIs',
    body: 'Composables, components and configuration for Vue.',
    cta: 'Reference',
    href: 'https://thunderid.dev/docs/next/sdks/vue/overview/',
  },
]

const { getAccessToken, getDecodedIdToken, organizationHandle } = useThunderID()

const now = useNow()
const idToken = ref(null)
const accessToken = ref(null)

const secsLeft = computed(() => idToken.value?.exp ? idToken.value.exp - now.value : null)

onMounted(() => {
  getDecodedIdToken().then((token) => { idToken.value = token }).catch(() => {})
  getAccessToken().then((token) => { accessToken.value = token }).catch(() => {})
})

function greeting(user) {
  const name = user?.givenName || user?.given_name || user?.displayName || user?.username || 'there'
  const h = new Date().getHours()
  const tod = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
  return `Good ${tod}, ${name}.`
}

function formatTime(unixSeconds) {
  if (!unixSeconds) return '…'
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatCountdown(secs) {
  if (secs === null) return '…'
  if (secs <= 0) return 'Expired'
  if (secs < 3600) return `${Math.floor(secs / 60)}m ${secs % 60}s`
  return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`
}

function shortenToken(token) {
  return token.length > 20 ? `${token.slice(0, 8)}…${token.slice(-8)}` : token
}
</script>

<template>
  <User>
    <template #default="{ user }">
      <main class="page">
        <div class="page-heading">
          <h1 class="title">{{ greeting(user) }}</h1>
          <p v-if="user?.email || user?.username" class="lead">
            You’re signed in as <span class="mono">{{ user.email || user.username }}</span>
          </p>
        </div>

        <dl class="stats">
          <div class="stat">
            <dt class="label">Signed in at</dt>
            <dd>{{ formatTime(idToken?.auth_time ?? idToken?.iat) }}</dd>
          </div>
          <div class="stat">
            <dt class="label">Session expires in</dt>
            <dd :class="{ bad: secsLeft !== null && secsLeft < 300 }">{{ formatCountdown(secsLeft) }}</dd>
          </div>
          <div class="stat">
            <dt class="label">Organisation</dt>
            <dd>{{ organizationHandle || user?.ouName || user?.org || 'Default' }}</dd>
          </div>
        </dl>

        <div class="columns">
          <div class="column column--wide">
            <section class="code-section">
              <div class="code-header">
                <h2 class="label">ID token claims</h2>
                <CopyButton :value="idToken && JSON.stringify(idToken, null, 2)" label="ID token claims" />
              </div>
              <JsonBlock :value="idToken" />
            </section>
            <section class="code-section">
              <div class="code-header">
                <h2 class="label">Access token</h2>
                <CopyButton :value="accessToken" label="access token" />
              </div>
              <pre class="code">{{ accessToken ? shortenToken(accessToken) : '…' }}</pre>
            </section>
          </div>

          <section class="column column--narrow next-steps">
            <h2 class="label">What’s next</h2>
            <ul class="rows">
              <li v-for="{ title, body, cta, href } in NEXT_STEPS" :key="title" class="row">
                <div class="row-body">
                  <p class="row-title">{{ title }}</p>
                  <p class="muted">{{ body }}</p>
                </div>
                <a :href="href" target="_blank" rel="noopener noreferrer" :aria-label="`${cta}: ${title}`">{{ cta }}</a>
              </li>
            </ul>
          </section>
        </div>
      </main>
    </template>
  </User>
</template>
