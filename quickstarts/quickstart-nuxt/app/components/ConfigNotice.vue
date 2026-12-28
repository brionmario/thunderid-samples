<script setup>
defineProps({
  missing: { type: Array, required: true },
  isRedirectFlow: { type: Boolean, default: false },
})

const dark = ref(false)

const redirectUri = 'http://localhost:3000/api/auth/callback'
const postLogoutRedirectUri = 'http://localhost:3000/'

useHead({ htmlAttrs: { 'data-theme': () => dark.value ? 'dark' : 'light' } })
</script>

<template>
  <div class="app">
    <AppHeader :dark="dark" @toggle-theme="dark = !dark" />

    <main class="page">
      <div class="page-heading">
        <h1 class="title">Configuration needed</h1>
        <p class="lead">
          This quickstart can’t reach ThunderID yet. Follow the steps below, then restart the dev server.
        </p>
      </div>

      <ol class="steps">
        <li class="step">
          <h2 class="section-title">1. Set environment variables</h2>
          <div class="step-body">
            <ul class="code">
              <li v-for="key in missing" :key="key">{{ key }}</li>
            </ul>
            <p class="muted">
              Copy <code class="mono">.env.example</code> to <code class="mono">.env</code>, fill in the
              values from your ThunderID application, then run <code class="mono">npm run dev</code> again.
            </p>
          </div>
        </li>

        <li v-if="isRedirectFlow" class="step">
          <h2 class="section-title">2. Register redirect URIs</h2>
          <div class="step-body">
            <p class="muted">
              This app’s server handles sign-in and sign-out, so no CORS configuration is needed. In the
              <strong>ThunderID Console</strong>, open this application, go to
              <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add these exact URIs.
            </p>
            <div>
              <p class="label">Authorized redirect URI</p>
              <div class="copy-row">
                <code class="code">{{ redirectUri }}</code>
                <CopyButton :value="redirectUri" label="authorized redirect URI" />
              </div>
            </div>
            <div>
              <p class="label">Post-Logout Redirect URI</p>
              <div class="copy-row">
                <code class="code">{{ postLogoutRedirectUri }}</code>
                <CopyButton :value="postLogoutRedirectUri" label="post-logout redirect URI" />
              </div>
            </div>
          </div>
        </li>
      </ol>

      <p class="muted">
        Need more info? Take a look at the
        <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/nuxt/" target="_blank" rel="noopener noreferrer">Nuxt quickstart guide</a>.
      </p>
    </main>
  </div>
</template>
