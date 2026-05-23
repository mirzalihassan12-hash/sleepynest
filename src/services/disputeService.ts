import { collection, addDoc, updateDoc, doc, arrayUnion } from 'firebase/firestore'
import { db } from '../config/firebase'
import { updateBookingStatus } from './bookingService'

export async function raiseDispute(bookingId: string, guestId: string, reason: string) {
  await addDoc(collection(db, 'disputes'), {
    bookingId, raisedBy: guestId, reason,
    status: 'Pending', decision: null, decisionReason: null, resolvedBy: null,
    createdAt: new Date().toISOString(),
  })
  await updateBookingStatus(bookingId, 'Disputed', guestId, reason)
}

export async function resolveDispute(
  bookingId: string, moderatorId: string, decision: string, reason: string,
) {
  const auditEntry = {
    action: `Dispute Resolved: ${decision}`,
    by: moderatorId, reason,
    timestamp: new Date().toISOString(),
  }
  await updateDoc(doc(db, 'bookings', bookingId), {
    status: decision === 'closed' ? 'Completed' : 'Escalated',
    disputeDecision: decision,
    disputeReason: reason,
    auditLog: arrayUnion(auditEntry),
  })
}
