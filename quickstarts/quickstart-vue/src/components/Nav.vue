<script setup>
import { computed, watch } from 'vue'
import { Loading, SignedIn, SignedOut, UserDropdown, useTheme } from '@thunderid/vue'
import Header from './Header.vue'
import LanguageSelect from './LanguageSelect.vue'
import VueLogo from './icons/VueLogo.vue'

const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/vue/'

const PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'account', label: 'Account' },
  { id: 'token', label: 'Token debug' },
]

defineProps({
  page: { type: String, default: 'home' },
})

const emit = defineEmits(['update:page'])

const { colorScheme, toggleTheme } = useTheme()
const dark = computed(() => colorScheme.value === 'dark')

const { host } = window.location
const baseUrl = import.meta.env.VITE_THUNDERID_BASE_URL
const clientId = import.meta.env.VITE_THUNDERID_CLIENT_ID

// The SDK holds the color scheme, so the app and the SDK's components always match.
watch(colorScheme, (scheme) => document.documentElement.setAttribute('data-theme', scheme), { immediate: true })
</script>

<template>
  <div class="app">
    <Header :dark="dark" @toggle-theme="toggleTheme" @home="emit('update:page', 'home')">
      <template #nav>
        <SignedIn>
          <nav class="header-nav" aria-label="Main">
            <button
              v-for="{ id, label } in PAGES"
              :key="id"
              type="button"
              :aria-current="page === id ? 'page' : undefined"
              @click="emit('update:page', id)"
            >
              {{ label }}
            </button>
          </nav>
        </SignedIn>
        <SignedOut>
          <span class="mono muted">{{ host }}</span>
        </SignedOut>
      </template>
      <template #language>
        <LanguageSelect />
      </template>
      <template #account>
        <SignedIn>
          <UserDropdown profile-label="Manage Account" :on-manage-profile="() => emit('update:page', 'account')" />
        </SignedIn>
      </template>
    </Header>

    <Loading>
      <main class="page">
        <p class="muted">Loading…</p>
      </main>
    </Loading>

    <slot />

    <footer class="footer">
      <span class="footer-tech"><VueLogo :size="18" />Vue</span>
      <span>base URL <span class="footer-value">{{ baseUrl }}</span></span>
      <span>client ID <span class="footer-value">{{ clientId }}</span></span>
      <a :href="SETUP_GUIDE_URL" target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>
  </div>
</template>
