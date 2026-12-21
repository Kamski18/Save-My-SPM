// The streak as a picture the size of an Instagram story (1080 × 1920), drawn
// on a canvas in the site's own notebook look, and handed to the phone's share
// sheet so it can go straight to a story.

const W = 1080
const H = 1920
const INK = '#2B3A55'
const SOFT = '#4E5B78'
const PAPER = '#FFFEF7'
const ORANGE = '#FFDCA2'
const FLAME = '#F59E42'
const FLAME_PATH =
  'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'

function loadImage(src) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function circle(ctx, x, y, r, fill, stroke, width) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.lineWidth = width
    ctx.strokeStyle = stroke
    ctx.stroke()
  }
}

// text: { days, longest, brand, cta, weekdays: ['M', …] }
export async function drawStory({ current, longest, week }, text) {
  await Promise.all([
    document.fonts?.load('700 120px Caveat'),
    document.fonts?.load('60px "Patrick Hand"'),
  ]).catch(() => {})
  const logo = await loadImage('/images/logo-light.png')
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Dotted notebook paper.
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = 'rgba(148, 163, 200, 0.45)'
  for (let y = 30; y < H; y += 54) for (let x = 30; x < W; x += 54) ctx.fillRect(x - 3, y - 3, 6, 6)

  // The brand along the top.
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  if (logo) ctx.drawImage(logo, 96, 150, 120, (120 * logo.height) / logo.width)
  ctx.fillStyle = INK
  ctx.font = '700 84px Caveat'
  ctx.fillText(text.brand, logo ? 240 : 96, 215)

  // A sticky-note card holding the streak.
  ctx.save()
  ctx.translate(W / 2, 1010)
  ctx.rotate(-0.025)
  ctx.fillStyle = 'rgba(43, 58, 85, 0.18)'
  ctx.beginPath()
  ctx.roundRect(-410 + 16, -560 + 22, 820, 1120, 56)
  ctx.fill()
  ctx.fillStyle = '#FFFDF3'
  ctx.strokeStyle = INK
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.roundRect(-410, -560, 820, 1120, 56)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // The flame.
  circle(ctx, W / 2, 690, 175, ORANGE, INK, 8)
  ctx.save()
  ctx.translate(W / 2 - 12 * 9.4, 690 - 12.4 * 9.4)
  ctx.scale(9.4, 9.4)
  const flame = new Path2D(FLAME_PATH)
  ctx.fillStyle = FLAME
  ctx.fill(flame)
  ctx.lineWidth = 1.6
  ctx.strokeStyle = INK
  ctx.lineJoin = 'round'
  ctx.stroke(flame)
  ctx.restore()

  // The number and what it counts.
  ctx.textAlign = 'center'
  ctx.fillStyle = INK
  ctx.font = `700 ${current >= 100 ? 300 : 360}px Caveat`
  ctx.fillText(String(current), W / 2, 1060)
  ctx.font = '68px "Patrick Hand"'
  ctx.fillStyle = SOFT
  ctx.fillText(text.days, W / 2, 1255)

  // This week, day by day.
  const gap = 104
  const left = W / 2 - gap * 3
  week.forEach((day, index) => {
    const x = left + gap * index
    if (day.studied) {
      circle(ctx, x, 1400, 38, ORANGE, INK, 6)
      ctx.beginPath()
      ctx.moveTo(x - 15, 1401)
      ctx.lineTo(x - 4, 1413)
      ctx.lineTo(x + 17, 1388)
      ctx.lineWidth = 7
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = INK
      ctx.stroke()
    } else {
      circle(ctx, x, 1400, 38, null, day.today ? INK : 'rgba(43, 58, 85, 0.25)', 6)
    }
    ctx.font = '40px "Patrick Hand"'
    ctx.fillStyle = day.today ? INK : SOFT
    ctx.fillText(text.weekdays[index], x, 1478)
  })

  if (text.longest) {
    ctx.font = '48px "Patrick Hand"'
    ctx.fillStyle = SOFT
    ctx.fillText(text.longest, W / 2, 1530)
  }

  // A highlighter swipe under the closing line.
  ctx.font = '700 76px Caveat'
  const width = ctx.measureText(text.cta).width
  ctx.fillStyle = '#FFF3B0'
  ctx.beginPath()
  ctx.roundRect(W / 2 - width / 2 - 28, 1712, width + 56, 70, 20)
  ctx.fill()
  ctx.fillStyle = INK
  ctx.fillText(text.cta, W / 2, 1745)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

// The phone's share sheet when it can take a picture (Instagram is on it),
// otherwise a download. Returns 'shared', 'saved' or 'cancelled'.
export async function shareStory(blob, name = 'save-my-spm-streak.png') {
  const file = new File([blob], name, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'saved'
}
