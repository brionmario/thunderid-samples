import { escapeHtml } from '../utils.js'

const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/browser/'

const JS_LOGO = `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="5" fill="#F0DB4F"/><text x="12" y="17" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="10" fill="#000000">JS</text></svg>`

export function renderFooter() {
  return `
    <footer class="footer">
      <span class="footer-tech">${JS_LOGO}JavaScript</span>
      <span>base URL <span class="footer-value">${escapeHtml(import.meta.env.VITE_THUNDERID_BASE_URL)}</span></span>
      <span>client ID <span class="footer-value">${escapeHtml(import.meta.env.VITE_THUNDERID_CLIENT_ID)}</span></span>
      <a href="${SETUP_GUIDE_URL}" target="_blank" rel="noopener noreferrer">Setup guide</a>
    </footer>`
}
