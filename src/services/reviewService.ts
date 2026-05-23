import { collection, addDoc, query, where, getDocs } from 'firebase/firestore'
import { db } from '../config/firebase'

export async function submitReview(
  bookingId: string, listingId: string, guestId: string,
  rating: number, comment: string,
) {
  await addDoc(collection(db, 'reviews'), {
    bookingId, listingId, guestId, rating, comment,
    createdAt: new Date().toISOString(),
  })
}

export async function fetchListingReviews(listingId: string) {
  const q = query(collection(db, 'reviews'), where('listingId', '==', listingId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}
