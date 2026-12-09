export const getJobTypeBadgeClass = (type) => {
  if (type === 'Internship') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (type === 'Part Time') {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }
  return 'border-indigo-200 bg-indigo-50 text-indigo-700'
}

export const getStatusBadgeClass = (status) => {
  if (status === 'Shortlisted') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (status === 'Under Review') {
    return 'border-amber-200 bg-amber-50 text-amber-700'
  }
  if (status === 'Rejected') {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }
  return 'border-blue-200 bg-blue-50 text-blue-700'
}

const AVATAR_COLORS = [
  'from-blue-600 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-violet-600 to-purple-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-cyan-600 to-sky-600'
]

export const getCompanyAvatarStyle = (company = '') => {
  const code = company
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  return AVATAR_COLORS[code % AVATAR_COLORS.length]
}

export const getCompanyInitials = (company = '') => {
  const parts = company.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'JP'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}
