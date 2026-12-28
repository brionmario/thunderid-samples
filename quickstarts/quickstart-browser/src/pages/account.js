import {
  CredentialConstants,
  evaluateChangePasswordForm,
  mapCredentialUpdateError,
  resolveChangeCredentialPolicy,
  supportsCredential,
  updateMeCredentials,
} from '@thunderid/browser'
import { createFetcher, fetchProfileFormContext, renderProfileFields, attachProfileFieldHandlers } from '../components/profileFields.js'
import { escapeHtml } from '../utils.js'

const ICON_EYE = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
const ICON_CHECK = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
const ICON_X = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`

const CREDENTIALS = [
  {
    attribute: CredentialConstants.PASSWORD,
    title: 'Password',
    cta: 'Change password',
    submitLabel: 'Update Password',
  },
]

function renderCredential(credential, { schema, openAttribute }) {
  const isOpen = openAttribute === credential.attribute

  return `
    <div>
      <button type="button" class="btn btn-secondary" aria-expanded="${isOpen}" data-cred-toggle="${credential.attribute}">
        ${escapeHtml(credential.cta)}
      </button>
      ${isOpen ? renderCredentialForm(credential, schema) : ''}
    </div>`
}

// The form fields are always rendered, so the "unavailable" state has something to sit behind
// (blurred, disabled), like `BaseChangeCredential` in the React and Vue SDKs.
function renderCredentialFields(credential) {
  const nameLower = credential.title.toLowerCase()
  const newFieldId = `cred-${credential.attribute}-new`
  const confirmFieldId = `cred-${credential.attribute}-confirm`

  return `
    <div class="cred-field">
      <label class="cred-label" for="${newFieldId}">New ${escapeHtml(credential.title)}</label>
      <div class="cred-input-wrap">
        <input id="${newFieldId}" type="password" class="input" data-cred-field="newValue" placeholder="Enter your new ${escapeHtml(nameLower)}" autocomplete="new-password" />
        <button type="button" class="control control--icon cred-eye-btn" data-cred-toggle-visibility aria-label="Show password">${ICON_EYE}</button>
      </div>
    </div>
    <div class="cred-requirements" data-cred-requirements hidden>
      <p class="label">Your ${escapeHtml(nameLower)} must have:</p>
      <ul class="cred-requirements-list" data-cred-requirements-list></ul>
    </div>
    <div class="cred-field">
      <label class="cred-label" for="${confirmFieldId}">Confirm New ${escapeHtml(credential.title)}</label>
      <div class="cred-input-wrap">
        <input id="${confirmFieldId}" type="password" class="input" data-cred-field="confirmValue" placeholder="Re-enter your new ${escapeHtml(nameLower)}" autocomplete="new-password" />
        <button type="button" class="control control--icon cred-eye-btn" data-cred-toggle-visibility aria-label="Show password">${ICON_EYE}</button>
      </div>
    </div>
    <div class="bad" role="alert" data-cred-error hidden></div>
    <div class="ok" role="status" data-cred-success hidden>Your ${escapeHtml(nameLower)} has been updated.</div>
    <div>
      <button type="button" class="btn btn-primary" data-cred-submit disabled>${escapeHtml(credential.submitLabel)}</button>
    </div>`
}

function renderCredentialForm(credential, schema) {
  const unavailable = !supportsCredential(schema, credential.attribute)
  const fields = renderCredentialFields(credential)

  const body = unavailable
    ? `
      <div class="cred-unavailable">
        <div class="cred-form cred-unavailable-content" inert>${fields}</div>
        <div class="cred-unavailable-overlay" role="status">
          <strong>${escapeHtml(credential.title)} changes unavailable</strong>
          <div>Please contact your administrator.</div>
        </div>
      </div>`
    : `<div class="cred-form" data-cred-form="${credential.attribute}">${fields}</div>`

  return `<div class="credential-form">${body}</div>`
}

function renderCredentials({ schema, openAttribute }) {
  return CREDENTIALS.map((credential) => renderCredential(credential, { schema, openAttribute })).join('')
}

function renderAccountPage({ user, schema, profile }) {
  return `
    <div class="page-heading">
      <h1 class="title">Account</h1>
      <p class="lead">Manage your info and security across ACME apps.</p>
      <nav class="section-nav" aria-label="Account sections">
        <button type="button" class="btn btn-secondary btn--small account-nav-item" data-tab="personal">Personal info</button>
        <button type="button" class="btn btn-secondary btn--small account-nav-item" data-tab="security">Security</button>
      </nav>
    </div>

    <div>
      <section class="account-section" data-section="personal">
        <div class="account-section-intro">
          <h2 class="section-title">Personal info</h2>
          <p class="muted">The basic profile info others may see.</p>
        </div>
        <div class="account-section-body">${renderProfileFields(user, { schema, profile })}</div>
      </section>

      <section class="account-section" data-section="security">
        <div class="account-section-intro">
          <h2 class="section-title">Security</h2>
          <p class="muted">Your password and other credentials.</p>
        </div>
        <div class="account-section-body account-security-list"></div>
      </section>
    </div>`
}

function attachCredentialForm(formEl, { attribute, schema, baseUrl, auth, onDone }) {
  const policy = resolveChangeCredentialPolicy(schema, attribute)
  const newInput = formEl.querySelector('[data-cred-field="newValue"]')
  const confirmInput = formEl.querySelector('[data-cred-field="confirmValue"]')
  const reqBox = formEl.querySelector('[data-cred-requirements]')
  const reqList = formEl.querySelector('[data-cred-requirements-list]')
  const submitBtn = formEl.querySelector('[data-cred-submit]')
  const errorBox = formEl.querySelector('[data-cred-error]')
  const successBox = formEl.querySelector('[data-cred-success]')

  const evaluate = () => {
    const { ruleResults, isValid } = evaluateChangePasswordForm(
      { newPassword: newInput.value, confirmPassword: confirmInput.value },
      policy,
    )

    if (ruleResults.length > 0) {
      reqBox.hidden = false
      reqList.innerHTML = ruleResults
        .map(
          (result) =>
            `<li class="${result.passed ? 'passed' : ''}">${result.passed ? ICON_CHECK : ICON_X} Matches the required format</li>`,
        )
        .join('')
    } else {
      reqBox.hidden = true
    }

    submitBtn.disabled = !isValid
  }

  newInput.addEventListener('input', evaluate)
  confirmInput.addEventListener('input', evaluate)

  formEl.querySelectorAll('[data-cred-toggle-visibility]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling
      input.type = input.type === 'password' ? 'text' : 'password'
    })
  })

  submitBtn.addEventListener('click', async () => {
    errorBox.hidden = true
    successBox.hidden = true
    submitBtn.disabled = true

    try {
      const fetcher = createFetcher(auth)
      await updateMeCredentials({ baseUrl, payload: { [attribute]: newInput.value }, fetcher })

      successBox.hidden = false
      newInput.value = ''
      confirmInput.value = ''
      evaluate()
      onDone?.()
    } catch (err) {
      const { message } = mapCredentialUpdateError(err)
      errorBox.hidden = false
      errorBox.textContent = message || 'An error occurred while updating your credential. Please try again.'
      submitBtn.disabled = false
    }
  })
}

// Fetches the schema and profile once, then owns the open or closed state of each credential.
export async function mountAccountPage(container, { user, auth, onUserUpdated }) {
  const baseUrl = import.meta.env.VITE_THUNDERID_BASE_URL

  container.innerHTML = '<p class="muted">Loading…</p>'
  const { schema, profile } = await fetchProfileFormContext({ baseUrl, auth })
  // The user moved to another page while the profile was loading.
  if (!container.isConnected) return

  container.innerHTML = renderAccountPage({ user, schema, profile })

  container.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelector(`[data-section="${btn.dataset.tab}"]`).scrollIntoView({ behavior: 'smooth' })
    })
  })

  attachProfileFieldHandlers({ user, auth, schema, profile, onSaved: onUserUpdated })

  const list = container.querySelector('.account-security-list')
  let openAttribute = null

  const renderSecurity = () => {
    list.innerHTML = renderCredentials({ schema, openAttribute })

    const formEl = list.querySelector('[data-cred-form]')
    if (formEl) {
      attachCredentialForm(formEl, {
        attribute: formEl.dataset.credForm,
        schema,
        baseUrl,
        auth,
        onDone: () => {
          openAttribute = null
          renderSecurity()
        },
      })
    }
  }

  // The same button opens and closes the form.
  list.addEventListener('click', (e) => {
    const attribute = e.target.closest('[data-cred-toggle]')?.dataset.credToggle
    if (!attribute) return
    openAttribute = openAttribute === attribute ? null : attribute
    renderSecurity()
    list.querySelector(`[data-cred-toggle="${attribute}"]`).focus()
  })

  renderSecurity()
}
