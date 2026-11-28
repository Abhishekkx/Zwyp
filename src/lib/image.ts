export interface CompressedImage {
  full: Blob
  thumb: Blob
  previewUrl: string
}

async function decode(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
    if (bitmap) return bitmap
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

function render(source: ImageBitmap | HTMLImageElement, maxSide: number, quality: number): Promise<Blob> {
  const width = 'naturalWidth' in source ? source.naturalWidth : source.width
  const height = 'naturalHeight' in source ? source.naturalHeight : source.height
  const scale = Math.min(1, maxSide / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available in this browser.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Could not process this image.'))
      },
      'image/webp',
      quality,
    )
  })
}

export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image.')
  const source = await decode(file)
  const [full, thumb] = await Promise.all([render(source, 1600, 0.82), render(source, 560, 0.78)])
  if ('close' in source) source.close()
  return { full, thumb, previewUrl: URL.createObjectURL(thumb) }
}

export async function compressAvatar(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not an image.')
  const source = await decode(file)
  const blob = await render(source, 400, 0.85)
  if ('close' in source) source.close()
  return blob
}
