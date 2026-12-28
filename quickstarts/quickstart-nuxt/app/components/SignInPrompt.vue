<template>
  <main class="page signed-out">
    <div class="signed-out-intro">
      <h1 class="title">You’re signed out.</h1>
      <p class="lead">Sign in to see this page.</p>
      <SignInButton v-slot="{ isLoading }" class="btn btn-primary btn--large">
        {{ isLoading ? 'Signing in…' : 'Sign in' }}
      </SignInButton>
    </div>
  </main>
</template>
