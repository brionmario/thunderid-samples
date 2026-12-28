// index.html sets the first theme before the page paints. See the script there.
export function isDarkTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark'
}

export function toggleTheme() {
  const theme = isDarkTheme() ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem('acme-theme', theme)
  } catch {
    // Storage is blocked, so the choice lasts until the page is reloaded.
  }
}
