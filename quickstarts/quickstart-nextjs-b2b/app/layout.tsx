import type { Metadata } from 'next'
import { Suspense, type ReactNode } from 'react'
import { connection } from 'next/server'
import { ThunderIDProvider } from '@thunderid/nextjs/server'
import Devtools from './components/Devtools'
import './globals.css'

export const metadata: Metadata = {
  title: 'ACME Travel',
  description: 'Companies sign up, switch between organizations and plug in their own identity provider',
}

// The provider reads the session cookie, so it renders for each request rather than at build time.
async function SessionProvider({ children }: { children: ReactNode }) {
  await connection()
  // Reads NEXT_PUBLIC_THUNDERID_* and THUNDERID_* from the environment. The user comes from the ID
  // token, which names the company the session signed in to.
  // The SDK's components follow the `dark` class the header's toggle sets on <html>.
  return (
    <ThunderIDProvider preferences={{ theme: { mode: 'class' }, user: { fetchUserProfile: false } }}>
      {children}
      <Devtools />
    </ThunderIDProvider>
  )
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono&family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <Suspense>
          <SessionProvider>{children}</SessionProvider>
        </Suspense>
      </body>
    </html>
  )
}
