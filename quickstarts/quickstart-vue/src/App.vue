<script setup>
import { ref } from 'vue'
import { applyDevtoolsOverrides } from '@thunderid/devtools'
import { ThunderIDDevtools } from '@thunderid/devtools/vue'
import { ThunderIDProvider } from '@thunderid/vue'
import Nav from './components/Nav.vue'
import ConfigNotice from './components/ConfigNotice.vue'
import HomePage from './pages/HomePage.vue'
import TokenDebugPage from './pages/TokenDebugPage.vue'
import AccountPage from './pages/AccountPage.vue'

const REQUIRED_ENV_VARS = ['VITE_THUNDERID_CLIENT_ID', 'VITE_THUNDERID_BASE_URL']
const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !import.meta.env[key])

const baseConfig = {
  clientId: import.meta.env.VITE_THUNDERID_CLIENT_ID,
  baseUrl: import.meta.env.VITE_THUNDERID_BASE_URL,
}
const config = import.meta.env.DEV ? applyDevtoolsOverrides(baseConfig) : baseConfig

// ThunderID DevTools: view and change the SDK's configuration during development.
const devtools = import.meta.env.DEV ? ThunderIDDevtools : null

const page = ref('home')
</script>

<template>
  <ConfigNotice v-if="missingEnvVars.length > 0" :missing="missingEnvVars" />
  <ThunderIDProvider v-else v-bind="config">
    <Nav v-model:page="page">
      <HomePage v-if="page === 'home'" />
      <TokenDebugPage v-else-if="page === 'token'" />
      <AccountPage v-else-if="page === 'account'" />
    </Nav>
    <component :is="devtools" v-if="devtools" />
  </ThunderIDProvider>
</template>
