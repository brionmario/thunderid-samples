<script setup>
const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/nuxt/'

const { baseUrl, clientId, applicationId } = useRuntimeConfig().public.thunderid
const { host } = useRequestURL()
const router = useRouter()

const { colorScheme, toggleTheme } = useTheme()

// The SDK holds the color scheme, so the app and the SDK's components always match.
useHead({ htmlAttrs: { 'data-theme': colorScheme } })
</script>

<template>
  <div class="app">
    <AppHeader :dark="colorScheme === 'dark'" @toggle-theme="toggleTheme">
      <template #nav>
        <SignedIn>
          <nav class="header-nav" aria-label="Main">
            <NuxtLink to="/">Home</NuxtLink>
            <NuxtLink to="/account">Account</NuxtLink>
            <NuxtLink to="/token">Token debug</NuxtLink>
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
          <UserDropdown
            profile-label="Manage Account"
            :show-chevron="false"
            :on-manage-profile="() => router.push('/account')"
          />
        </SignedIn>
      </template>
    </AppHeader>

    <slot />

    <footer class="footer">
      <span class="footer-tech"><NuxtLogo :size="18" />Nuxt</span>
      <span>base URL <span class="footer-value">{{ baseUrl }}</span></span>
      <span v-if="clientId">client ID <span class="footer-value">{{ clientId }}</span></span>
      <span v-else>application ID <span class="footer-value">{{ applicationId }}</span></span>
      <a :href="SETUP_GUIDE_URL" target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>
  </div>
</template>
