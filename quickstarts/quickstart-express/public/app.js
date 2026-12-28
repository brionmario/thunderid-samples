// ── Theme ───────────────────────────────────────────────────────────────
// The script in lib/layout.mjs sets the first theme before the page paints.

const themeToggle = document.getElementById('theme-toggle');

function labelThemeToggle() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  themeToggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
}

themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  labelThemeToggle();
  try {
    localStorage.setItem('acme-theme', theme);
  } catch {
    // Storage is blocked, so the choice lasts until the next page.
  }
});

labelThemeToggle();

// ── User menu ───────────────────────────────────────────────────────────

const userMenu = document.querySelector('.user-menu');

if (userMenu) {
  document.addEventListener('click', (event) => {
    if (!userMenu.contains(event.target)) userMenu.open = false;
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !userMenu.open) return;
    userMenu.open = false;
    userMenu.querySelector('summary').focus();
  });
}

// ── Copy buttons ────────────────────────────────────────────────────────

document.querySelectorAll('[data-copy]').forEach((button) => {
  const label = button.getAttribute('aria-label');

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
    } catch {
      // The Clipboard API is unavailable, for example in an insecure context.
      return;
    }
    button.textContent = 'Copied';
    button.setAttribute('aria-label', label.replace('Copy', 'Copied'));
    setTimeout(() => {
      button.textContent = 'Copy';
      button.setAttribute('aria-label', label);
    }, 1500);
  });
});

// ── Times ───────────────────────────────────────────────────────────────
// Filled in here so they use the visitor's time zone and keep counting.

function secondsUntil(element) {
  return Number(element.dataset.exp) - Math.floor(Date.now() / 1000);
}

function formatCountdown(secsLeft) {
  if (secsLeft <= 0) return 'Expired';
  if (secsLeft < 3600) return `${Math.floor(secsLeft / 60)}m ${secsLeft % 60}s`;
  return `${Math.floor(secsLeft / 3600)}h ${Math.floor((secsLeft % 3600) / 60)}m`;
}

const signedInAt = document.querySelector('#signed-in-at[data-time]');
const countdown = document.querySelector('#countdown[data-exp]');
const tokenStatus = document.querySelector('#token-status[data-exp]');

if (signedInAt) {
  signedInAt.textContent = new Date(Number(signedInAt.dataset.time) * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function tick() {
  if (countdown) {
    const secsLeft = secondsUntil(countdown);
    countdown.textContent = formatCountdown(secsLeft);
    countdown.classList.toggle('bad', secsLeft < 300);
  }
  if (tokenStatus) {
    const secsLeft = secondsUntil(tokenStatus);
    tokenStatus.className = secsLeft > 0 ? 'ok' : 'bad';
    tokenStatus.textContent = secsLeft > 0 ? `Valid, expires in ${Math.floor(secsLeft / 60)} min` : 'Expired';
  }
}

if (countdown || tokenStatus) {
  tick();
  setInterval(tick, 1000);
}
