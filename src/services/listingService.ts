import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, query, where, getDoc,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from '../config/firebase'

export interface ListingData {
  title: string
  description: string
  nightlyPrice: number
  cleaningFee: number
  maxGuests: number
  amenities: string[]
  availableDates: { from: string; to: string }
  cancellationPolicy: string
  houseRules: string
}

async function uploadImages(uris: string[], hostId: string): Promise<string[]> {
  const urls: string[] = []
  for (let i = 0; i < uris.length; i++) {
    const response = await fetch(uris[i])
    const blob = await response.blob()
    const storageRef = ref(storage, `listings/${hostId}/${Date.now()}_${i}`)
    await uploadBytes(storageRef, blob)
    const url = await getDownloadURL(storageRef)
    urls.push(url)
  }
  return urls
}

export async function createListing(hostId: string, listingData: ListingData, imageUris: string[]) {
  const imageUrls = await uploadImages(imageUris, hostId)
  const listing = {
    ...listingData,
    hostId,
    images: imageUrls,
    isActive: true,
    createdAt: new Date().toISOString(),
    auditLog: [{ action: 'Listing Created', by: hostId, timestamp: new Date().toISOString() }],
  }
  const ref2 = await addDoc(collection(db, 'listings'), listing)
  return ref2.id
}

export async function updateListing(listingId: string, data: Partial<ListingData>) {
  await updateDoc(doc(db, 'listings', listingId), data)
}

export async function deleteListing(listingId: string) {
  await deleteDoc(doc(db, 'listings', listingId))
}

export async function fetchActiveListings() {
  const q = query(collection(db, 'listings'), where('isActive', '==', true))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function fetchHostListings(hostId: string) {
  const q = query(collection(db, 'listings'), where('hostId', '==', hostId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function fetchListingById(listingId: string) {
  const snap = await getDoc(doc(db, 'listings', listingId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}
