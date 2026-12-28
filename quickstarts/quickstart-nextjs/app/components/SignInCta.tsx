'use client'
import { SignInButton } from '@thunderid/nextjs'

export default function SignInCta() {
  return (
    <SignInButton>
      {({ signIn, isLoading }) => (
        <button type="button" className="btn btn-primary btn--large" onClick={() => { void signIn?.() }} disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </button>
      )}
    </SignInButton>
  )
}
