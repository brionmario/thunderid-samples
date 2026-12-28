<script setup>
import { computed } from 'vue'
import { useFlowMeta, useI18n } from '@thunderid/vue'

const { meta, isLoading, switchLanguage } = useFlowMeta()
const { currentLanguage } = useI18n()

const languages = computed(() =>
  (meta.value?.i18n?.languages ?? []).map((code) => ({
    code,
    displayName: new Intl.DisplayNames([code], { type: 'language' }).of(code),
  }))
)
</script>

<template>
  <!-- The languages come from the server, so there is nothing to choose until it has two. -->
  <select
    v-if="languages.length > 1"
    class="control control--select"
    aria-label="Language"
    :value="currentLanguage"
    :disabled="isLoading"
    @change="switchLanguage($event.target.value)"
  >
    <option v-for="{ code, displayName } in languages" :key="code" :value="code">{{ displayName }}</option>
  </select>
</template>
