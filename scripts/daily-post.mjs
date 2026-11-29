/**
 * Writes four posts for the current date in India.
 * The site shows them only on that date, then the next day replaces the file.
 * Run from the marketing repo: node scripts/daily-post.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'blog')

/** A current India trend that can sit next to a work post. Political tags stay off. */
const INDIA_TREND = '#IndiaReady4Olympics'

const POSTS = [
  { job: 'Kitchen helper', city: 'Bengaluru', text: 'A neighbourhood cafe does not need a full-time hire for one busy dinner. Post the shift, show the pay, and a worker nearby can take it.' },
  { job: 'Warehouse helper', city: 'Mumbai', text: 'Today’s packing can be its own shift. The worker sees the hours and the pay before they say yes.' },
  { job: 'Shop helper', city: 'Delhi', text: 'A counter gets crowded for a few hours, not a whole career. Cover that stretch, then close the booking when it ends.' },
  { job: 'Waiter', city: 'Hyderabad', text: 'Lunch service is a shift. Write the time and the pay on the card so nobody has to guess.' },
  { job: 'Delivery', city: 'Pune', text: 'One delivery run, one price, written before anyone accepts. Not an open-ended errand.' },
  { job: 'Security guard', city: 'Chennai', text: 'A gate needs cover for the hours you choose. The pay is on that shift, not a monthly promise.' },
  { job: 'House help', city: 'Kolkata', text: 'A few hours of cleaning can be booked like any other shift. The amount is visible first.' },
  { job: 'Loading', city: 'Ahmedabad', text: 'Loading a truck has a start and an end. Put the place, the time, and the pay on the job.' },
  { job: 'Event staff', city: 'Jaipur', text: 'A big evening needs extra hands on the floor. Post that one night, with the pay shown up front.', tags: ['#IndiaReady4Olympics'] },
  { job: 'Driver', city: 'Lucknow', text: 'A driving shift should say where, when, and what it pays before a worker accepts.' },
  { job: 'Electrician', city: 'Surat', text: 'A repair visit is one job. The pay is on the listing, so the visit starts with a clear number.' },
  { job: 'Cleaning', city: 'Indore', text: 'A few hours of cleaning, for one place. The worker sees the area and the pay first.' },
  { job: 'Cook', city: 'Kochi', text: 'One service in the kitchen, not a permanent seat. The pay is written before anyone accepts.' },
  { job: 'Painter', city: 'Nagpur', text: 'Painting moves day by day. Each day is its own shift, with its own pay.' },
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

function postsFor(date) {
  const [year, month, day] = date.split('-').map(Number)
  const start = Math.floor(Date.UTC(year, month - 1, day) / 86_400_000) % POSTS.length
  return [0, 1, 2, 3].map((offset) => POSTS[(start + offset) % POSTS.length])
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
  const jobScale = textWidth(jobLabel, 5) < width - 48 ? 5 : 4
  drawText(pixels, width, 'KAAAMNOW', 28, 32, 3, 1)
  drawText(pixels, width, jobLabel, 28, 78, jobScale, 1)
  drawText(pixels, width, cityLabel, 28, 78 + jobScale * 8 + 18, 3, pulse ? 2 : 3)
  return pixels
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
mkdirSync(OUT, { recursive: true })
const posts = postsFor(date).map((post, index) => {
  const file = `today-${index + 1}.png`
  const width = 640
  const height = 220
  writeFileSync(join(OUT, file), png(width, height, frame(width, height, post.job, post.city, true)))
  const tags = [...new Set([...(post.tags ?? []), '#KaaamNow', INDIA_TREND])]
  return { job: post.job, city: post.city, text: post.text, gif: file, tags }
})

writeFileSync(join(OUT, 'today.json'), `${JSON.stringify({ date, posts }, null, 2)}\n`)
console.log(posts.map((post) => `${date} ${post.job} · ${post.city}`).join('\n'))
