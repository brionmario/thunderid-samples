'use client'

import { SignInButton, SignedIn, SignedOut, useThunderID } from '@thunderid/nextjs'
import EnterpriseSso from './EnterpriseSso'
import JsonBlock from './JsonBlock'

type Claims = Record<string, unknown>

const CLAIMS = ['ouName', 'ouHandle', 'ouId', 'roles', 'scope']

const AFTER_SIGN_IN = [
  { title: 'Company', body: 'The company you signed in to, its handle, and the roles you hold there.' },
  { title: 'Access token', body: 'The organization, roles and scopes issued for that company.' },
  { title: 'Enterprise SSO', body: 'Your company’s own identity provider, if you are an admin.' },
]

function SignedOutHome() {
  return (
    <main className="page signed-out">
      <div className="signed-out-intro">
        <h1 className="title">You’re signed out.</h1>
        <p className="lead">
          Sign in to your company or register a new one, and switch between the companies you belong to.
        </p>
        <SignInButton>
          {({ signIn, isLoading }) => (
            <button type="button" className="btn btn-primary btn--large" onClick={() => void signIn()} disabled={isLoading}>
              Sign in or register a company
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

function TokenClaims({ claims }: { claims: Claims }) {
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

export default function Workspace({ claims }: { claims: Claims | null }) {
  const { currentOrganizationUnit, user } = useThunderID()
  const roles: string[] = Array.isArray(user?.roles) ? user.roles : []
  // Only an admin holds the org permission that managing the company needs.
  const isAdmin = String(claims?.scope ?? '')
    .split(' ')
    .includes('org')

  return (
    <>
      <SignedOut>
        <SignedOutHome />
      </SignedOut>

      <SignedIn>
        <div className="workspace">
          <nav className="workspace-nav" aria-label="Workspace">
            <p className="label">{isAdmin ? 'Admin workspace' : 'Workspace'}</p>
            <a href="#overview">Overview</a>
            <a href="#access-token">Access token</a>
            {isAdmin && <a href="#enterprise-sso">Enterprise SSO</a>}
          </nav>

          <main className="workspace-main">
            <div id="overview" className="page-heading">
              <h1 className="title">Welcome, {user?.username ?? 'there'}.</h1>
              <p className="lead">
                Signed in to {currentOrganizationUnit?.name}
                {user?.email && <> as <span className="mono">{user.email}</span></>}
              </p>
            </div>

            <dl className="stats">
              <div className="stat">
                <dt className="label">Company</dt>
                <dd>{currentOrganizationUnit?.name}</dd>
              </div>
              <div className="stat">
                <dt className="label">Handle</dt>
                <dd>{currentOrganizationUnit?.handle}</dd>
              </div>
              <div className="stat">
                <dt className="label">Your roles</dt>
                <dd>{roles.length > 0 ? roles.join(', ') : 'None'}</dd>
              </div>
            </dl>

            {claims && <TokenClaims claims={claims} />}

            {isAdmin && currentOrganizationUnit && (
              <EnterpriseSso
                key={currentOrganizationUnit.id}
                flowId={process.env.NEXT_PUBLIC_THUNDERID_SIGN_IN_FLOW_ID ?? ''}
                ouId={currentOrganizationUnit.id}
                ouName={currentOrganizationUnit.name}
              />
            )}
          </main>
        </div>
      </SignedIn>
    </>
  )
}
