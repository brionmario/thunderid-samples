export function escapeHtml(str) {
  if (str == null) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getInitials(user) {
  const given = user?.given_name || ''
  const family = user?.family_name || ''
  if (given && family) return (given[0] + family[0]).toUpperCase()
  const name = user?.name || user?.username || user?.email || '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function getFullName(user) {
  const given = user?.given_name || ''
  const family = user?.family_name || ''
  if (given && family) return `${given} ${family}`
  return user?.name || user?.username || user?.email || 'User'
}

export function renderAvatar(user, className = '') {
  const avatarUrl = user?.profile || user?.profileUrl || user?.picture || user?.URL
  const content = avatarUrl ? `<img src="${escapeHtml(avatarUrl)}" alt="" />` : escapeHtml(getInitials(user))
  return `<span class="avatar ${className}" aria-hidden="true">${content}</span>`
}
