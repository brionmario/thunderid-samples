<template>
  <div class="view">
    <SignedIn>
      <AlreadySignedIn />
    </SignedIn>
    <SignedOut>
      <main class="page signed-out">
        <div class="signed-out-intro">
          <h1 class="title">Sign in to ACME.</h1>
          <p class="lead">See your profile, your session, and the tokens behind them.</p>
        </div>
        <div class="auth-form">
          <SignIn />
        </div>
      </main>
    </SignedOut>
  </div>
</template>
