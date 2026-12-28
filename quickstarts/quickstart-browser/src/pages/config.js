import { renderCopyButton } from '../components/copyButton.js'
import { escapeHtml } from '../utils.js'

function renderCopyRow({ value, label }) {
  return `
    <div class="copy-row">
      <code class="code">${escapeHtml(value)}</code>
      ${renderCopyButton({ value, label })}
    </div>`
}

export function renderConfigNeeded(missing) {
  const { origin } = window.location

  return `
    <main class="page">
      <div class="page-heading">
        <h1 class="title">Configuration needed</h1>
        <p class="lead">
          This quickstart can’t reach ThunderID yet. Follow the steps below, then restart the dev server.
        </p>
      </div>

      <ol class="steps">
        <li class="step">
          <h2 class="section-title">1. Set environment variables</h2>
          <div class="step-body">
            <ul class="code">
              ${missing.map((key) => `<li>${escapeHtml(key)}</li>`).join('')}
            </ul>
            <p class="muted">
              Copy <code class="mono">.env.example</code> to <code class="mono">.env</code>, fill in the
              values from your ThunderID application, then run <code class="mono">npm run dev</code> again.
            </p>
          </div>
        </li>

        <li class="step">
          <h2 class="section-title">2. Allow this origin for CORS</h2>
          <div class="step-body">
            <p class="muted">
              The browser blocks sign-in requests from this origin until it’s one of your ThunderID deployment’s
              allowed CORS origins. In the <strong>ThunderID Console</strong>, go to
              <strong>Settings &rarr; CORS &rarr; Allowed origins</strong> and add it.
            </p>
            ${renderCopyRow({ value: origin, label: 'allowed origin' })}
          </div>
        </li>

        <li class="step">
          <h2 class="section-title">3. Register redirect URIs</h2>
          <div class="step-body">
            <p class="muted">
              This origin is also the app’s redirect URI after sign-in and sign-out. In the
              <strong>ThunderID Console</strong>, open this application, go to
              <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add it to both fields.
            </p>
            <div>
              <p class="label">Authorized redirect URI</p>
              ${renderCopyRow({ value: origin, label: 'authorized redirect URI' })}
            </div>
            <div>
              <p class="label">Post-Logout Redirect URI</p>
              ${renderCopyRow({ value: origin, label: 'post-logout redirect URI' })}
            </div>
          </div>
        </li>
      </ol>

      <p class="muted">
        Need more info? Take a look at the
        <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/browser/" target="_blank" rel="noopener noreferrer">Browser quickstart guide</a>.
      </p>
    </main>`
}
