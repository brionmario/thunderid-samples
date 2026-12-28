<script setup>
import { ref, watch } from 'vue'
import CopyButton from './CopyButton.vue'
import Header from './Header.vue'

defineProps({
  missing: { type: Array, required: true },
})

const dark = ref(false)
const { origin } = window.location

function goHome() {
  window.location.assign('/')
}

watch(dark, (isDark) => document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light'))
</script>

<template>
  <div class="app">
    <Header :dark="dark" @toggle-theme="dark = !dark" @home="goHome" />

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

        <li class="step">
          <h2 class="section-title">2. Allow this origin for CORS</h2>
          <div class="step-body">
            <p class="muted">
              The browser blocks sign-in requests from this origin until it’s one of your ThunderID deployment’s
              allowed CORS origins. In the <strong>ThunderID Console</strong>, go to
              <strong>Settings &rarr; CORS &rarr; Allowed origins</strong> and add it.
            </p>
            <div class="copy-row">
              <code class="code">{{ origin }}</code>
              <CopyButton :value="origin" label="allowed origin" />
            </div>
          </div>
        </li>

        <li class="step">
          <h2 class="section-title">3. Register redirect URIs</h2>
          <div class="step-body">
            <p class="muted">
              This origin is also the app’s redirect URI after sign-in and sign-out. In the
              <strong>ThunderID Console</strong>, open this application, go to
              <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add it to both fields.
            </p>
            <div>
              <p class="label">Authorized redirect URI</p>
              <div class="copy-row">
                <code class="code">{{ origin }}</code>
                <CopyButton :value="origin" label="authorized redirect URI" />
              </div>
            </div>
            <div>
              <p class="label">Post-Logout Redirect URI</p>
              <div class="copy-row">
                <code class="code">{{ origin }}</code>
                <CopyButton :value="origin" label="post-logout redirect URI" />
              </div>
            </div>
          </div>
        </li>
      </ol>

      <p class="muted">
        Need more info? Take a look at the
        <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/vue/" target="_blank" rel="noopener noreferrer">Vue quickstart guide</a>.
      </p>
    </main>
  </div>
</template>
