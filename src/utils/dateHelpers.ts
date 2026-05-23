export function getCheckInIndicator(checkInDate: string): string {
  const today = new Date()
  const checkIn = new Date(checkInDate)
  const diff = Math.ceil((checkIn.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

  if (diff < 0) return 'Already Checked In'
  if (diff === 0) return 'Check-in TODAY'
  if (diff === 1) return 'Check-in TOMORROW'
  return `Check-in in ${diff} days`
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function datesOverlap(
  startA: string, endA: string,
  startB: string, endB: string,
): boolean {
  const sA = new Date(startA), eA = new Date(endA)
  const sB = new Date(startB), eB = new Date(endB)
  return sA < eB && eA > sB
}
