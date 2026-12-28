import { isDarkTheme, toggleTheme } from '../theme.js'
import { escapeHtml, getFullName, renderAvatar } from '../utils.js'

const ICON_MOON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`
const ICON_SUN = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`

function renderHeader({ nav = '', account = '' }) {
  return `
    <header class="header">
      <a href="/" class="brand" id="nav-logo-btn">
        <span class="brand-mark" aria-hidden="true">A</span>
        ACME Quickstart
      </a>
      ${nav}
      <div class="header-actions">
        <button type="button" class="control control--icon" id="dark-toggle"></button>
        ${account}
      </div>
    </header>`
}

export function renderSignedOutNav() {
  return renderHeader({ nav: `<span class="mono muted">${escapeHtml(window.location.host)}</span>` })
}

export function renderSignedInNav({ user, currentPage }) {
  const email = user?.email || ''
  const current = (page) => (currentPage === page ? 'aria-current="page"' : '')

  return renderHeader({
    nav: `
      <nav class="header-nav" aria-label="Main">
        <button type="button" id="nav-back-btn" ${current('home')}>Home</button>
        <button type="button" id="nav-account-btn" ${current('account')}>Account</button>
        <button type="button" id="nav-token-btn" ${current('token')}>Token debug</button>
      </nav>`,
    account: `
      <div class="ud-wrapper" id="ud-wrapper">
        <button type="button" class="ud-trigger" id="ud-trigger" aria-label="User menu" aria-expanded="false" aria-controls="ud-menu">
          ${renderAvatar(user)}
        </button>
        <div class="ud-menu" id="ud-menu">
          <div class="ud-header">
            ${renderAvatar(user)}
            <div class="ud-header-text">
              <div class="ud-name">${escapeHtml(getFullName(user))}</div>
              ${email ? `<div class="ud-header-email">${escapeHtml(email)}</div>` : ''}
            </div>
          </div>
          <button type="button" class="ud-item" id="ud-manage-profile">Manage Account</button>
          <button type="button" class="ud-item" id="ud-token-debug">Inspect access token</button>
          <button type="button" class="ud-item" id="ud-sign-out">Sign out</button>
        </div>
      </div>`,
  })
}

function setUserMenuOpen(open) {
  document.getElementById('ud-menu')?.classList.toggle('ud-menu--open', open)
  document.getElementById('ud-trigger')?.setAttribute('aria-expanded', String(open))
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#ud-wrapper')) setUserMenuOpen(false)
})

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !document.querySelector('.ud-menu--open')) return
  setUserMenuOpen(false)
  document.getElementById('ud-trigger').focus()
})

export function attachThemeToggle() {
  const toggle = document.getElementById('dark-toggle')

  const update = () => {
    const dark = isDarkTheme()
    toggle.innerHTML = dark ? ICON_SUN : ICON_MOON
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme')
  }

  toggle.addEventListener('click', () => {
    toggleTheme()
    update()
  })
  update()
}

export function attachNavHandlers({ navigateTo, auth }) {
  attachThemeToggle()

  document.getElementById('nav-logo-btn').addEventListener('click', (e) => {
    e.preventDefault()
    navigateTo('home')
  })

  const pageButtons = {
    'nav-back-btn': 'home',
    'nav-account-btn': 'account',
    'nav-token-btn': 'token',
    'ud-manage-profile': 'account',
    'ud-token-debug': 'token',
  }
  Object.entries(pageButtons).forEach(([id, page]) => {
    document.getElementById(id).addEventListener('click', () => navigateTo(page))
  })

  document.getElementById('ud-trigger').addEventListener('click', (e) => {
    setUserMenuOpen(e.currentTarget.getAttribute('aria-expanded') !== 'true')
  })

  document.getElementById('ud-sign-out').addEventListener('click', () => {
    auth.signOut()
  })
}
