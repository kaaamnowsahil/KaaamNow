/**
 * Writes one banner and two lines for the current date in India.
 * The site shows that file only on the same date.
 * Run from the marketing repo: node scripts/daily-post.mjs
 */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'blog')

const POSTS = [
  { a: 'ONE SHIFT', b: 'PAY FIRST', text: 'A busy hour does not need a full-time hire. Put the time and the pay on the card.' },
  { a: 'HIRE TODAY', b: 'NOT FOREVER', text: 'Need hands for one stretch. The worker sees the hours and the pay before they say yes.' },
  { a: 'ONE NUMBER', b: 'NO SURPRISE', text: 'One shift. One price. Nothing added after someone accepts.' },
  { a: 'SHIFT ENDS', b: 'IT CLOSES', text: 'When the work is done, that booking closes. No leftover promise.' },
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

function banner(width, height, top, bottom) {
  const pixels = new Uint8Array(width * height)
  for (let y = 0; y < 72; y += 1) pixels.fill(3, y * width, (y + 1) * width)
  for (let y = height - 72; y < height; y += 1) pixels.fill(3, y * width, (y + 1) * width)
  const place = (text, scale, y, color) => {
    const x = Math.round((width - textWidth(label(text), scale)) / 2)
    drawText(pixels, width, label(text), x, y, scale, color)
  }
  place('KAAAMNOW', 4, 280, 2)
  place(top, 9, 400, 1)
  place(bottom, 9, 540, 1)
  return pixels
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

function crc32(data) {
  let crc = ~0
  for (const byte of data) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return ~crc >>> 0
}

function pngChunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const length = Buffer.alloc(4)
  const crc = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function png(width, height, pixels) {
  const palette = [
    [36, 48, 80],
    [246, 244, 251],
    [196, 181, 253],
    [139, 92, 246],
  ]
  const raw = Buffer.alloc(height * (1 + width * 3))
  for (let y = 0; y < height; y += 1) {
    const row = y * (1 + width * 3)
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = palette[pixels[y * width + x]]
      const offset = row + 1 + x * 3
      raw[offset] = r
      raw[offset + 1] = g
      raw[offset + 2] = b
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width, 0)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', header),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

const date = indiaDate()
const post = postFor(date)
const width = 1080
const height = 1080
mkdirSync(OUT, { recursive: true })
for (const name of ['today.gif', 'today-1.png', 'today-2.png', 'today-3.png', 'today-4.png']) {
  rmSync(join(OUT, name), { force: true })
}
writeFileSync(join(OUT, 'today.png'), png(width, height, banner(width, height, post.a, post.b)))
writeFileSync(
  join(OUT, 'today.json'),
  `${JSON.stringify({ date, text: post.text, image: 'today.png', tags: ['#KaaamNow'] }, null, 2)}\n`,
)
console.log(`${date} ${post.a} / ${post.b}`)
