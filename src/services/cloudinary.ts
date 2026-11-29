import type { CompressedImage } from '@/lib/image'
import type { ListingImage } from '@/types'

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim()
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim()

interface CloudinaryUploadResult {
  public_id: string
  secure_url: string
  error?: { message?: string }
}

function thumbnailUrl(publicId: string): string {
  if (!cloudName) throw new Error('Cloudinary is not configured.')
  return `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_560,c_limit/${publicId}`
}

function upload(blob: Blob, folder: string, onProgress: (sent: number) => void): Promise<CloudinaryUploadResult> {
  if (!cloudName || !uploadPreset) {
    throw new Error('Add the Cloudinary cloud name and unsigned upload preset to your environment settings.')
  }

  return new Promise((resolve, reject) => {
    const body = new FormData()
    body.append('file', blob, 'image.webp')
    body.append('upload_preset', uploadPreset)
    body.append('folder', folder)

    const request = new XMLHttpRequest()
    request.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded)
    }
    request.onerror = () => reject(new Error('Could not reach Cloudinary. Check your connection and try again.'))
    request.onload = () => {
      let result: CloudinaryUploadResult
      try {
        result = JSON.parse(request.responseText) as CloudinaryUploadResult
      } catch {
        reject(new Error('Cloudinary returned an unreadable response.'))
        return
      }
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(result.error?.message || 'Cloudinary could not upload this image.'))
        return
      }
      resolve(result)
    }
    request.send(body)
  })
}

export async function uploadListingImages(
  uid: string,
  listingId: string,
  images: CompressedImage[],
  onProgress?: (fraction: number) => void,
): Promise<ListingImage[]> {
  const total = images.reduce((sum, image) => sum + image.full.size, 0) || 1
  const sent = new Map<number, number>()
  const report = (index: number, bytes: number) => {
    sent.set(index, bytes)
    let uploaded = 0
    sent.forEach((value) => (uploaded += value))
    onProgress?.(Math.min(1, uploaded / total))
  }

  return Promise.all(
    images.map(async (image, index) => {
      const result = await upload(image.full, `zwyp/listings/${uid}/${listingId}`, (bytes) => report(index, bytes))
      return {
        publicId: result.public_id,
        url: result.secure_url,
        thumbUrl: thumbnailUrl(result.public_id),
      }
    }),
  )
}

export async function uploadAvatar(uid: string, blob: Blob): Promise<{ url: string; path: string }> {
  const result = await upload(blob, `zwyp/avatars/${uid}`, () => {})
  return { url: result.secure_url, path: result.public_id }
}
