import { onMounted, onUnmounted, ref } from 'vue'

const currentSeconds = () => Math.floor(Date.now() / 1000)

// The current time in Unix seconds, updated every second.
export function useNow() {
  const now = ref(currentSeconds())
  let timer

  onMounted(() => {
    timer = setInterval(() => { now.value = currentSeconds() }, 1000)
  })
  onUnmounted(() => clearInterval(timer))

  return now
}
