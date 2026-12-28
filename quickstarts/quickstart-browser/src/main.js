import auth, { missingEnvVars } from './auth.js'
import { renderFooter } from './components/footer.js'
import { renderSignedOutNav, renderSignedInNav, attachNavHandlers, attachThemeToggle } from './components/nav.js'
import { mountAccountPage } from './pages/account.js'
import { renderConfigNeeded } from './pages/config.js'
import { renderSignedOut, renderHome, startCountdown, attachSignedOutHandlers } from './pages/home.js'
import { renderTokenDebug, startTokenStatus } from './pages/token.js'

const app = document.getElementById('app')

let user = null
let idToken = null
let rawToken = null
let timer = null

function navigateTo(page) {
  clearInterval(timer)
  timer = null
  renderSignedInPage(page)
  window.scrollTo(0, 0)
}

function renderSignedInPage(currentPage) {
  let content
  if (currentPage === 'account') {
    content = '<main class="page" id="account-root"></main>'
  } else if (currentPage === 'token') {
    content = renderTokenDebug({ rawToken })
  } else {
    content = renderHome({ user, idToken, rawToken })
  }

  app.innerHTML = renderSignedInNav({ user, currentPage }) + content + renderFooter()
  attachNavHandlers({ navigateTo, auth })

  if (currentPage === 'account') {
    mountAccountPage(document.getElementById('account-root'), {
      user,
      auth,
      onUserUpdated: (updatedUser) => {
        user = updatedUser
      },
    })
  } else if (currentPage === 'token') {
    timer = startTokenStatus({ rawToken })
  } else {
    timer = startCountdown({ idToken })
  }
}

async function renderApp() {
  if (missingEnvVars.length > 0) {
    app.innerHTML = renderSignedOutNav() + renderConfigNeeded(missingEnvVars)
    attachThemeToggle()
    return
  }

  await auth.signIn({ callOnlyOnRedirect: true })

  if (await auth.isSignedIn()) {
    user = await auth.getUser()
    try { idToken = await auth.getDecodedIdToken() } catch { idToken = null }
    try { rawToken = await auth.getAccessToken() } catch { rawToken = null }
    renderSignedInPage('home')
    return
  }

  app.innerHTML = renderSignedOutNav() + renderSignedOut() + renderFooter()
  attachThemeToggle()
  attachSignedOutHandlers({ auth })
}

renderApp()
