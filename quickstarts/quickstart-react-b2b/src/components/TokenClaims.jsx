import { useEffect, useState } from 'react'
import { useThunderID } from '@thunderid/react'
import JsonBlock from './JsonBlock'

const CLAIMS = ['ouName', 'ouHandle', 'ouId', 'roles', 'scope']

const decodePayload = (token) => {
  const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
  const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0))
  return JSON.parse(new TextDecoder().decode(bytes))
}

/**
 * Shows the access token's organization, roles and scopes. They change with every switch, because a
 * switch signs the user in to another company and replaces the tokens.
 */
export default function TokenClaims() {
  const { currentOrganizationUnit, getAccessToken } = useThunderID()
  const [claims, setClaims] = useState(null)

  useEffect(() => {
    getAccessToken()
      .then((token) => setClaims(decodePayload(token)))
      .catch(() => setClaims(null))
  }, [getAccessToken, currentOrganizationUnit?.id])

  if (!claims) {
    return null
  }

  return (
    <section id="access-token" className="section">
      <div className="section-intro">
        <h2 className="section-label">Access token</h2>
        <p className="muted">The organization, roles and scopes ThunderID issued for this company.</p>
      </div>
      <dl className="claims rows">
        {CLAIMS.map((name) => (
          <div key={name} className="row">
            <dt className="row-term">{name}</dt>
            <dd className="row-body mono">{[claims[name]].flat().join(', ') || 'none'}</dd>
          </div>
        ))}
      </dl>
      <details className="claims-json">
        <summary>All claims</summary>
        <JsonBlock value={claims} />
      </details>
    </section>
  )
}
