/**
 * Writes public/blog/today.json and public/blog/today.gif for the current
 * date in India. The site shows that file only on the same date.
 * Run from the marketing repo: node scripts/daily-post.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'blog')

const POSTS = [
  { job: 'Kitchen helper', city: 'Bengaluru', text: 'A cafe can post one shift with the hours and the pay on the card. A worker nearby can take that shift.' },
  { job: 'Warehouse helper', city: 'Mumbai', text: 'Packing or loading can be posted for today. The pay is on the job before anyone accepts.' },
  { job: 'Shop helper', city: 'Delhi', text: 'A shop can cover a busy stretch with one helper. The time and the pay are written before the shift starts.' },
  { job: 'Waiter', city: 'Hyderabad', text: 'A restaurant can post a meal-time shift. The worker sees the hours and the pay first.' },
  { job: 'Delivery', city: 'Pune', text: 'A short delivery run can be posted as its own job. Pay is shown before the worker accepts.' },
  { job: 'Security guard', city: 'Chennai', text: 'A gate or a shop can post a security shift for the hours they need. The pay is on the card.' },
  { job: 'House help', city: 'Kolkata', text: 'Cleaning or house help can be booked for a few hours. The amount is written before the work starts.' },
  { job: 'Loading', city: 'Ahmedabad', text: 'Loading and unloading can be a single shift. The place, the time, and the pay stay on the job.' },
  { job: 'Event staff', city: 'Jaipur', text: 'An event can add staff for one evening. When the shift ends, that booking closes.' },
  { job: 'Driver', city: 'Lucknow', text: 'A driving shift shows the hours and the pay before a worker accepts it.' },
  { job: 'Electrician', city: 'Surat', text: 'A repair visit can be posted as one job, with the pay shown up front.' },
  { job: 'Cleaning', city: 'Indore', text: 'A cleaning shift can be for a few hours. The worker sees the area and the pay first.' },
  { job: 'Cook', city: 'Kochi', text: 'A kitchen can post a cook for one service. The pay is on the listing before anyone accepts.' },
  { job: 'Painter', city: 'Nagpur', text: 'Painting work can be posted for the days it takes. Each shift shows its own pay.' },
]

const FONT = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [14, 17, 16, 16, 16, 17, 14],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 14],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  V: [17, 17, 17, 17, 17, 10, 4],
  W: [17, 17, 17, 21, 21, 21, 10],
  X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4],
  Z: [31, 1, 2, 4, 8, 16, 31],
}

function indiaDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

function postFor(date) {
  const [year, month, day] = date.split('-').map(Number)
  const index = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000) % POSTS.length
  return POSTS[index]
}

function label(value) {
  return value.toUpperCase().replace(/[^A-Z ]/g, ' ')
}

function textWidth(text, scale) {
  return [...text].reduce((width, char) => width + ((FONT[char] ? 6 : 0) * scale), 0)
}

function drawText(pixels, width, text, x, y, scale, color) {
  let cursor = x
  for (const char of text) {
    const rows = FONT[char]
    if (!rows) continue
    for (let row = 0; row < 7; row += 1) {
      for (let col = 0; col < 5; col += 1) {
        if (((rows[row] >> (4 - col)) & 1) === 0) continue
        for (let sy = 0; sy < scale; sy += 1) {
          for (let sx = 0; sx < scale; sx += 1) {
            const px = cursor + col * scale + sx
            const py = y + row * scale + sy
            if (px >= 0 && py >= 0 && px < width && py < pixels.length / width) {
              pixels[py * width + px] = color
            }
          }
        }
      }
    }
    cursor += 6 * scale
  }
}

function frame(width, height, job, city, pulse) {
  const pixels = new Uint8Array(width * height)
  for (let y = 0; y < 8; y += 1) pixels.fill(pulse ? 2 : 3, y * width, (y + 1) * width)
  const jobLabel = label(job)
  const cityLabel = label(city)
  const jobScale = textWidth(jobLabel, 3) < width - 24 ? 3 : 2
  drawText(pixels, width, 'KAAAMNOW', 16, 24, 2, 1)
  drawText(pixels, width, jobLabel, 16, 58, jobScale, 1)
  drawText(pixels, width, cityLabel, 16, 58 + jobScale * 8 + 12, 2, pulse ? 2 : 3)
  return pixels
}

function lzw(minCodeSize, data) {
  const clearCode = 1 << minCodeSize
  const eoiCode = clearCode + 1
  const codeSize = minCodeSize + 1
  const bytes = []
  let acc = 0
  let bits = 0
  const emit = (code) => {
    acc |= code << bits
    bits += codeSize
    while (bits >= 8) {
      bytes.push(acc & 255)
      acc >>= 8
      bits -= 8
    }
  }
  emit(clearCode)
  for (const pixel of data) emit(pixel)
  emit(eoiCode)
  if (bits > 0) bytes.push(acc & 255)
  return Buffer.from(bytes)
}

function subBlocks(minCodeSize, data) {
  const packed = lzw(minCodeSize, data)
  const chunks = [Buffer.from([minCodeSize])]
  for (let i = 0; i < packed.length; i += 255) {
    const slice = packed.subarray(i, i + 255)
    chunks.push(Buffer.from([slice.length]), slice)
  }
  chunks.push(Buffer.from([0]))
  return Buffer.concat(chunks)
}

function gif(width, height, frames) {
  const palette = [
    [23, 31, 53],
    [246, 244, 251],
    [167, 139, 250],
    [139, 92, 246],
  ]
  const colors = Buffer.alloc(16 * 3)
  palette.forEach(([r, g, b], index) => {
    colors[index * 3] = r
    colors[index * 3 + 1] = g
    colors[index * 3 + 2] = b
  })
  const parts = [
    Buffer.from('GIF89a'),
    Buffer.from([width & 255, width >> 8, height & 255, height >> 8, 0xf3, 0, 0]),
    colors,
    Buffer.from('!\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00', 'binary'),
  ]
  for (const { pixels, delay } of frames) {
    parts.push(Buffer.from([0x21, 0xf9, 0x04, 0x08, delay & 255, delay >> 8, 0, 0]))
    parts.push(Buffer.from([0x2c, 0, 0, 0, 0, width & 255, width >> 8, height & 255, height >> 8, 0]))
    parts.push(subBlocks(4, pixels))
  }
  parts.push(Buffer.from([0x3b]))
  return Buffer.concat(parts)
}

const date = indiaDate()
const post = postFor(date)
const width = 320
const height = 180
const image = gif(width, height, [
  { pixels: frame(width, height, post.job, post.city, false), delay: 80 },
  { pixels: frame(width, height, post.job, post.city, true), delay: 80 },
])

mkdirSync(OUT, { recursive: true })
writeFileSync(join(OUT, 'today.gif'), image)
writeFileSync(
  join(OUT, 'today.json'),
  `${JSON.stringify({ date, job: post.job, city: post.city, text: post.text, gif: 'today.gif' }, null, 2)}\n`,
)
console.log(`${date} ${post.job} · ${post.city}`)
