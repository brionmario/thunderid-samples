import { useState } from 'react'
import CopyButton from './CopyButton'
import Header from './Header'

function CopyRow({ value, label }) {
  return (
    <div className="copy-row">
      <code className="code">{value}</code>
      <CopyButton value={value} label={label} />
    </div>
  )
}

export default function ConfigNotice({ missing }) {
  const [dark, setDark] = useState(false)
  const { origin } = window.location

  const toggleDark = () => {
    document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark')
    setDark(!dark)
  }

  return (
    <div className="app">
      <Header dark={dark} onToggleTheme={toggleDark} />

      <main className="page">
        <div className="page-heading">
          <h1 className="title">Configuration needed</h1>
          <p className="lead">
            This quickstart can’t reach ThunderID yet. Follow the steps below, then restart the dev server.
          </p>
        </div>

        <ol className="steps">
          <li className="step">
            <h2 className="section-title">1. Set environment variables</h2>
            <div className="step-body">
              <ul className="code">
                {missing.map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
              <p className="muted">
                Copy <code className="mono">.env.example</code> to <code className="mono">.env</code>, fill in the
                values from your ThunderID application, then run <code className="mono">npm run dev</code> again.
              </p>
            </div>
          </li>

          <li className="step">
            <h2 className="section-title">2. Allow this origin for CORS</h2>
            <div className="step-body">
              <p className="muted">
                The browser blocks sign-in requests from this origin until it’s one of your ThunderID deployment’s
                allowed CORS origins. In the <strong>ThunderID Console</strong>, go to{' '}
                <strong>Settings &rarr; CORS &rarr; Allowed origins</strong> and add it.
              </p>
              <CopyRow value={origin} label="allowed origin" />
            </div>
          </li>

          <li className="step">
            <h2 className="section-title">3. Register redirect URIs</h2>
            <div className="step-body">
              <p className="muted">
                This origin is also the app’s redirect URI after sign-in and sign-out. In the{' '}
                <strong>ThunderID Console</strong>, open this application, go to{' '}
                <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add it to both fields.
              </p>
              <div>
                <p className="label">Authorized redirect URI</p>
                <CopyRow value={origin} label="authorized redirect URI" />
              </div>
              <div>
                <p className="label">Post-Logout Redirect URI</p>
                <CopyRow value={origin} label="post-logout redirect URI" />
              </div>
            </div>
          </li>
        </ol>

        <p className="muted">
          Need more info? Take a look at the{' '}
          <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/react/" target="_blank" rel="noopener noreferrer">
            React quickstart guide
          </a>.
        </p>
      </main>
    </div>
  )
}
