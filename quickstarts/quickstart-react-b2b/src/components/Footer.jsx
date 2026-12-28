import ReactLogo from './icons/ReactLogo'

const SETUP_GUIDE_URL = 'https://github.com/thunder-id/samples/tree/main/quickstarts/quickstart-react-b2b#readme'

export default function Footer() {
  return (
    <footer className="footer">
      <span className="footer-tech"><ReactLogo size={18} />React</span>
      <span>base URL <span className="footer-value">{import.meta.env.VITE_THUNDERID_BASE_URL}</span></span>
      <span>client ID <span className="footer-value">{import.meta.env.VITE_THUNDERID_CLIENT_ID}</span></span>
      <a href={SETUP_GUIDE_URL} target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>
  )
}
