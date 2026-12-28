import SignInCta from './SignInCta'

export default function SignedOutNotice({ children }: { children: string }) {
  return (
    <main className="page signed-out">
      <div className="signed-out-intro">
        <h1 className="title">You’re signed out.</h1>
        <p className="lead">{children}</p>
        <SignInCta />
      </div>
    </main>
  )
}
