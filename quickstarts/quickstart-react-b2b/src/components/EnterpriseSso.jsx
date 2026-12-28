import { useState } from 'react'
import { FlowVariablesForm, createConnection, useManagementRequestConfig, useThunderID } from '@thunderid/react'

const FIELDS = [
  { name: 'name', label: 'Name', placeholder: 'Northstar SSO' },
  { name: 'clientId', label: 'Client ID' },
  { name: 'clientSecret', label: 'Client secret', type: 'password' },
  { name: 'authorizationEndpoint', label: 'Authorization endpoint', type: 'url' },
  { name: 'tokenEndpoint', label: 'Token endpoint', type: 'url' },
  { name: 'userInfoEndpoint', label: 'User info endpoint', type: 'url' },
  { name: 'jwksEndpoint', label: 'JWKS endpoint', type: 'url' },
  { name: 'issuer', label: 'Issuer' },
]

/**
 * Lets a company admin plug in the company's own identity provider. The admin adds an OpenID Connect
 * connection owned by the company with `createConnection`, then picks it as the company's value of
 * the shared sign-in flow's `enterpriseIdp` variable with `FlowVariablesForm`. Both calls carry the
 * admin's own access token, so ThunderID applies them to the company the token names.
 */
export default function EnterpriseSso({ flowId, ouId, ouName }) {
  const { baseUrl } = useThunderID()
  const requestConfig = useManagementRequestConfig('connections')
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState(null)
  // Changes after a connection is added, so the form loads the connections again.
  const [version, setVersion] = useState(0)
  const callbackUrl = `${baseUrl}/gate/callback`

  const addConnection = async (event) => {
    event.preventDefault()
    setError(null)
    try {
      await createConnection({
        ...requestConfig,
        type: 'oidc',
        payload: {
          ...Object.fromEntries(new FormData(event.currentTarget)),
          ouId,
          redirectUri: callbackUrl,
          scopes: ['openid', 'profile', 'email'],
        },
      })
      setIsAdding(false)
      setVersion((current) => current + 1)
    } catch (err) {
      setError(err.message ?? 'Could not add the identity provider.')
    }
  }

  return (
    <section id="enterprise-sso" className="section section--ruled">
      <div className="section-intro">
        <h2 className="section-label">Enterprise SSO</h2>
        <p className="muted">
          Let everyone at {ouName} sign in to ACME Travel with your company’s own identity provider. Register an OpenID
          Connect application in it with the callback URL <code className="mono">{callbackUrl}</code>, add it here, and
          select it. Employees then choose <strong>Sign in with enterprise SSO</strong> and enter your organization
          handle.
        </p>
      </div>

      {isAdding ? (
        <form className="form" onSubmit={addConnection}>
          {error && <p className="bad" role="alert">{error}</p>}
          {FIELDS.map((field) => (
            <label key={field.name} className="field">
              {field.label}
              <input name={field.name} type={field.type ?? 'text'} placeholder={field.placeholder} required />
            </label>
          ))}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Add identity provider
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <FlowVariablesForm
          key={version}
          flowId={flowId}
          ouId={ouId}
          ouName={ouName}
          showScopeNotice
          title="Enterprise SSO connection"
          onCreateConnection={() => setIsAdding(true)}
        />
      )}
    </section>
  )
}
