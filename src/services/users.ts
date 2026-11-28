import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '@/lib/firebase'
import { deleteFiles } from '@/services/storage'
import type { UserProfile } from '@/types'

export function watchProfile(uid: string, onChange: (profile: UserProfile | null) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => onChange(snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null),
    onError,
  )
}

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null
}

export async function ensureProfile(user: User, name?: string) {
  const ref = doc(db, 'users', user.uid)
  const snap = await getDoc(ref)
  if (snap.exists()) return
  const fallback = user.email ? user.email.split('@')[0] : 'Zwyp member'
  await setDoc(ref, {
    name: (name || user.displayName || fallback).slice(0, 40),
    photoURL: user.photoURL ?? null,
    photoPath: null,
    city: '',
    bio: '',
    swapCount: 0,
    onboarded: false,
    createdAt: serverTimestamp(),
  })
}

export interface ProfilePatch {
  name: string
  city: string
  bio: string
  photoURL: string | null
  photoPath: string | null
}

export async function saveProfile(current: UserProfile, patch: ProfilePatch) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'users', current.uid), {
    name: patch.name.trim(),
    city: patch.city,
    bio: patch.bio.trim(),
    photoURL: patch.photoURL,
    photoPath: patch.photoPath,
    onboarded: true,
  })

  const identityChanged = patch.name.trim() !== current.name || patch.photoURL !== current.photoURL
  if (identityChanged) {
    const mine = await getDocs(query(collection(db, 'listings'), where('ownerId', '==', current.uid), limit(400)))
    mine.forEach((listing) =>
      batch.update(listing.ref, {
        owner: { name: patch.name.trim(), photoURL: patch.photoURL },
        updatedAt: serverTimestamp(),
      }),
    )
  }
  await batch.commit()

  if (current.photoPath && current.photoPath !== patch.photoPath) await deleteFiles([current.photoPath])
}

export function watchSavedIds(uid: string, onChange: (ids: string[]) => void) {
  return onSnapshot(query(collection(db, 'users', uid, 'saved'), orderBy('createdAt', 'desc'), limit(200)), (snap) =>
    onChange(snap.docs.map((d) => d.id)),
  )
}

export async function setSaved(uid: string, listingId: string, saved: boolean) {
  const ref = doc(db, 'users', uid, 'saved', listingId)
  if (saved) await setDoc(ref, { createdAt: serverTimestamp() })
  else await deleteDoc(ref)
}
