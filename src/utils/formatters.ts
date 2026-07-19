/**
 * MELLAH POS — Utility Formatters
 * Currency, date, and number formatting for DZD (Algerian Dinar).
 */

/** Format amount as DZD currency: "DA 12,500" */
export function formatCurrency(amount: number): string {
  return `DA ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

/** Short currency: "DA 12.5K" */
export function formatCurrencyShort(amount: number): string {
  if (amount >= 1000000) return `DA ${(amount / 1000000).toFixed(1)}M`
  if (amount >= 1000) return `DA ${(amount / 1000).toFixed(1)}K`
  return `DA ${amount}`
}

/** Format date: "29 Jun 2026" */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Format time: "14:30" */
export function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

/** Format datetime: "29 Jun 2026, 14:30" */
export function formatDateTime(dateStr: string): string {
  return `${formatDate(dateStr)}, ${formatTime(dateStr)}`
}

/** Relative time: "2 hours ago", "Just now" */
export function formatRelativeTime(dateStr: string): string {
  const now = new Date().getTime()
  const then = new Date(dateStr).getTime()
  const diff = now - then
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`
  return formatDate(dateStr)
}

/** Generate UUID v4 */
export function generateId(): string {
  return crypto.randomUUID()
}

/** Truncate text with ellipsis */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

/** Get initials from name: "Ahmed Benali" → "AB" */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

/** Determine text color for contrast against background */
export function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
}
