// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@thunderid/nuxt'],
  thunderid: {
    // Serves POST /api/auth/backchannel-logout, so signing out elsewhere ends the session here.
    backchannelLogout: { enabled: true },
  },
  app: {
    head: {
      title: 'ACME Quickstart',
      htmlAttrs: { lang: 'en' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono&family=Inter:wght@400;500;600;700&display=swap',
        },
      ],
    },
  },
  css: ['~/assets/styles.css'],
  vite: {
    // Without this, Vite finds the package on the first visit and reloads the page.
    optimizeDeps: { include: ['@thunderid/devtools/nuxt'] },
  },
})
