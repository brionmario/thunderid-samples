import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { LanguageSwitcher, Loading, SignedIn, SignedOut, UserDropdown, useTheme } from '@thunderid/react'
import Header from './Header'
import ReactLogo from './icons/ReactLogo'

const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/react/'

function LanguageSelect() {
  return (
    <LanguageSwitcher>
      {({ languages, currentLanguage, onLanguageChange, isLoading }) =>
        // The languages come from the server, so there is nothing to choose until it has two.
        languages.length > 1 && (
          <select
            className="control control--select"
            aria-label="Language"
            value={currentLanguage}
            disabled={isLoading}
            onChange={(event) => onLanguageChange(event.target.value)}
          >
            {languages.map(({ code, displayName }) => (
              <option key={code} value={code}>{displayName}</option>
            ))}
          </select>
        )
      }
    </LanguageSwitcher>
  )
}

export default function Nav() {
  const navigate = useNavigate()
  const { colorScheme, toggleTheme } = useTheme()

  // The SDK holds the color scheme, so the app and the SDK's components always match.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', colorScheme)
  }, [colorScheme])

  return (
    <div className="app">
      <Header
        dark={colorScheme === 'dark'}
        onToggleTheme={toggleTheme}
        nav={
          <>
            <SignedIn>
              <nav className="header-nav" aria-label="Main">
                <NavLink to="/" end>Home</NavLink>
                <NavLink to="/account">Account</NavLink>
                <NavLink to="/token">Token debug</NavLink>
              </nav>
            </SignedIn>
            <SignedOut>
              <span className="mono muted">{window.location.host}</span>
            </SignedOut>
          </>
        }
        language={<LanguageSelect />}
        account={
          <SignedIn>
            <UserDropdown manageProfileLabel="Manage Account" onManageProfile={() => navigate('/account')} />
          </SignedIn>
        }
      />

      <Loading>
        <main className="page">
          <p className="muted">Loading…</p>
        </main>
      </Loading>

      <Outlet />

      <footer className="footer">
        <span className="footer-tech"><ReactLogo size={18} />React</span>
        <span>base URL <span className="footer-value">{import.meta.env.VITE_THUNDERID_BASE_URL}</span></span>
        <span>client ID <span className="footer-value">{import.meta.env.VITE_THUNDERID_CLIENT_ID}</span></span>
        <a href={SETUP_GUIDE_URL} target="_blank" rel="noopener noreferrer">Setup guide</a>
      </footer>
    </div>
  )
}
