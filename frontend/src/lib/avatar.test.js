import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AVATAR_MAX_BYTES, checkAvatarFile, sniffImageType } from './avatar.js'

const HEAD = {
  'image/jpeg': [0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d],
  'image/webp': [0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50],
}

const photo = (type, head = HEAD[type]) => new Blob([new Uint8Array(head)], { type })

test('a real image of each allowed type is accepted', async () => {
  assert.equal(await checkAvatarFile(photo('image/jpeg')), 'jpg')
  assert.equal(await checkAvatarFile(photo('image/png')), 'png')
  assert.equal(await checkAvatarFile(photo('image/webp')), 'webp')
})

test('a file with no bytes is rejected', async () => {
  await assert.rejects(() => checkAvatarFile(null), /Choose a photo/)
  await assert.rejects(() => checkAvatarFile(new Blob([], { type: 'image/png' })), /Choose a photo/)
})

test('types outside the allow-list are rejected', async () => {
  await assert.rejects(() => checkAvatarFile(photo('image/svg+xml', [0x3c, 0x73, 0x76, 0x67])), /JPG, PNG or WebP/)
  await assert.rejects(() => checkAvatarFile(photo('text/html', [0x3c, 0x68, 0x74, 0x6d])), /JPG, PNG or WebP/)
  await assert.rejects(
    () => checkAvatarFile(new Blob([new Uint8Array(HEAD['image/png'])], { type: '' })),
    /JPG, PNG or WebP/,
  )
})

test('a real image mislabelled as another image type is rejected', async () => {
  await assert.rejects(
    () => checkAvatarFile(photo('image/jpeg', HEAD['image/png'])),
    /not really a JPG/,
  )
})

test('anything over the 2 MB cap is rejected', async () => {
  const big = new Blob([new Uint8Array(AVATAR_MAX_BYTES + 1)], { type: 'image/png' })
  await assert.rejects(() => checkAvatarFile(big), /over 2 MB/)
})

test('the sniffer only recognises the three accepted formats', () => {
  assert.equal(sniffImageType(new Uint8Array(HEAD['image/png'])), 'image/png')
  assert.equal(sniffImageType(new Uint8Array([0x47, 0x49, 0x46, 0x38])), null)
  assert.equal(sniffImageType(new Uint8Array([0x3c, 0x73, 0x76, 0x67])), null)
})
