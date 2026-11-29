import type { Timestamp } from 'firebase/firestore'

export type CategoryId =
  | 'home'
  | 'tech'
  | 'fashion'
  | 'books'
  | 'sports'
  | 'kids'
  | 'tools'
  | 'hobbies'
  | 'vehicles'
  | 'other'

export type Condition = 'new' | 'like_new' | 'good' | 'fair'

export type ListingStatus = 'active' | 'swapped'

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'withdrawn' | 'cancelled' | 'completed'

export interface Person {
  name: string
  photoURL: string | null
}

export interface ListingImage {
  url: string
  thumbUrl: string
  /** Cloudinary public ID for newly uploaded images. */
  publicId?: string
  /** Legacy Firebase Storage fields retained while older listings are migrated. */
  path?: string
  thumbPath?: string
}

export interface Listing {
  id: string
  ownerId: string
  owner: Person
  title: string
  description: string
  category: CategoryId
  condition: Condition
  city: string
  wants: string
  wantCategories: CategoryId[]
  openToAnything: boolean
  images: ListingImage[]
  keywords: string[]
  wantKeywords: string[]
  status: ListingStatus
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
}

export interface ListingDraft {
  title: string
  description: string
  category: CategoryId
  condition: Condition
  city: string
  wants: string
  wantCategories: CategoryId[]
  openToAnything: boolean
}

export interface UserProfile {
  uid: string
  name: string
  photoURL: string | null
  photoPath: string | null
  city: string
  bio: string
  swapCount: number
  onboarded: boolean
  createdAt: Timestamp | null
}

export interface ItemSnapshot {
  id: string | null
  title: string
  image: string | null
}

export interface LastMessage {
  text: string
  senderId: string
  at: Timestamp | null
}

export interface Offer {
  id: string
  listingId: string
  ownerId: string
  fromId: string
  participants: [string, string]
  listing: ItemSnapshot
  offered: ItemSnapshot
  note: string
  owner: Person
  from: Person
  status: OfferStatus
  doneBy: Record<string, boolean>
  readAt: Record<string, Timestamp | null>
  lastMessage: LastMessage | null
  createdAt: Timestamp | null
  updatedAt: Timestamp | null
  updatedBy: string
}

export interface Message {
  id: string
  senderId: string
  text: string
  createdAt: Timestamp | null
}
