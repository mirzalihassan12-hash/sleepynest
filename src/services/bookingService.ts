import { collection, addDoc, updateDoc, doc, query, where, getDocs, arrayUnion } from 'firebase/firestore'
import { db } from '../config/firebase'

export type BookingStatus =
  | 'Requested' | 'Approved' | 'Declined' | 'Confirmed'
  | 'Checked-In' | 'Checked-Out' | 'Completed' | 'Disputed' | 'Escalated'

export interface BookingRequest {
  listingId: string
  hostId: string
  guestId: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
  notes?: string
}

async function checkDoubleBooking(listingId: string, checkIn: string, checkOut: string): Promise<boolean> {
  const q = query(
    collection(db, 'bookings'),
    where('listingId', '==', listingId),
    where('status', 'in', ['Approved', 'Confirmed', 'Checked-In']),
  )
  const snapshot = await getDocs(q)
  const newStart = new Date(checkIn)
  const newEnd = new Date(checkOut)
  return snapshot.docs.some((d) => {
    const { checkIn: s, checkOut: e } = d.data()
    return newStart < new Date(e) && newEnd > new Date(s)
  })
}

export async function submitBookingRequest(data: BookingRequest): Promise<string> {
  const hasConflict = await checkDoubleBooking(data.listingId, data.checkIn, data.checkOut)
  if (hasConflict) throw new Error('These dates are already booked.')

  const booking = {
    ...data,
    status: 'Requested',
    notes: data.notes || '',
    createdAt: new Date().toISOString(),
    auditLog: [{ action: 'Booking Requested', by: data.guestId, timestamp: new Date().toISOString() }],
  }
  const ref = await addDoc(collection(db, 'bookings'), booking)
  return ref.id
}

export async function updateBookingStatus(
  bookingId: string, newStatus: BookingStatus, byUid: string, reason = '',
) {
  const auditEntry = {
    action: `Status changed to ${newStatus}`,
    by: byUid,
    reason,
    timestamp: new Date().toISOString(),
  }
  await updateDoc(doc(db, 'bookings', bookingId), {
    status: newStatus,
    auditLog: arrayUnion(auditEntry),
  })
}

export async function fetchGuestBookings(guestId: string) {
  const q = query(collection(db, 'bookings'), where('guestId', '==', guestId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function fetchHostBookings(hostId: string, status?: BookingStatus) {
  const constraints: any[] = [where('hostId', '==', hostId)]
  if (status) constraints.push(where('status', '==', status))
  const q = query(collection(db, 'bookings'), ...constraints)
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function fetchDisputedBookings() {
  const q = query(collection(db, 'bookings'), where('status', '==', 'Disputed'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}
