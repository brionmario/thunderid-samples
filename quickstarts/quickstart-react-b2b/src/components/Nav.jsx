import { OrganizationUnitSwitcher, SignOutButton, SignedIn, SignedOut, useThunderID } from '@thunderid/react'

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  )
}

export default function Nav({ dark, onToggleTheme }) {
  const { user } = useThunderID()

  return (
    <header className="header">
      <a href="/" className="brand">
        <span className="brand-mark" aria-hidden="true">A</span>
        ACME Travel
      </a>
      <SignedIn>
        {/* Lists the companies the user belongs to and switches the session to the one picked. A switch
            that falls back to a redirect is a new sign-in, so it names the same resource server as the
            first one. */}
        <OrganizationUnitSwitcher
          scope="siblings"
          title=""
          switchOptions={{ resource: import.meta.env.VITE_THUNDERID_RESOURCE }}
        />
      </SignedIn>
      <SignedOut>
        <span className="mono muted">{window.location.host}</span>
      </SignedOut>
      <div className="header-actions">
        <button
          type="button"
          className="control--icon"
          onClick={onToggleTheme}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
        <SignedIn>
          <span className="avatar" aria-hidden="true">{user?.username?.charAt(0)}</span>
          <SignOutButton>
            {({ signOut, isLoading }) => (
              <button type="button" className="btn btn-secondary btn--small" onClick={() => void signOut()} disabled={isLoading}>
                Sign out
              </button>
            )}
          </SignOutButton>
        </SignedIn>
      </div>
    </header>
  )
}
