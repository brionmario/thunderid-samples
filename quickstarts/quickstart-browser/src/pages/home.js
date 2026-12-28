import { renderCopyButton } from '../components/copyButton.js'
import { renderJsonBlock } from '../components/jsonBlock.js'
import { escapeHtml } from '../utils.js'

const AFTER_SIGN_IN = [
  { title: 'Home', body: 'Your name, when you signed in, and how long the session has left.' },
  { title: 'Account', body: 'Edit your profile and change your password.' },
  { title: 'Token debug', body: 'The access token, its header, and every claim in its payload.' },
]

const NEXT_STEPS = [
  {
    title: 'Explore use cases',
    body: 'Auth flows for web, mobile, APIs and agents.',
    cta: 'Browse',
    href: 'https://thunderid.dev/docs/next/use-cases/overview/',
  },
  {
    title: 'Learn about flows',
    body: 'Authorization code, PKCE, client credentials and device flows.',
    cta: 'Read guide',
    href: 'https://thunderid.dev/docs/next/guides/flows/what-are-flows/',
  },
  {
    title: 'Style your experience',
    body: 'Login UI, branding and email templates.',
    cta: 'Design guide',
    href: 'https://thunderid.dev/docs/next/guides/design/overview/',
  },
  {
    title: 'Explore SDK APIs',
    body: 'Client methods, PKCE configuration and token management.',
    cta: 'Reference',
    href: 'https://thunderid.dev/docs/next/sdks/browser/overview/',
  },
]

function greeting(name) {
  const h = new Date().getHours()
  const tod = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
  return `Good ${tod}, ${name}.`
}

function formatTime(unixSeconds) {
  if (!unixSeconds) return '…'
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatCountdown(secsLeft) {
  if (secsLeft <= 0) return 'Expired'
  if (secsLeft < 3600) return `${Math.floor(secsLeft / 60)}m ${secsLeft % 60}s`
  return `${Math.floor(secsLeft / 3600)}h ${Math.floor((secsLeft % 3600) / 60)}m`
}

function shortenToken(token) {
  return token.length > 20 ? `${token.slice(0, 8)}…${token.slice(-8)}` : token
}

export function renderSignedOut() {
  return `
    <main class="page signed-out">
      <div class="signed-out-intro">
        <h1 class="title">You’re signed out.</h1>
        <p class="lead">
          Sign in, and this page becomes your profile, your session, and the tokens behind them.
        </p>
        <button type="button" class="btn btn-primary btn--large" id="hero-sign-in-btn">Sign in</button>
      </div>

      <div class="signed-out-preview">
        <h2 class="label">After you sign in</h2>
        <dl class="rows">
          ${AFTER_SIGN_IN.map(({ title, body }) => `
            <div class="row">
              <dt class="row-term">${title}</dt>
              <dd class="row-body muted">${body}</dd>
            </div>`).join('')}
        </dl>
      </div>
    </main>`
}

export function attachSignedOutHandlers({ auth }) {
  const btn = document.getElementById('hero-sign-in-btn')

  btn.addEventListener('click', async () => {
    btn.disabled = true
    btn.textContent = 'Signing in…'
    try {
      await auth.signIn()
    } catch (err) {
      console.error(err)
      btn.disabled = false
      btn.textContent = 'Sign in'
    }
  })
}

export function renderHome({ user, idToken, rawToken }) {
  const givenName = user?.given_name || user?.name || user?.username || 'there'
  const signedInAs = user?.email || user?.username
  const organizationName = idToken?.org_name || idToken?.org_handle || 'Default'

  return `
    <main class="page">
      <div class="page-heading">
        <h1 class="title">${escapeHtml(greeting(givenName))}</h1>
        ${signedInAs ? `<p class="lead">You’re signed in as <span class="mono">${escapeHtml(signedInAs)}</span></p>` : ''}
      </div>

      <dl class="stats">
        <div class="stat">
          <dt class="label">Signed in at</dt>
          <dd>${formatTime(idToken?.auth_time ?? idToken?.iat)}</dd>
        </div>
        <div class="stat">
          <dt class="label">Session expires in</dt>
          <dd id="countdown-value">…</dd>
        </div>
        <div class="stat">
          <dt class="label">Organisation</dt>
          <dd>${escapeHtml(organizationName)}</dd>
        </div>
      </dl>

      <div class="columns">
        <div class="column column--wide">
          <section class="code-section">
            <div class="code-header">
              <h2 class="label">ID token claims</h2>
              ${renderCopyButton({ value: idToken && JSON.stringify(idToken, null, 2), label: 'ID token claims' })}
            </div>
            ${renderJsonBlock(idToken)}
          </section>
          <section class="code-section">
            <div class="code-header">
              <h2 class="label">Access token</h2>
              ${renderCopyButton({ value: rawToken, label: 'access token' })}
            </div>
            <pre class="code">${rawToken ? escapeHtml(shortenToken(rawToken)) : '…'}</pre>
          </section>
        </div>

        <section class="column column--narrow next-steps">
          <h2 class="label">What’s next</h2>
          <ul class="rows">
            ${NEXT_STEPS.map(({ title, body, cta, href }) => `
              <li class="row">
                <div class="row-body">
                  <p class="row-title">${title}</p>
                  <p class="muted">${body}</p>
                </div>
                <a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${cta}: ${title}">${cta}</a>
              </li>`).join('')}
          </ul>
        </section>
      </div>
    </main>`
}

export function startCountdown({ idToken }) {
  if (!idToken?.exp) return null

  const el = document.getElementById('countdown-value')
  const update = () => {
    const secsLeft = idToken.exp - Math.floor(Date.now() / 1000)
    el.textContent = formatCountdown(secsLeft)
    el.classList.toggle('bad', secsLeft < 300)
  }

  update()
  return setInterval(update, 1000)
}
