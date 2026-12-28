import { useEffect, useState } from 'react'

/**
 * Keeps the color scheme as a class on <html>, where both globals.css and the SDK's `class` theme
 * mode read it. The SDK only leaves dark mode when it sees the `light` class.
 */
export default function useDarkMode(mode?: string) {
  const [dark, setDark] = useState(false)

  // ThunderID DevTools can switch the SDK to a fixed or system theme.
  useEffect(() => {
    if (mode === 'light' || mode === 'dark') setDark(mode === 'dark')
    if (mode === 'system') setDark(window.matchMedia('(prefers-color-scheme: dark)').matches)
  }, [mode])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
  }, [dark])

  return { dark, toggleDark: () => setDark(!dark) }
}
