import { doc, updateDoc, arrayUnion } from 'firebase/firestore'
import { db } from '../config/firebase'

export async function appendAuditLog(
  collection: string, docId: string, action: string, byUid: string, reason = '',
) {
  await updateDoc(doc(db, collection, docId), {
    auditLog: arrayUnion({
      action, by: byUid, reason,
      timestamp: new Date().toISOString(),
    }),
  })
}
