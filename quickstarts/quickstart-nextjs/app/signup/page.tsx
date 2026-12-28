'use client'
import { SignedIn, SignedOut, SignUp } from '@thunderid/nextjs'
import AlreadySignedIn from '../components/AlreadySignedIn'

export default function SignUpPage() {
  return (
    <>
      <SignedIn>
        <AlreadySignedIn />
      </SignedIn>

      <SignedOut>
        <main className="page signed-out">
          <div className="signed-out-intro">
            <h1 className="title">Create your account.</h1>
            <p className="lead">One account for every ACME app.</p>
          </div>
          <div className="auth-form">
            <SignUp afterSignUpUrl="/" />
          </div>
        </main>
      </SignedOut>
    </>
  )
}
