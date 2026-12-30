import { saidError } from './said-error.js'

// Profile photos. The real limits live in Supabase: the `avatars` bucket has a
// 2 MB cap, an allow-list of the three image types below, and storage policies
// that only let a signed-in user write inside the folder named after their user
// id. The checks here exist so a wrong file gets a readable message before the
// upload starts, and the byte sniff stops a file that merely claims to be an
// image (an SVG or HTML renamed to .jpg) from being accepted.
export const AVATAR_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_ACCEPT = Object.keys(AVATAR_TYPES).join(',')

const ascii = (bytes, from, to) => String.fromCharCode(...bytes.slice(from, to))

export function sniffImageType(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg'
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP') return 'image/webp'
  return null
}

// Resolves to the file extension to save under. Throws with a sentence the
// account page can show as-is.
export async function checkAvatarFile(file) {
  if (!file || !file.size) throw saidError('Choose a photo first.', 'err_photoNone')
  const extension = AVATAR_TYPES[file.type]
  if (!extension) throw saidError('A profile photo must be a JPG, PNG or WebP image.', 'err_photoType')
  if (file.size > AVATAR_MAX_BYTES) throw saidError('That photo is over 2 MB. Pick a smaller one.', 'err_photoBig')

  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (sniffImageType(head) !== file.type) {
    throw saidError('That file is not really a JPG, PNG or WebP image.', 'err_photoFake')
  }
  return extension
}

const PHOTO_SIZE = 512

// A phone writes where and when a picture was taken into the file, and profile
// photos are public. Drawing it again keeps only the picture, and makes it small.
export async function cleanPhoto(file) {
  let picture
  try {
    picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw saidError('That file is not really a JPG, PNG or WebP image.', 'err_photoFake')
  }
  const scale = Math.min(1, PHOTO_SIZE / Math.min(picture.width, picture.height), 2048 / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(picture.width * scale))
  canvas.height = Math.max(1, Math.round(picture.height * scale))
  const brush = canvas.getContext('2d')
  brush.fillStyle = '#fff'
  brush.fillRect(0, 0, canvas.width, canvas.height)
  brush.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86))
  if (!blob) throw saidError('That file is not really a JPG, PNG or WebP image.', 'err_photoFake')
  return blob
}
