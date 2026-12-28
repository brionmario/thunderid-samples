'use client'
import { SignedIn, SignedOut, User, useThunderID } from '@thunderid/nextjs'
import { useState, useEffect } from 'react'
import { fetchAccessToken } from './actions'
import CopyButton from './components/CopyButton'
import JsonBlock from './components/JsonBlock'
import SignInCta from './components/SignInCta'
import { parseJwt, type JwtPart } from './lib/jwt'

function greeting(name: string, now: Date | null): string {
  if (!now) return `Hello, ${name}.`
  const h = now.getHours()
  const tod = h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'
  return `Good ${tod}, ${name}.`
}

function formatTime(unixSeconds: number | undefined): string {
  if (!unixSeconds) return '…'
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatCountdown(secsLeft: number): string {
  if (secsLeft <= 0) return 'Expired'
  if (secsLeft < 3600) return `${Math.floor(secsLeft / 60)}m ${secsLeft % 60}s`
  return `${Math.floor(secsLeft / 3600)}h ${Math.floor((secsLeft % 3600) / 60)}m`
}

function shortenToken(token: string): string {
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
    body: 'Hooks, components and configuration for Next.js.',
    cta: 'Reference',
    href: 'https://thunderid.dev/docs/next/sdks/nextjs/overview/',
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
        <SignInCta />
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

function SessionStats({ claims, organizationName }: { claims?: JwtPart | null; organizationName: string }) {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  const exp = claims?.exp as number | undefined
  const secsLeft = exp ? exp - now : null

  return (
    <dl className="stats">
      <div className="stat">
        <dt className="label">Signed in at</dt>
        <dd>{formatTime((claims?.auth_time ?? claims?.iat) as number | undefined)}</dd>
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

type Profile = Partial<Record<'givenName' | 'given_name' | 'displayName' | 'username' | 'email' | 'ouName', string>>

function SignedInHome() {
  const { currentOrganizationUnit, organizationHandle } = useThunderID()
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    // The page also renders on the server, which doesn't know the user's time of day.
    setNow(new Date())
    void fetchAccessToken().then((token) => { if (token) setAccessToken(token) })
  }, [])

  const jwt = accessToken ? parseJwt(accessToken) : null

  return (
    <User>
      {(user: Profile | null) => {
        const givenName = user?.givenName || user?.given_name || user?.displayName || user?.username || 'there'
        const signedInAs = user?.email || user?.username
        const organizationName = currentOrganizationUnit?.name || user?.ouName || organizationHandle || 'Default'

        return (
          <main className="page">
            <div className="page-heading">
              <h1 className="title">{greeting(givenName, now)}</h1>
              {signedInAs && (
                <p className="lead">You’re signed in as <span className="mono">{signedInAs}</span></p>
              )}
            </div>

            <SessionStats claims={jwt?.payload} organizationName={organizationName} />

            <div className="columns">
              <div className="column column--wide">
                {(!accessToken || jwt) && (
                  <section className="code-section">
                    <div className="code-header">
                      <h2 className="label">Access token claims</h2>
                      <CopyButton value={jwt && JSON.stringify(jwt.payload, null, 2)} label="access token claims" />
                    </div>
                    <JsonBlock value={jwt?.payload} />
                  </section>
                )}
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
