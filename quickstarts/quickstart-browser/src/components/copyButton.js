import { escapeHtml } from '../utils.js'

export function renderCopyButton({ value, label }) {
  return `
    <button
      type="button"
      class="btn btn-secondary btn--small"
      data-copy="${escapeHtml(value)}"
      aria-label="Copy ${escapeHtml(label)}"
      ${value ? '' : 'disabled'}
    >Copy</button>`
}

// One listener serves every copy button, including those rendered later.
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]')
  if (!btn || btn.textContent !== 'Copy') return

  try {
    await navigator.clipboard.writeText(btn.dataset.copy)
  } catch {
    // The Clipboard API is unavailable, for example in an insecure context.
    return
  }

  const label = btn.getAttribute('aria-label')
  btn.textContent = 'Copied'
  btn.setAttribute('aria-label', label.replace('Copy', 'Copied'))
  setTimeout(() => {
    btn.textContent = 'Copy'
    btn.setAttribute('aria-label', label)
  }, 1500)
})
