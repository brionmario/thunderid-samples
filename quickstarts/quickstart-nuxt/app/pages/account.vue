<script setup>
const CREDENTIALS = [{ attribute: 'password', cta: 'Change password' }]

const personalSection = ref(null)
const securitySection = ref(null)
const openCredential = ref(null)

function scrollTo(section) {
  section.scrollIntoView({ behavior: 'smooth' })
}

function toggleCredential(attribute) {
  openCredential.value = openCredential.value === attribute ? null : attribute
}

function closeCredential() {
  openCredential.value = null
}
</script>

<template>
  <div class="view">
    <SignedIn>
      <main class="page">
        <div class="page-heading">
          <h1 class="title">Account</h1>
          <p class="lead">Manage your info and security across ACME apps.</p>
          <nav class="section-nav" aria-label="Account sections">
            <button type="button" class="btn btn-secondary btn--small" @click="scrollTo(personalSection)">
              Personal info
            </button>
            <button type="button" class="btn btn-secondary btn--small" @click="scrollTo(securitySection)">
              Security
            </button>
          </nav>
        </div>

        <div>
          <section ref="personalSection" class="account-section">
            <div class="account-section-intro">
              <h2 class="section-title">Personal info</h2>
              <p class="muted">The basic profile info others may see.</p>
            </div>
            <div class="account-section-body">
              <UserProfile :card-layout="false" />
            </div>
          </section>

          <section ref="securitySection" class="account-section">
            <div class="account-section-intro">
              <h2 class="section-title">Security</h2>
              <p class="muted">Your password and other credentials.</p>
            </div>
            <div class="account-section-body">
              <div v-for="{ attribute, cta } in CREDENTIALS" :key="attribute">
                <button
                  type="button"
                  class="btn btn-secondary"
                  :aria-expanded="openCredential === attribute"
                  @click="toggleCredential(attribute)"
                >
                  {{ cta }}
                </button>
                <div v-if="openCredential === attribute" class="credential-form">
                  <ChangeCredential :attribute="attribute" title="" @success="closeCredential" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </SignedIn>
    <SignedOut>
      <SignInPrompt />
    </SignedOut>
  </div>
</template>
