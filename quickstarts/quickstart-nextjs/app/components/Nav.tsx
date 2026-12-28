'use client'
import { SignedIn, SignedOut, UserDropdown, useThunderID } from '@thunderid/nextjs'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import Header from './Header'
import useDarkMode from './useDarkMode'

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/account', label: 'Account' },
  { href: '/token', label: 'Token debug' },
]

export default function Nav({ host }: { host: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const { preferences } = useThunderID()
  const { dark, toggleDark } = useDarkMode(preferences?.theme?.mode)

  return (
    <Header
      dark={dark}
      onToggleTheme={toggleDark}
      nav={
        <>
          <SignedIn>
            <nav className="header-nav" aria-label="Main">
              {LINKS.map(({ href, label }) => (
                <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
                  {label}
                </Link>
              ))}
            </nav>
          </SignedIn>
          <SignedOut>
            <span className="mono muted">{host}</span>
          </SignedOut>
        </>
      }
      account={
        <SignedIn>
          <UserDropdown manageProfileLabel="Manage Account" onManageProfile={() => router.push('/account')} />
        </SignedIn>
      }
    />
  )
}
