import type { Timestamp } from 'firebase/firestore'

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' })

export function toDate(ts: Timestamp | null | undefined): Date | null {
  return ts ? ts.toDate() : null
}

export function timeAgo(ts: Timestamp | null | undefined): string {
  const date = toDate(ts)
  if (!date) return 'just now'
  const seconds = Math.round((date.getTime() - Date.now()) / 1000)
  const abs = Math.abs(seconds)
  if (abs < 45) return 'just now'
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour')
  if (abs < 86400 * 7) return rtf.format(Math.round(seconds / 86400), 'day')
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function clockTime(ts: Timestamp | null | undefined): string {
  const date = toDate(ts)
  if (!date) return ''
  return date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

export function memberSince(ts: Timestamp | null | undefined): string {
  const date = toDate(ts)
  if (!date) return 'New member'
  return `Member since ${date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name
}

export function authErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code: string }).code) : ''
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'That email and password do not match.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in.'
    case 'auth/weak-password':
      return 'Use at least 6 characters for your password.'
    case 'auth/invalid-email':
      return 'That email address does not look right.'
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a minute and try again.'
    case 'auth/network-request-failed':
      return 'You seem to be offline. Check your connection.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return ''
    default:
      return 'Something went wrong. Please try again.'
  }
}

export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (typeof error === 'object' && error && 'code' in error) return fallback
  if (error instanceof Error && error.message) return error.message
  return fallback
}
