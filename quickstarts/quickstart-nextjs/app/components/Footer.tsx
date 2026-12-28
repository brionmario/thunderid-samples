import NextLogo from './icons/NextLogo'

const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/nextjs/'

export default function Footer() {
  const clientId = process.env.NEXT_PUBLIC_THUNDERID_CLIENT_ID

  return (
    <footer className="footer">
      <span className="footer-tech"><NextLogo size={18} />Next.js</span>
      <span>base URL <span className="footer-value">{process.env.NEXT_PUBLIC_THUNDERID_BASE_URL}</span></span>
      {/* The native flow identifies the app by its application ID and has no client ID. */}
      <span>
        {clientId ? 'client ID' : 'application ID'}{' '}
        <span className="footer-value">{clientId ?? process.env.NEXT_PUBLIC_THUNDERID_APPLICATION_ID}</span>
      </span>
      <a href={SETUP_GUIDE_URL} target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>
  )
}
