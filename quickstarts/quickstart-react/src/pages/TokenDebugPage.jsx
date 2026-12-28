import { useState, useEffect } from 'react'
import { useThunderID } from '@thunderid/react'
import CopyButton from '../components/CopyButton'
import JsonBlock from '../components/JsonBlock'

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

function TokenStatus({ exp }) {
  const [now, setNow] = useState(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000)
    return () => clearInterval(id)
  }, [])

  if (exp <= now) return <p className="bad">Expired</p>
  return <p className="ok">Valid, expires in {Math.floor((exp - now) / 60)} min</p>
}

export default function TokenDebugPage() {
  const { getAccessToken } = useThunderID()
  const [rawToken, setRawToken] = useState(null)

  useEffect(() => {
    getAccessToken().then(setRawToken).catch(() => {})
  }, [getAccessToken])

  const parts = rawToken ? rawToken.split('.') : []
  const isJwt = parts.length === 3
  const jwtHeader = isJwt ? decodeJwtPart(parts[0]) : null
  const jwtPayload = isJwt ? decodeJwtPart(parts[1]) : null

  const details = [
    { label: 'Issuer', value: jwtPayload?.iss },
    { label: 'Audience', value: [jwtPayload?.aud].flat().join(', ') },
    { label: 'Scopes', value: jwtPayload?.scope },
  ].filter(({ value }) => value)

  return (
    <main className="page">
      <div className="page-heading">
        <h1 className="title">Token debug</h1>
        <p className="lead">The access token, its header, and every claim in its payload.</p>
        {jwtPayload?.exp && <TokenStatus exp={jwtPayload.exp} />}
      </div>

      <section className="code-section">
        <div className="code-header">
          <h2 className="label">Access token</h2>
          <CopyButton value={rawToken} label="access token" />
        </div>
        <code className="code token-raw">
          {isJwt ? (
            <>
              <span className="token-part--header">{parts[0]}</span>.
              <span className="token-part--payload">{parts[1]}</span>.
              <span className="token-part--signature">{parts[2]}</span>
            </>
          ) : (
            rawToken ?? 'Loading…'
          )}
        </code>
        {rawToken && !isJwt && <p className="muted">This access token is opaque, so it has no claims to decode.</p>}
      </section>

      {(!rawToken || isJwt) && (
        <div className="columns">
          <section className="column code-section">
            <h2 className="label">JWT header</h2>
            <JsonBlock value={jwtHeader} />
          </section>
          <section className="column column--narrow code-section">
            <h2 className="label">JWT payload</h2>
            <JsonBlock value={jwtPayload} />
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
