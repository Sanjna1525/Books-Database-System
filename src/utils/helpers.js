export const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const fmtN = (n) => Number(n || 0).toLocaleString('en-IN')

export const initials = (s = '') =>
  s.split(' ').map((w) => w[0] || '').join('').toUpperCase().slice(0, 2)

export const CHART_COLORS = ['#c8901a', '#3d6b4f', '#8b3a2a', '#1e4a7a', '#6b4d9a', '#2a6b5a']

export const AVATAR_COLORS = ['#c8901a', '#3d6b4f', '#8b3a2a', '#1e4a7a', '#6b4d9a', '#2a6b5a', '#7a4020', '#1a5a6a']

export const GENRES = [
  'Fiction', 'Non-Fiction', 'Self-Help', 'Finance', 'History',
  'Psychology', 'Productivity', 'Science', 'Biography', 'Other',
]

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered']

export const STATUS_BADGE = {
  delivered: 'badge-green',
  shipped: 'badge-sage',
  processing: 'badge-amber',
  pending: 'badge-sky',
}

export const getAvatarStyle = (name = '') => {
  const idx = (name.charCodeAt(0) || 0) % AVATAR_COLORS.length
  return { background: AVATAR_COLORS[idx] + '22', color: AVATAR_COLORS[idx] }
}

export const customerTier = (spend) => {
  if (spend >= 5000) return 'Platinum'
  if (spend >= 2000) return 'Gold'
  if (spend >= 500) return 'Silver'
  return 'Bronze'
}

export const tierBadgeClass = (tier) =>
  ({ Platinum: 'badge-sky', Gold: 'badge-gold', Silver: 'badge-sage', Bronze: 'badge-sky' }[tier] || 'badge-sky')
