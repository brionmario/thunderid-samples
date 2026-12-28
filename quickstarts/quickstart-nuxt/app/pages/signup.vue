<template>
  <div class="view">
    <SignedIn>
      <AlreadySignedIn />
    </SignedIn>
    <SignedOut>
      <main class="page signed-out">
        <div class="signed-out-intro">
          <h1 class="title">Create your ACME account.</h1>
          <p class="lead">One account for every ACME app.</p>
        </div>
        <div class="auth-form">
          <SignUp after-sign-up-url="/" />
        </div>
      </main>
    </SignedOut>
  </div>
</template>
