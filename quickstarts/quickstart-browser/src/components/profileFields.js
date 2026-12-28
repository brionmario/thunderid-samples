import { deepMerge, getUsersMe, getUsersMeMeta, updateMeProfile } from '@thunderid/browser'
import { escapeHtml, renderAvatar } from '../utils.js'

const ICON_PENCIL = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>`

// Attributes that are always read-only regardless of schema mutability
const ALWAYS_READONLY_KEYS = [
  'attributes',
  'id',
  'isReadOnly',
  'isReadonly',
  'ouId',
  'sub',
  'username',
  'userName',
  'user_name',
]

function formatLabel(key) {
  return key
    .split(/(?=[A-Z])|[_.]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function fieldLabel(key, schemaEntry) {
  return schemaEntry?.displayName || formatLabel(key)
}

function isFieldEditable(key, schemaEntry) {
  if (ALWAYS_READONLY_KEYS.includes(key)) return false
  if (!schemaEntry) return false
  if (schemaEntry.credential) return false
  if (schemaEntry.readOnly || schemaEntry.mutability === 'READ_ONLY') return false
  return true
}

// `getDisplayName`: first + last name, falling back to
// username, email, then the `name` attribute.
function getDisplayName(user, attributes) {
  const given = attributes?.given_name || user?.given_name
  const family = attributes?.family_name || user?.family_name
  if (given && family) return `${given} ${family}`
  return user?.username || user?.email || attributes?.name || 'User'
}

export function createFetcher(auth) {
  return async (url, config) => {
    const token = await auth.getAccessToken()
    return fetch(url, {
      ...config,
      headers: { ...config.headers, Authorization: `Bearer ${token}` },
    })
  }
}

// Fetches the schema and the current attribute values needed to render and validate the profile view.
export async function fetchProfileFormContext({ baseUrl, auth }) {
  const fetcher = createFetcher(auth)

  // A failed fetch stays `null`, not `{}` — `supportsCredential` treats those differently: an
  // unresolved schema is "not known yet" (every credential stays available), while `{}` is a
  // known schema declaring nothing (every credential becomes unavailable). Collapsing a fetch
  // failure into `{}` would make a transient network error look identical to "no credentials
  // configured".
  const [metaRes, profile] = await Promise.all([
    getUsersMeMeta({ baseUrl, fetcher }).catch(() => null),
    getUsersMe({ baseUrl, fetcher }).catch(() => null),
  ])

  return { schema: metaRes?.schema ?? null, profile }
}

function renderFieldRow(key, schemaEntry, value) {
  if (schemaEntry?.credential) return ''

  const label = fieldLabel(key, schemaEntry)
  const editable = isFieldEditable(key, schemaEntry)
  const hasValue = value !== undefined && value !== null && value !== ''

  // BaseUserProfile `shouldShow`: an empty read-only field is hidden entirely rather than rendered as a dash.
  if (!hasValue && !editable) return ''

  const displayValue = hasValue ? escapeHtml(String(value)) : `Enter your ${label.toLowerCase()}`

  return `
    <div class="profile-field-row" data-field="${escapeHtml(key)}">
      <div class="profile-field-row-label label">${escapeHtml(label)}</div>
      <div class="profile-field-row-display">
        <span class="profile-field-row-value${!hasValue ? ' muted' : ''}">${displayValue}</span>
        ${editable ? `<button type="button" class="control control--icon profile-field-edit-btn" data-action="edit" aria-label="Edit ${escapeHtml(label)}">${ICON_PENCIL}</button>` : ''}
      </div>
    </div>`
}

// Renders the account page's "Personal info" section: the avatar and name, then one editable row
// per attribute in the schema.
export function renderProfileFields(user, { schema = {}, profile } = {}) {
  const attributes = profile?.attributes || {}
  const displayName = getDisplayName(user, attributes)
  const email = escapeHtml(user?.email || user?.username || '')

  // `schema` may be `null` (the meta fetch failed) — a default parameter only covers
  // `undefined`, not an explicit `null`, so this still needs its own fallback.
  const rows = Object.entries(schema || {})
    .map(([key, schemaEntry]) => renderFieldRow(key, schemaEntry, attributes[key]))
    .join('')

  return `
    <div class="profile-summary">
      ${renderAvatar(user, 'avatar--large')}
      <div class="profile-summary-name">${escapeHtml(displayName)}</div>
      ${email ? `<div class="muted">${email}</div>` : ''}
    </div>
    <div class="profile-error bad" id="profile-error" role="alert" hidden></div>
    <div class="profile-field-list" id="profile-field-list">${rows}</div>`
}

// Validates a field value against its schema entry (required + regex), matching
// BaseUserProfile `handleFieldSave`. Returns an error message, or
// `null` when valid.
function validateField(schemaEntry, label, value) {
  if (!schemaEntry) return null

  if (schemaEntry.required && !value) {
    return `${label} is required.`
  }

  if (schemaEntry.regex && value) {
    try {
      if (!new RegExp(schemaEntry.regex).test(value)) {
        return `${label} is not in a valid format.`
      }
    } catch {
      // Invalid regex on the schema itself — nothing to enforce client-side.
    }
  }

  return null
}

// Wires up inline per-field editing for the rows rendered by `renderProfileFields`. Safe to
// call once after that markup is in the DOM.
export function attachProfileFieldHandlers({ user, auth, schema, profile, onSaved }) {
  // `schema` may be `null` (the meta fetch failed) — a default parameter only covers
  // `undefined`, not an explicit `null`, so this still needs its own fallback.
  const resolvedSchema = schema || {}
  const errorEl = document.getElementById('profile-error')
  const fieldList = document.getElementById('profile-field-list')
  const baseUrl = import.meta.env.VITE_THUNDERID_BASE_URL
  const fetcher = createFetcher(auth)

  // Tracks the latest known attributes so successive per-field edits merge against
  // up-to-date values without refetching the whole profile on every save.
  let currentAttributes = { ...(profile?.attributes || {}) }

  const refreshHeader = () => {
    const mergedUser = { ...user, ...currentAttributes }
    const displayName = getDisplayName(mergedUser, currentAttributes)

    const avatarEl = document.querySelector('.profile-summary .avatar')
    if (avatarEl) avatarEl.outerHTML = renderAvatar(mergedUser, 'avatar--large')

    const nameEl = document.querySelector('.profile-summary-name')
    if (nameEl) nameEl.textContent = displayName
  }

  const showError = (message) => {
    if (!errorEl) return
    errorEl.hidden = false
    errorEl.textContent = message
  }
  const clearError = () => {
    if (!errorEl) return
    errorEl.hidden = true
    errorEl.textContent = ''
  }

  const startEdit = (row, key, schemaEntry) => {
    const display = row.querySelector('.profile-field-row-display')
    if (!display) return
    const currentValue = currentAttributes[key] ?? ''

    display.innerHTML = `
      <input type="text" class="input profile-field-row-input" aria-label="${escapeHtml(fieldLabel(key, schemaEntry))}" value="${escapeHtml(currentValue)}" />
      <div class="profile-field-row-actions">
        <button type="button" class="btn btn-primary btn--small" data-action="save">Save</button>
        <button type="button" class="btn btn-secondary btn--small" data-action="cancel">Cancel</button>
      </div>`

    const input = display.querySelector('input')
    input?.focus()

    const cancel = () => {
      row.outerHTML = renderFieldRow(key, schemaEntry, currentAttributes[key])
    }

    const save = async () => {
      const value = input?.value.trim() || ''
      const label = fieldLabel(key, schemaEntry)
      const fieldError = validateField(schemaEntry, label, value)
      if (fieldError) {
        showError(fieldError)
        return
      }
      clearError()

      const saveBtn = display.querySelector('[data-action="save"]')
      if (saveBtn) saveBtn.disabled = true

      try {
        const mergedAttributes = deepMerge(currentAttributes, { [key]: value })
        const updatedUser = await updateMeProfile({ baseUrl, payload: mergedAttributes, fetcher })

        currentAttributes = { ...currentAttributes, [key]: updatedUser?.[key] ?? value }
        row.outerHTML = renderFieldRow(key, schemaEntry, currentAttributes[key])
        refreshHeader()

        onSaved?.({ ...user, ...currentAttributes })
      } catch (err) {
        showError(err?.message || 'Failed to update profile. Please try again.')
        if (saveBtn) saveBtn.disabled = false
      }
    }

    display.addEventListener('click', (e) => {
      const action = e.target.closest('[data-action]')?.dataset.action
      if (action === 'save') save()
      if (action === 'cancel') cancel()
    })

    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') save()
      if (e.key === 'Escape') cancel()
    })
  }

  fieldList?.addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-action="edit"]')
    if (!editBtn) return
    const row = editBtn.closest('.profile-field-row')
    const key = row?.dataset.field
    if (!row || !key) return
    startEdit(row, key, resolvedSchema[key])
  })
}
