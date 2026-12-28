<script setup>
import { SignedIn, SignedOut } from '@thunderid/vue'
import SignedInHome from '../components/SignedInHome.vue'
import SignedOutHome from '../components/SignedOutHome.vue'
</script>

<template>
  <SignedOut>
    <SignedOutHome />
  </SignedOut>
  <SignedIn>
    <SignedInHome />
  </SignedIn>
</template>
