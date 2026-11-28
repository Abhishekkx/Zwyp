import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type DocumentSnapshot,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Listing, Message, Offer, OfferStatus, Person } from '@/types'

const offersCol = () => collection(db, 'offers')

function toOffer(snap: DocumentSnapshot<DocumentData>): Offer {
  return { id: snap.id, ...(snap.data() as Omit<Offer, 'id'>) }
}

export function offerIdFor(listingId: string, uid: string) {
  return `${listingId}_${uid}`
}

export async function getExistingOffer(listingId: string, uid: string): Promise<Offer | null> {
  const snap = await getDoc(doc(db, 'offers', offerIdFor(listingId, uid)))
  return snap.exists() ? toOffer(snap) : null
}

export interface NewOffer {
  listing: Listing
  fromId: string
  from: Person
  offeredListing: Listing | null
  offeredText: string
  note: string
}

export async function createOffer(input: NewOffer): Promise<string> {
  const { listing, fromId, from, offeredListing, offeredText, note } = input
  const id = offerIdFor(listing.id, fromId)
  await setDoc(doc(db, 'offers', id), {
    listingId: listing.id,
    ownerId: listing.ownerId,
    fromId,
    participants: [listing.ownerId, fromId],
    listing: { id: listing.id, title: listing.title, image: listing.images[0]?.thumbUrl ?? null },
    offered: offeredListing
      ? { id: offeredListing.id, title: offeredListing.title, image: offeredListing.images[0]?.thumbUrl ?? null }
      : { id: null, title: offeredText.trim(), image: null },
    note: note.trim(),
    owner: listing.owner,
    from,
    status: 'pending' satisfies OfferStatus,
    doneBy: {},
    readAt: { [fromId]: serverTimestamp() },
    lastMessage: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    updatedBy: fromId,
  })
  return id
}

export function watchMyOffers(uid: string, onChange: (offers: Offer[]) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    query(offersCol(), where('participants', 'array-contains', uid), orderBy('updatedAt', 'desc'), limit(100)),
    (snap) => onChange(snap.docs.map(toOffer)),
    onError,
  )
}

export function watchOffer(id: string, onChange: (offer: Offer | null) => void, onError?: (e: Error) => void) {
  return onSnapshot(doc(db, 'offers', id), (snap) => onChange(snap.exists() ? toOffer(snap) : null), onError)
}

export async function fetchOffersForListing(listingId: string, ownerId: string): Promise<Offer[]> {
  const snap = await getDocs(
    query(offersCol(), where('listingId', '==', listingId), where('ownerId', '==', ownerId), limit(50)),
  )
  return snap.docs
    .map(toOffer)
    .sort((a, b) => (b.updatedAt?.toMillis() ?? 0) - (a.updatedAt?.toMillis() ?? 0))
}

function touch(uid: string) {
  return { updatedAt: serverTimestamp(), updatedBy: uid, [`readAt.${uid}`]: serverTimestamp() }
}

async function setStatus(offer: Offer, uid: string, status: OfferStatus) {
  await updateDoc(doc(db, 'offers', offer.id), { status, ...touch(uid) })
}

export const respondToOffer = (offer: Offer, uid: string, accept: boolean) =>
  setStatus(offer, uid, accept ? 'accepted' : 'declined')

export const withdrawOffer = (offer: Offer, uid: string) => setStatus(offer, uid, 'withdrawn')

export const cancelTrade = (offer: Offer, uid: string) => setStatus(offer, uid, 'cancelled')

export async function confirmSwap(offer: Offer, uid: string) {
  const other = offer.participants.find((p) => p !== uid)
  const completes = Boolean(other && offer.doneBy[other])
  const isOwner = offer.ownerId === uid
  const myItemId = isOwner ? offer.listingId : offer.offered.id

  const batch = writeBatch(db)
  batch.update(doc(db, 'offers', offer.id), {
    [`doneBy.${uid}`]: true,
    status: completes ? 'completed' : 'accepted',
    ...touch(uid),
  })
  if (myItemId) {
    const mine = await getDoc(doc(db, 'listings', myItemId))
    if (mine.exists() && mine.data().ownerId === uid) {
      batch.update(mine.ref, { status: 'swapped', updatedAt: serverTimestamp() })
    }
  }
  batch.update(doc(db, 'users', uid), { swapCount: increment(1) })

  if (isOwner) {
    const pending = await getDocs(
      query(
        offersCol(),
        where('listingId', '==', offer.listingId),
        where('ownerId', '==', uid),
        where('status', '==', 'pending'),
      ),
    )
    pending.forEach((p) => {
      if (p.id !== offer.id) batch.update(p.ref, { status: 'declined', updatedAt: serverTimestamp(), updatedBy: uid })
    })
  }

  await batch.commit()
}

export function watchMessages(offerId: string, onChange: (messages: Message[]) => void, onError?: (e: Error) => void) {
  return onSnapshot(
    query(collection(db, 'offers', offerId, 'messages'), orderBy('createdAt', 'asc'), limit(500)),
    (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Message, 'id'>) }))),
    onError,
  )
}

export async function sendMessage(offerId: string, uid: string, text: string) {
  const body = text.trim()
  if (!body) return
  const batch = writeBatch(db)
  batch.set(doc(collection(db, 'offers', offerId, 'messages')), {
    senderId: uid,
    text: body,
    createdAt: serverTimestamp(),
  })
  batch.update(doc(db, 'offers', offerId), {
    lastMessage: { text: body.slice(0, 140), senderId: uid, at: serverTimestamp() },
    ...touch(uid),
  })
  await batch.commit()
}

export async function markRead(offerId: string, uid: string) {
  await updateDoc(doc(db, 'offers', offerId), { [`readAt.${uid}`]: serverTimestamp() })
}

export function isUnread(offer: Offer, uid: string): boolean {
  if (offer.updatedBy === uid) return false
  const seen = offer.readAt?.[uid]?.toMillis() ?? 0
  return seen < (offer.updatedAt?.toMillis() ?? Date.now())
}
