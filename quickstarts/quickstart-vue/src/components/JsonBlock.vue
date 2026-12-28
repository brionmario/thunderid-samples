<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: Object, default: null },
})

// Each line of the JSON, split around its key so that the key can be highlighted.
const lines = computed(() =>
  JSON.stringify(props.value, null, 2).split('\n').map((line) => {
    const [, indent, key, rest] = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(:.*)$/) ?? []
    return key ? { before: indent, key, after: rest } : { before: line }
  })
)
</script>

<template>
  <pre v-if="!value" class="code">…</pre>
  <pre v-else class="code"><span v-for="({ before, key, after }, index) in lines" :key="index">{{ before }}<span v-if="key" class="code-key">{{ key }}</span>{{ after }}{{ '\n' }}</span></pre>
</template>
