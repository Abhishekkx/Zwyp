import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import type { CompressedImage } from '@/lib/image'
import type { ListingImage } from '@/types'

const METADATA = { contentType: 'image/webp', cacheControl: 'public,max-age=31536000,immutable' }

function shortId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12)
}

function upload(path: string, blob: Blob, onBytes: (sent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(ref(storage, path), blob, METADATA)
    task.on(
      'state_changed',
      (snap) => onBytes(snap.bytesTransferred),
      reject,
      () => getDownloadURL(task.snapshot.ref).then(resolve, reject),
    )
  })
}

export async function uploadListingImages(
  uid: string,
  listingId: string,
  images: CompressedImage[],
  onProgress?: (fraction: number) => void,
): Promise<ListingImage[]> {
  const total = images.reduce((sum, img) => sum + img.full.size + img.thumb.size, 0) || 1
  const sent = new Map<string, number>()
  const report = (key: string, bytes: number) => {
    sent.set(key, bytes)
    let sum = 0
    sent.forEach((value) => (sum += value))
    onProgress?.(Math.min(1, sum / total))
  }

  return Promise.all(
    images.map(async (img) => {
      const id = shortId()
      const base = `listings/${uid}/${listingId}`
      const path = `${base}/${id}.webp`
      const thumbPath = `${base}/${id}_thumb.webp`
      const [url, thumbUrl] = await Promise.all([
        upload(path, img.full, (b) => report(path, b)),
        upload(thumbPath, img.thumb, (b) => report(thumbPath, b)),
      ])
      return { url, thumbUrl, path, thumbPath }
    }),
  )
}

export async function uploadAvatar(uid: string, blob: Blob): Promise<{ url: string; path: string }> {
  const path = `avatars/${uid}/${shortId()}.webp`
  const url = await upload(path, blob, () => {})
  return { url, path }
}

export async function deleteFiles(paths: (string | null | undefined)[]): Promise<void> {
  await Promise.allSettled(paths.filter(Boolean).map((path) => deleteObject(ref(storage, path as string))))
}
