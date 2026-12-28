import { useState, useEffect } from 'react'
import { SignedIn, SignedOut, SignInButton, User, useThunderID } from '@thunderid/react'
import CopyButton from '../components/CopyButton'
import JsonBlock from '../components/JsonBlock'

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
    body: 'Hooks, components and configuration for React.',
    cta: 'Reference',
    href: 'https://thunderid.dev/docs/next/sdks/react/overview/',
  },
]

function SignedOutHome() {
  return (
    <main className="page signed-out">
      <div className="signed-out-intro">
        <h1 className="title">You’re signed out.</h1>
        <p className="lead">
          Sign in, and this page becomes your profile, your session, and the tokens behind them.
        </p>
        <SignInButton>
          {({ signIn, isLoading }) => (
            <button type="button" className="btn btn-primary btn--large" onClick={signIn} disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Sign in'}
            </button>
          )}
        </SignInButton>
      </div>

      <div className="signed-out-preview">
        <h2 className="label">After you sign in</h2>
        <dl className="rows">
          {AFTER_SIGN_IN.map(({ title, body }) => (
            <div key={title} className="row">
              <dt className="row-term">{title}</dt>
              <dd className="row-body muted">{body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </main>
  )
}

function SessionStats({ idToken, organizationName }) {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  const secsLeft = idToken?.exp ? idToken.exp - now : null

  return (
    <dl className="stats">
      <div className="stat">
        <dt className="label">Signed in at</dt>
        <dd>{formatTime(idToken?.auth_time ?? idToken?.iat)}</dd>
      </div>
      <div className="stat">
        <dt className="label">Session expires in</dt>
        <dd className={secsLeft !== null && secsLeft < 300 ? 'bad' : undefined}>
          {secsLeft === null ? '…' : formatCountdown(secsLeft)}
        </dd>
      </div>
      <div className="stat">
        <dt className="label">Organisation</dt>
        <dd>{organizationName}</dd>
      </div>
    </dl>
  )
}

function SignedInHome() {
  const { getAccessToken, getDecodedIdToken, organization } = useThunderID()
  const [idToken, setIdToken] = useState(null)
  const [accessToken, setAccessToken] = useState(null)

  useEffect(() => {
    getDecodedIdToken().then(setIdToken).catch(() => {})
    getAccessToken().then(setAccessToken).catch(() => {})
  }, [getAccessToken, getDecodedIdToken])

  return (
    <User>
      {(user) => {
        const givenName = user?.givenName || user?.given_name || user?.displayName || user?.username || 'there'
        const signedInAs = user?.email || user?.username
        const organizationName =
          organization?.displayName || organization?.name || user?.ouName || user?.org || 'Default'

        return (
          <main className="page">
            <div className="page-heading">
              <h1 className="title">{greeting(givenName)}</h1>
              {signedInAs && (
                <p className="lead">You’re signed in as <span className="mono">{signedInAs}</span></p>
              )}
            </div>

            <SessionStats idToken={idToken} organizationName={organizationName} />

            <div className="columns">
              <div className="column column--wide">
                <section className="code-section">
                  <div className="code-header">
                    <h2 className="label">ID token claims</h2>
                    <CopyButton value={idToken && JSON.stringify(idToken, null, 2)} label="ID token claims" />
                  </div>
                  <JsonBlock value={idToken} />
                </section>
                <section className="code-section">
                  <div className="code-header">
                    <h2 className="label">Access token</h2>
                    <CopyButton value={accessToken} label="access token" />
                  </div>
                  <pre className="code">{accessToken ? shortenToken(accessToken) : '…'}</pre>
                </section>
              </div>

              <section className="column column--narrow next-steps">
                <h2 className="label">What’s next</h2>
                <ul className="rows">
                  {NEXT_STEPS.map(({ title, body, cta, href }) => (
                    <li key={title} className="row">
                      <div className="row-body">
                        <p className="row-title">{title}</p>
                        <p className="muted">{body}</p>
                      </div>
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${cta}: ${title}`}>
                        {cta}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </main>
        )
      }}
    </User>
  )
}

export default function HomePage() {
  return (
    <>
      <SignedOut>
        <SignedOutHome />
      </SignedOut>
      <SignedIn>
        <SignedInHome />
      </SignedIn>
    </>
  )
}
