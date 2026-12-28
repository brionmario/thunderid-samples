'use client'
import { SignedIn, SignedOut } from '@thunderid/nextjs'
import { useState, useEffect } from 'react'
import { fetchAccessToken } from '../actions'
import CopyButton from '../components/CopyButton'
import JsonBlock from '../components/JsonBlock'
import SignedOutNotice from '../components/SignedOutNotice'
import { parseJwt } from '../lib/jwt'

function TokenStatus({ exp }: { exp: number }) {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  if (exp <= now) return <p className="bad">Expired</p>
  return <p className="ok">Valid, expires in {Math.floor((exp - now) / 60)} min</p>
}

function TokenDebug() {
  const [rawToken, setRawToken] = useState<string | null>(null)

  useEffect(() => {
    void fetchAccessToken().then((token) => { if (token) setRawToken(token) })
  }, [])

  const jwt = rawToken ? parseJwt(rawToken) : null
  const exp = jwt?.payload?.exp as number | undefined

  const details = [
    { label: 'Issuer', value: jwt?.payload?.iss as string | undefined },
    { label: 'Audience', value: [jwt?.payload?.aud].flat().join(', ') },
    { label: 'Scopes', value: jwt?.payload?.scope as string | undefined },
  ].filter(({ value }) => value)

  return (
    <main className="page">
      <div className="page-heading">
        <h1 className="title">Token debug</h1>
        <p className="lead">The access token, its header, and every claim in its payload.</p>
        {exp && <TokenStatus exp={exp} />}
      </div>

      <section className="code-section">
        <div className="code-header">
          <h2 className="label">Access token</h2>
          <CopyButton value={rawToken} label="access token" />
        </div>
        <code className="code token-raw">
          {jwt ? (
            <>
              <span className="token-part--header">{jwt.parts[0]}</span>.
              <span className="token-part--payload">{jwt.parts[1]}</span>.
              <span className="token-part--signature">{jwt.parts[2]}</span>
            </>
          ) : (
            rawToken ?? 'Loading…'
          )}
        </code>
        {rawToken && !jwt && <p className="muted">This access token is opaque, so it has no claims to decode.</p>}
      </section>

      {(!rawToken || jwt) && (
        <div className="columns">
          <section className="column code-section">
            <h2 className="label">JWT header</h2>
            <JsonBlock value={jwt?.header} />
          </section>
          <section className="column column--narrow code-section">
            <h2 className="label">JWT payload</h2>
            <JsonBlock value={jwt?.payload} />
          </section>
        </div>
      )}

      {details.length > 0 && (
        <dl className="rows">
          {details.map(({ label, value }) => (
            <div key={label} className="row">
              <dt className="row-term">{label}</dt>
              <dd className="row-body mono">{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </main>
  )
}

export default function TokenDebugPage() {
  return (
    <>
      <SignedIn>
        <TokenDebug />
      </SignedIn>
      <SignedOut>
        <SignedOutNotice>Sign in to inspect your access token.</SignedOutNotice>
      </SignedOut>
    </>
  )
}
