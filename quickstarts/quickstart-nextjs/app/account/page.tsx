'use client'
import { ChangeCredential, SignedIn, SignedOut, UserProfile } from '@thunderid/nextjs'
import { useRef, useState } from 'react'
import SignedOutNotice from '../components/SignedOutNotice'

const CREDENTIALS = [{ attribute: 'password', cta: 'Change password' }]

function Credential({ attribute, cta }: { attribute: string; cta: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div>
      <button
        type="button"
        className="btn btn-secondary"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {cta}
      </button>
      {open && (
        <div className="credential-form">
          <ChangeCredential attribute={attribute} title="" onSuccess={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}

function Account() {
  const personalRef = useRef<HTMLElement>(null)
  const securityRef = useRef<HTMLElement>(null)

  return (
    <main className="page">
      <div className="page-heading">
        <h1 className="title">Account</h1>
        <p className="lead">Manage your info and security across ACME apps.</p>
        <nav className="section-nav" aria-label="Account sections">
          <button
            type="button"
            className="btn btn-secondary btn--small"
            onClick={() => personalRef.current?.scrollIntoView({ behavior: 'smooth' })}
          >
            Personal info
          </button>
          <button
            type="button"
            className="btn btn-secondary btn--small"
            onClick={() => securityRef.current?.scrollIntoView({ behavior: 'smooth' })}
          >
            Security
          </button>
        </nav>
      </div>

      <div>
        <section ref={personalRef} className="account-section">
          <div className="account-section-intro">
            <h2 className="section-title">Personal info</h2>
            <p className="muted">The basic profile info others may see.</p>
          </div>
          <div className="account-section-body">
            <UserProfile />
          </div>
        </section>

        <section ref={securityRef} className="account-section">
          <div className="account-section-intro">
            <h2 className="section-title">Security</h2>
            <p className="muted">Your password and other credentials.</p>
          </div>
          <div className="account-section-body">
            {CREDENTIALS.map((credential) => (
              <Credential key={credential.attribute} {...credential} />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default function AccountPage() {
  return (
    <>
      <SignedIn>
        <Account />
      </SignedIn>
      <SignedOut>
        <SignedOutNotice>Sign in to manage your account.</SignedOutNotice>
      </SignedOut>
    </>
  )
}
