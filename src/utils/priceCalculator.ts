export interface PriceBreakdown {
  nights: number
  nightlyRate: number
  subtotal: number
  cleaningFee: number
  total: number
}

export function calculatePriceBreakdown(
  nightlyRate: number,
  cleaningFee: number,
  checkIn: string,
  checkOut: string,
): PriceBreakdown {
  const nights = Math.ceil(
    (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24),
  )
  const subtotal = nights * nightlyRate
  const total = subtotal + cleaningFee
  return { nights, nightlyRate, subtotal, cleaningFee, total }
}
