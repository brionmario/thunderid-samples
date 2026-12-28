import { escapeHtml } from '../utils.js'

// Pretty-prints an object as JSON with its keys highlighted.
export function renderJsonBlock(value) {
  if (!value) return '<pre class="code">…</pre>'

  const lines = JSON.stringify(value, null, 2).split('\n').map((line) => {
    const [, indent, key, rest] = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(:.*)$/) ?? []
    return key ? `${indent}<span class="code-key">${escapeHtml(key)}</span>${escapeHtml(rest)}` : escapeHtml(line)
  })

  return `<pre class="code">${lines.join('\n')}</pre>`
}
