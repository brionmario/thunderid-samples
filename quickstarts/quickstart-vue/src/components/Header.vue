<script setup>
defineProps({
  dark: { type: Boolean, default: false },
})

defineEmits(['toggle-theme', 'home'])
</script>

<template>
  <header class="header">
    <a href="/" class="brand" @click.prevent="$emit('home')">
      <span class="brand-mark" aria-hidden="true">A</span>
      ACME Quickstart
    </a>
    <slot name="nav" />
    <div class="header-actions">
      <slot name="language" />
      <button
        type="button"
        class="control control--icon"
        :aria-label="dark ? 'Switch to light theme' : 'Switch to dark theme'"
        @click="$emit('toggle-theme')"
      >
        <svg v-if="dark" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      </button>
      <slot name="account" />
    </div>
  </header>
</template>
