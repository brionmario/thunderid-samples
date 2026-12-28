'use client'
import { useRouter } from 'next/navigation'
import { SignedIn, SignedOut, SignIn } from '@thunderid/nextjs'
import AlreadySignedIn from '../components/AlreadySignedIn'

export default function SignInPage() {
  const router = useRouter()

  return (
    <>
      <SignedIn>
        <AlreadySignedIn />
      </SignedIn>

      <SignedOut>
        <main className="page signed-out">
          <div className="signed-out-intro">
            <h1 className="title">Welcome back.</h1>
            <p className="lead">Sign in to see your profile, your session, and the tokens behind them.</p>
          </div>
          <div className="auth-form">
            <SignIn onSuccess={() => router.push('/')} />
          </div>
        </main>
      </SignedOut>
    </>
  )
}
