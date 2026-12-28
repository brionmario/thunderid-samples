import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page signed-out">
      <div className="signed-out-intro">
        <h1 className="title">Page not found</h1>
        <p className="lead">The page you’re looking for doesn’t exist.</p>
        <Link href="/" className="btn btn-primary btn--large">Return home</Link>
      </div>
    </main>
  )
}
