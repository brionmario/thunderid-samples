import NextLogo from './icons/NextLogo'

const SETUP_GUIDE_URL = 'https://github.com/thunder-id/samples/tree/main/quickstarts/quickstart-nextjs-b2b#readme'

export default function Footer() {
  return (
    <footer className="footer">
      <span className="footer-tech"><NextLogo size={18} />Next.js</span>
      <span>base URL <span className="footer-value">{process.env.NEXT_PUBLIC_THUNDERID_BASE_URL}</span></span>
      <span>client ID <span className="footer-value">{process.env.NEXT_PUBLIC_THUNDERID_CLIENT_ID}</span></span>
      <a href={SETUP_GUIDE_URL} target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>
  )
}
