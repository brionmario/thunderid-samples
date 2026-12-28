import { useEffect } from 'react'
import {
  Loading,
  SignInButton,
  SignedIn,
  SignedOut,
  useGrantedPermissions,
  useTheme,
  useThunderID,
} from '@thunderid/react'
import EnterpriseSso from './components/EnterpriseSso.jsx'
import Footer from './components/Footer.jsx'
import Nav from './components/Nav.jsx'
import TokenClaims from './components/TokenClaims.jsx'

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

function Workspace() {
  const { currentOrganizationUnit, user } = useThunderID()
  const { can } = useGrantedPermissions()
  const roles = Array.isArray(user?.roles) ? user.roles : []
  // Only an admin holds the org permission that managing the company needs.
  const isAdmin = can('org')

  return (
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

        <TokenClaims />

        {isAdmin && (
          <EnterpriseSso
            flowId={import.meta.env.VITE_THUNDERID_SIGN_IN_FLOW_ID}
            ouId={currentOrganizationUnit?.id}
            ouName={currentOrganizationUnit?.name}
          />
        )}
      </main>
    </div>
  )
}

export default function App() {
  const { currentOrganizationUnit } = useThunderID()
  const { colorScheme, toggleTheme } = useTheme()

  // The SDK holds the color scheme, so the app and the SDK's components always match.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', colorScheme === 'dark')
  }, [colorScheme])

  return (
    <div className="app">
      <Nav dark={colorScheme === 'dark'} onToggleTheme={toggleTheme} />
      <Loading>
        <main className="page">
          <p className="muted">Loading…</p>
        </main>
      </Loading>
      <SignedOut>
        <SignedOutHome />
      </SignedOut>
      <SignedIn>
        {/* Keyed by the company, so a switch loads the workspace again with the new tokens. */}
        <Workspace key={currentOrganizationUnit?.id} />
      </SignedIn>
      <Footer />
    </div>
  )
}
