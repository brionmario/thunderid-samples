import {esc, escAttr} from './components.mjs';
import {expressLogo} from './expressLogo.mjs';

const SETUP_GUIDE_URL = 'https://thunderid.dev/docs/next/getting-started/connect-your-application/express/';

const MOON_ICON = `<svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`;
const SUN_ICON = `<svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;

function userMenu(user) {
  const fullName = [user?.given_name, user?.family_name].filter(Boolean).join(' ');
  const displayName = fullName || user?.name || user?.username || user?.email || 'Account';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
  const avatar = `<span class="avatar" aria-hidden="true">${esc(initials)}</span>`;

  return `<details class="user-menu">
    <summary class="user-menu-trigger" aria-label="User menu">${avatar}</summary>
    <div class="user-menu-list">
      <div class="user-menu-header">
        ${avatar}
        <div class="user-menu-header-text">
          <div class="user-menu-header-name">${esc(displayName)}</div>
          ${user?.email ? `<div class="user-menu-header-email">${esc(user.email)}</div>` : ''}
        </div>
      </div>
      <a class="user-menu-item" href="/token">Inspect access token</a>
      <a class="user-menu-item" href="/logout">Sign out</a>
    </div>
  </details>`;
}

function header({signedIn, currentPath, user}) {
  const link = (href, label) =>
    `<a href="${href}"${currentPath === href ? ' aria-current="page"' : ''}>${label}</a>`;

  return `<header class="header">
    <a href="/" class="brand"><span class="brand-mark" aria-hidden="true">A</span>ACME Quickstart</a>
    ${
      signedIn
        ? `<nav class="header-nav" aria-label="Main">${link('/', 'Home')}${link('/token', 'Token debug')}</nav>`
        : '<span class="mono muted">localhost:3000</span>'
    }
    <div class="header-actions">
      <button type="button" class="control control--icon" id="theme-toggle" aria-label="Switch theme">${MOON_ICON}${SUN_ICON}</button>
      ${signedIn ? userMenu(user) : ''}
    </div>
  </header>`;
}

function footer({baseUrl, clientId}) {
  return `<footer class="footer">
    <span class="footer-tech">${expressLogo(18)}Express</span>
    <span>base URL <span class="footer-value">${esc(baseUrl)}</span></span>
    <span>client ID <span class="footer-value">${esc(clientId)}</span></span>
    <a href="${escAttr(SETUP_GUIDE_URL)}" target="_blank" rel="noopener noreferrer">Setup guide</a>
  </footer>`;
}

/** Wraps page content in the shared header and footer. Without a `config`, the footer is left out. */
export function layout({title, body, config = null, signedIn = false, currentPath = null, user = null}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ACME Quickstart</title>
<script>
  // Runs before the first paint, so the page never flashes the wrong theme.
  (function () {
    var theme;
    try { theme = localStorage.getItem('acme-theme'); } catch {}
    if (theme !== 'light' && theme !== 'dark') {
      theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/styles.css">
<script src="/app.js" defer></script>
</head>
<body>
<div class="app">
  ${header({signedIn, currentPath, user})}
  ${body}
  ${config ? footer(config) : ''}
</div>
</body>
</html>`;
}
