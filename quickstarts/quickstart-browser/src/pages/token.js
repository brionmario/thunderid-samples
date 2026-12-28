import { renderCopyButton } from '../components/copyButton.js'
import { renderJsonBlock } from '../components/jsonBlock.js'
import { escapeHtml } from '../utils.js'

function decodeJwtPart(part) {
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

function parseToken(rawToken) {
  const parts = rawToken ? rawToken.split('.') : []
  // An opaque token has no parts to decode.
  if (parts.length !== 3) return { isJwt: false }
  return { isJwt: true, parts, header: decodeJwtPart(parts[0]), payload: decodeJwtPart(parts[1]) }
}

export function renderTokenDebug({ rawToken }) {
  const { isJwt, parts, header, payload } = parseToken(rawToken)

  const details = [
    { label: 'Issuer', value: payload?.iss },
    { label: 'Audience', value: [payload?.aud].flat().join(', ') },
    { label: 'Scopes', value: payload?.scope },
  ].filter(({ value }) => value)

  return `
    <main class="page token-main">
      <div class="page-heading">
        <h1 class="title">Token debug</h1>
        <p class="lead">The access token, its header, and every claim in its payload.</p>
        ${payload?.exp ? '<p id="token-status"></p>' : ''}
      </div>

      <section class="code-section">
        <div class="code-header">
          <h2 class="label">Access token</h2>
          ${renderCopyButton({ value: rawToken, label: 'access token' })}
        </div>
        <code class="code token-raw">${isJwt
          ? `<span class="token-part--header">${escapeHtml(parts[0])}</span>.<span class="token-part--payload">${escapeHtml(parts[1])}</span>.<span class="token-part--signature">${escapeHtml(parts[2])}</span>`
          : escapeHtml(rawToken || 'No access token is available.')}</code>
        ${rawToken && !isJwt ? '<p class="muted">This access token is opaque, so it has no claims to decode.</p>' : ''}
      </section>

      ${isJwt ? `
        <div class="columns">
          <section class="column code-section">
            <h2 class="label">JWT header</h2>
            ${renderJsonBlock(header)}
          </section>
          <section class="column column--narrow code-section">
            <h2 class="label">JWT payload</h2>
            ${renderJsonBlock(payload)}
          </section>
        </div>` : ''}

      ${details.length > 0 ? `
        <dl class="rows">
          ${details.map(({ label, value }) => `
            <div class="row">
              <dt class="row-term">${label}</dt>
              <dd class="row-body mono">${escapeHtml(value)}</dd>
            </div>`).join('')}
        </dl>` : ''}
    </main>`
}

export function startTokenStatus({ rawToken }) {
  const el = document.getElementById('token-status')
  if (!el) return null

  const { exp } = parseToken(rawToken).payload
  const update = () => {
    const secsLeft = exp - Math.floor(Date.now() / 1000)
    el.className = secsLeft > 0 ? 'ok' : 'bad'
    el.textContent = secsLeft > 0 ? `Valid, expires in ${Math.floor(secsLeft / 60)} min` : 'Expired'
  }

  update()
  return setInterval(update, 1000)
}
