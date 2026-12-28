import type { Metadata } from 'next'
import { IBM_Plex_Mono, Inter } from 'next/font/google'
import { headers } from 'next/headers'
import { ThunderIDProvider } from '@thunderid/nextjs/server'
import ConfigNotice from './components/ConfigNotice'
import Devtools from './components/Devtools'
import Footer from './components/Footer'
import Nav from './components/Nav'
import './globals.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'ACME Quickstart',
  description: 'An ACME app that signs users in with ThunderID',
}

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: '400', variable: '--font-plex-mono' })

// Redirect-based flow (NEXT_PUBLIC_THUNDERID_CLIENT_ID set) sends the user to
// ThunderID's hosted pages and needs a registered redirect URI. The default,
// native flow renders sign-in/sign-up inline via the app's own routes and
// needs an application ID instead. No redirect URI or CORS setup is required.
const isRedirectFlow = Boolean(process.env.NEXT_PUBLIC_THUNDERID_CLIENT_ID)

const REQUIRED_ENV_VARS = [
  'NEXT_PUBLIC_THUNDERID_BASE_URL',
  'THUNDERID_SESSION_SECRET',
  ...(isRedirectFlow
    ? ['NEXT_PUBLIC_THUNDERID_CLIENT_ID', 'THUNDERID_CLIENT_SECRET']
    : ['NEXT_PUBLIC_THUNDERID_APPLICATION_ID', 'NEXT_PUBLIC_THUNDERID_SIGN_IN_URL', 'NEXT_PUBLIC_THUNDERID_SIGN_UP_URL', 'THUNDERID_FLOW_SECRET']),
]

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key])
  const requestHeaders = await headers()
  const host = requestHeaders.get('host') ?? ''
  const origin = `${requestHeaders.get('x-forwarded-proto') ?? 'http'}://${host}`

  return (
    <html lang="en">
      <body className={`${inter.variable} ${plexMono.variable}`}>
        {missingEnvVars.length > 0 ? (
          <ConfigNotice missing={missingEnvVars} isRedirectFlow={isRedirectFlow} origin={origin} />
        ) : (
          <ThunderIDProvider preferences={{ theme: { mode: 'class' } }}>
            <div className="app">
              <Nav host={host} />
              {children}
              <Footer />
            </div>
            <Devtools />
          </ThunderIDProvider>
        )}
      </body>
    </html>
  )
}
