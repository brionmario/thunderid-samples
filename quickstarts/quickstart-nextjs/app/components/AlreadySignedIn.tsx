import Link from 'next/link'

export default function AlreadySignedIn() {
  return (
    <main className="page signed-out">
      <div className="signed-out-intro">
        <h1 className="title">You’re already signed in.</h1>
        <p className="lead">Your profile, your session, and your tokens are on the home page.</p>
        <Link href="/" className="btn btn-primary btn--large">Go home</Link>
      </div>
    </main>
  )
}
