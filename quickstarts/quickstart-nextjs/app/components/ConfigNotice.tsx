'use client'
import CopyButton from './CopyButton'
import Header from './Header'
import useDarkMode from './useDarkMode'

function CopyRow({ value, label }: { value: string; label: string }) {
  return (
    <div className="copy-row">
      <code className="code">{value}</code>
      <CopyButton value={value} label={label} />
    </div>
  )
}

interface ConfigNoticeProps {
  missing: string[]
  isRedirectFlow: boolean
  origin: string
}

export default function ConfigNotice({ missing, isRedirectFlow, origin }: ConfigNoticeProps) {
  const { dark, toggleDark } = useDarkMode()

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

          {isRedirectFlow && (
            <li className="step">
              <h2 className="section-title">2. Register redirect URIs</h2>
              <div className="step-body">
                <p className="muted">
                  This app’s server handles sign-in and sign-out, so there is no CORS setting to change. In the{' '}
                  <strong>ThunderID Console</strong>, open this application, go to{' '}
                  <strong>Advanced Settings &rarr; OAuth2 Configuration</strong>, and add this origin to both fields.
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
          )}
        </ol>

        <p className="muted">
          Need more info? Take a look at the{' '}
          <a href="https://thunderid.dev/docs/next/getting-started/connect-your-application/nextjs/" target="_blank" rel="noopener noreferrer">
            Next.js quickstart guide
          </a>.
        </p>
      </main>
    </div>
  )
}
