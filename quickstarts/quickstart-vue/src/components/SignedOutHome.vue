<script setup>
import { SignInButton } from '@thunderid/vue'

const AFTER_SIGN_IN = [
  { title: 'Home', body: 'Your name, when you signed in, and how long the session has left.' },
  { title: 'Account', body: 'Edit your profile and change your password.' },
  { title: 'Token debug', body: 'The access token, its header, and every claim in its payload.' },
]
</script>

<template>
  <main class="page signed-out">
    <div class="signed-out-intro">
      <h1 class="title">You’re signed out.</h1>
      <p class="lead">
        Sign in, and this page becomes your profile, your session, and the tokens behind them.
      </p>
      <SignInButton as-child>
        <template #default="{ signIn, isLoading }">
          <button type="button" class="btn btn-primary btn--large" :disabled="isLoading" @click="signIn">
            {{ isLoading ? 'Signing in…' : 'Sign in' }}
          </button>
        </template>
      </SignInButton>
    </div>

    <div class="signed-out-preview">
      <h2 class="label">After you sign in</h2>
      <dl class="rows">
        <div v-for="{ title, body } in AFTER_SIGN_IN" :key="title" class="row">
          <dt class="row-term">{{ title }}</dt>
          <dd class="row-body muted">{{ body }}</dd>
        </div>
      </dl>
    </div>
  </main>
</template>
