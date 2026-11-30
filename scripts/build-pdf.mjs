// Builds a 4-page 4:5 PDF poster/carousel with vector type, embedded JPEG
// screenshots and clickable links. No dependencies: writes the PDF directly.
import { readFileSync, writeFileSync } from 'node:fs'

const PW = 540
const PH = 675
const M = 34
const ACC = {
  pink: [1, 0.184, 0.573],
  cyan: [0.224, 0.902, 1],
  gold: [1, 0.761, 0.294],
  violet: [0.784, 0.635, 1],
  lime: [0.616, 1, 0.42],
  orange: [1, 0.541, 0.235],
  white: [1, 1, 1],
  dim: [0.78, 0.68, 0.83],
  bg: [0.043, 0.016, 0.094],
  bg2: [0.086, 0.024, 0.14],
}

const HERO = '.tmp-shots/j-hero.jpg'
const CHOP = '.tmp-shots/j-chop.jpg'
const CREW = '.tmp-shots/j-crew.jpg'
const CHEATS = '.tmp-shots/j-cheats.jpg'
const CONTRABAND = '.tmp-shots/j-contraband.jpg'
const BIRDS = '.tmp-shots/j-birds.jpg'

const PL = 'bigstodg120.github.io/vice-wing'
const GH = 'github.com/BIGSTODG120/vice-wing'

function esc(text) {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}
function f(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')
}

class Page {
  constructor() {
    this.ops = []
  }
  rect(x, y, w, h, color, alpha = 1) {
    this.ops.push(
      `q ${color.map(f).join(' ')} rg${alpha < 1 ? '' : ''} ${f(x)} ${f(y)} ${f(w)} ${f(h)} re f Q`,
    )
    return this
  }
  grad(x, y, w, h, c1, c2) {
    // simple two-band approximation: dark base plus a lighter upper half
    this.rect(x, y, w, h, c1)
    this.rect(x, y + h * 0.45, w, h * 0.55, c2)
    return this
  }
  text(str, x, y, { size = 10, font = 'F2', color = ACC.white, spacing = 0 } = {}) {
    const tc = spacing ? ` ${f(spacing)} Tc` : ''
    this.ops.push(
      `BT /${font} ${f(size)} Tf ${color.map(f).join(' ')} rg${tc} ${f(x)} ${f(y)} Td (${esc(str)}) Tj ET`,
    )
    return this
  }
  rule(x, y, w, color, weight = 1) {
    this.rect(x, y, w, weight, color)
    return this
  }
  image(name, x, y, w, h) {
    this.ops.push(`q ${f(w)} 0 0 ${f(h)} ${f(x)} ${f(y)} cm /${name} Do Q`)
    return this
  }
  content() {
    return this.ops.join('\n')
  }
}

const pages = []
const imageCache = new Map()
let imgIndex = 0

function jpegSize(path) {
  const buf = readFileSync(path)
  let i = 2
  while (i < buf.length) {
    if (buf[i] !== 0xff) {
      i++
      continue
    }
    const marker = buf[i + 1]
    const len = buf.readUInt16BE(i + 2)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7), data: buf }
    }
    i += 2 + len
  }
  throw new Error('no SOF marker in ' + path)
}

function registerImage(path, alias) {
  if (!imageCache.has(path)) {
    const info = jpegSize(path)
    imgIndex++
    imageCache.set(path, { name: `Im${imgIndex}`, alias, ...info })
  }
  return imageCache.get(path).name
}

// ---------------------------------------------------------------- page 1
{
  const p = new Page()
  p.rect(0, 0, PW, PH, ACC.bg)
  p.rect(0, 0, 7, PH, ACC.pink)
  p.text('A SINGLE-FILE ARCADE GAME', M, 604, { size: 8.4, font: 'F3', color: ACC.pink, spacing: 1.6 })
  p.text('VICE WING', M - 2, 546, { size: 54, font: 'F1', color: ACC.white })
  p.rule(M, 528, PW - M * 2, ACC.pink, 1.2)
  p.text('Twenty furious birds. Ten Leonida zones.', 36, 506, { size: 11, color: ACC.dim })
  p.text('One skyline with a grudge.', 36, 490, { size: 11, color: ACC.dim })
  p.text('Destructible city  -  five-star escalation  -  720 shop items', 36, 470, {
    size: 9,
    font: 'F3',
    color: ACC.gold,
  })
  const im = registerImage(HERO, 'hero')
  p.image(im, M, 176, PW - M * 2, (PW - M * 2) * (9 / 16))
  p.text('PLAY IT IN YOUR BROWSER - NO DOWNLOAD', M, 140, {
    size: 8.4,
    font: 'F3',
    color: ACC.gold,
    spacing: 1.4,
  })
  p.text(PL, M, 116, { size: 15, font: 'F3', color: ACC.pink })
  p.text('An unofficial homage to Vice City and the GTA VI trailer.', M, 92, {
    size: 8,
    color: ACC.dim,
  })
  p.text('Every pixel and every note generated in code.', M, 78, { size: 8, color: ACC.dim })
  pages.push(p)
}

// ---------------------------------------------------------------- page 2
{
  const p = new Page()
  p.rect(0, 0, PW, PH, ACC.bg)
  p.rect(0, 0, 7, PH, ACC.gold)
  p.text('WHAT IS ACTUALLY IN THE FILE', M, 604, { size: 8.4, font: 'F3', color: ACC.gold, spacing: 1.6 })
  p.text('ONE FILE.', M - 2, 562, { size: 44, font: 'F1', color: ACC.white })
  p.text('NO ASSETS.', M - 2, 518, { size: 44, font: 'F1', color: ACC.gold })
  p.rule(M, 500, PW - M * 2, ACC.gold, 1.2)

  const stats = [
    ['20', 'birds, each with its own ultimate'],
    ['10', 'zones, each with its own weather and boss'],
    ['600', 'chop-shop parts across 120 lines'],
    ['480', 'crew, contraband, codes and medals'],
    ['0', 'images, fonts or audio files downloaded'],
  ]
  stats.forEach(([num, label], i) => {
    const y = 464 - i * 42
    p.text(num, M, y, { size: 25, font: 'F1', color: i === 4 ? ACC.cyan : ACC.white })
    p.text(label, M + 56, y + 5, { size: 9.4, color: ACC.dim })
    if (i < 4) p.rule(M, y - 12, PW - M * 2, [0.35, 0.3, 0.4], 0.4)
  })

  const im = registerImage(CHOP, 'chop')
  p.image(im, 80, 58, 380, 214)
  p.rect(0, 0, PW, 44, [0.02, 0.008, 0.05])
  p.text('Canvas 2D  -  Web Audio  -  11,000 lines  -  no build step', M, 22, {
    size: 8,
    font: 'F3',
    color: ACC.gold,
  })
  pages.push(p)
}

// ---------------------------------------------------------------- page 3
{
  const p = new Page()
  p.rect(0, 0, PW, PH, ACC.bg)
  p.rect(0, 0, 7, PH, ACC.violet)
  p.text('THE BLACK MARKET', M, 604, { size: 8.4, font: 'F3', color: ACC.violet, spacing: 1.6 })
  p.text('SIX TABS,', M - 2, 562, { size: 44, font: 'F1', color: ACC.white })
  p.text('SIX ACCENTS.', M - 2, 518, { size: 44, font: 'F1', color: ACC.violet })
  p.rule(M, 500, PW - M * 2, ACC.violet, 1.2)
  p.text('Birds - Chop-Shop - Crew - Cheats - Medals - Contraband.', 36, 480, {
    size: 10,
    color: ACC.dim,
  })
  p.text('Each section owns its colour, its kicker and its own copy.', 36, 464, {
    size: 10,
    color: ACC.dim,
  })

  const w = (PW - M * 2 - 12) / 2
  const h = w * (9 / 16)
  const cells = [
    [CHOP, 'birds-2', 'CHOP-SHOP', ACC.gold],
    [CREW, 'crew', 'THE POSSE', ACC.violet],
    [CONTRABAND, 'contra', 'CONTRABAND', ACC.orange],
    [CHEATS, 'cheats', 'CHEAT CODES', ACC.lime],
  ]
  cells.forEach(([path, alias, label, color], i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const x = M + col * (w + 12)
    const y = row === 0 ? 312 : 165
    p.image(registerImage(path, alias), x, y, w, h)
    p.text(label, x, y + h + 7, { size: 8, font: 'F3', color })
  })

  p.text('Every hire in the posse has its own name and its own line.', M, 120, {
    size: 9.2,
    color: ACC.dim,
  })
  p.text('No two rows in the catalogue read the same.', M, 104, { size: 9.2, color: ACC.dim })
  p.text(PL, M, 68, { size: 12, font: 'F3', color: ACC.cyan })
  pages.push(p)
}

// ---------------------------------------------------------------- page 4
const links = []
{
  const p = new Page()
  p.rect(0, 0, PW, PH, ACC.bg)
  p.rect(0, 0, 7, PH, ACC.cyan)
  p.text('PLAY IT, FORK IT, BREAK IT', M, 604, { size: 8.4, font: 'F3', color: ACC.cyan, spacing: 1.6 })
  p.text('WHERE TO', M - 2, 562, { size: 44, font: 'F1', color: ACC.white })
  p.text('FIND IT', M - 2, 518, { size: 44, font: 'F1', color: ACC.cyan })
  p.rule(M, 500, PW - M * 2, ACC.cyan, 1.2)

  const rows = [
    ['PLAY IN YOUR BROWSER  -  NO DOWNLOAD', PL, ACC.cyan, 'https://' + PL + '/'],
    ['SOURCE ON GITHUB', GH, ACC.pink, 'https://' + GH],
    ['WALKTHROUGH VIDEO', 'media/vice-wing-walkthrough.mp4', ACC.gold, null],
    ['LINKEDIN CUT (4:5)', 'media/vice-wing-linkedin.mp4', ACC.gold, null],
    ['WHY IT EXISTS', 'INSPIRATION.md', ACC.violet, null],
  ]
  rows.forEach(([label, value, color, url], i) => {
    const y = 452 - i * 68
    if (i === 0) p.rect(M - 10, y - 34, PW - M * 2 + 20, 62, [0.05, 0.16, 0.2])
    p.text(label, M, y, { size: 8, font: 'F3', color, spacing: 1.4 })
    p.text(value, M, y - 22, { size: 13.4, font: 'F3', color: ACC.white })
    p.rule(M, y - 38, PW - M * 2, [0.35, 0.3, 0.4], 0.4)
    if (url) {
      links.push({ url, x: M - 10, y: y - 32, w: PW - M * 2 + 20, h: 56 })
    }
  })

  p.text('No install, no account, no download. One HTML file.', M, 118, {
    size: 9.4,
    color: ACC.dim,
  })
  p.text('Works on desktop and phone. Fork it and make it worse.', M, 100, {
    size: 9.4,
    color: ACC.dim,
  })
  p.text('Unofficial fan homage. Not affiliated with Rockstar Games or Take-Two.', M, 62, {
    size: 7.4,
    color: ACC.dim,
  })
  pages.push(p)
}

// ---------------------------------------------------------------- writer
const objects = []
function obj(body) {
  objects.push(body)
  return objects.length
}

const fontBold = obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
const fontReg = obj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
const fontMono = obj('<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>')

const imageRefs = []
for (const [, info] of imageCache) {
  const id = objects.length + 1
  objects.push({
    dict: `<< /Type /XObject /Subtype /Image /Width ${info.width} /Height ${info.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${info.data.length} >>`,
    stream: info.data,
  })
  imageRefs.push([info.name, id])
}

const xobjDict =
  '<< ' + imageRefs.map(([name, id]) => `/${name} ${id} 0 R`).join(' ') + ' >>'

const pageIds = []
const contentIds = []

for (const p of pages) {
  const stream = p.content()
  const id = objects.length + 1
  objects.push({ dict: `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>`, stream })
  contentIds.push(id)
}

// Link annotations must exist before the page dicts that reference them.
for (const l of links) {
  const id = objects.length + 1
  l.ref = id
  objects.push(
    `<< /Type /Annot /Subtype /Link /Rect [${f(l.x)} ${f(l.y)} ${f(l.x + l.w)} ${f(l.y + l.h)}] /Border [0 0 0] /A << /S /URI /URI (${esc(l.url)}) >> >>`,
  )
}

const parentId = objects.length + pages.length + 1

for (let i = 0; i < pages.length; i++) {
  const annots = i === pages.length - 1 && links.length
    ? ` /Annots [${links.map((l) => `${l.ref} 0 R`).join(' ')}]`
    : ''
  const id = objects.length + 1
  objects.push(
    `<< /Type /Page /Parent ${parentId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${fontBold} 0 R /F2 ${fontReg} 0 R /F3 ${fontMono} 0 R >> /XObject ${xobjDict} >> /Contents ${contentIds[i]} 0 R${annots} >>`,
  )
  pageIds.push(id)
}

const pagesObjId = obj(
  `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`,
)
if (pagesObjId !== parentId) throw new Error('page tree id drift ' + pagesObjId + ' vs ' + parentId)
const catalogId = obj(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`)

// serialise
const chunks = []
const offsets = []
let cursor = 0
function push(str) {
  const buf = Buffer.from(str, 'latin1')
  chunks.push(buf)
  cursor += buf.length
}

push('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n')
for (let i = 0; i < objects.length; i++) {
  const entry = objects[i]
  offsets[i] = cursor
  const id = i + 1
  if (typeof entry === 'string') {
    push(`${id} 0 obj\n${entry}\nendobj\n`)
  } else {
    push(`${id} 0 obj\n${entry.dict}\nstream\n`)
    const sBuf = Buffer.isBuffer(entry.stream)
      ? entry.stream
      : Buffer.from(entry.stream, 'latin1')
    chunks.push(sBuf)
    cursor += sBuf.length
    push('\nendstream\nendobj\n')
  }
}

const xrefStart = cursor
push(`xref\n0 ${objects.length + 1}\n`)
push('0000000000 65535 f \n')
for (let i = 0; i < objects.length; i++) {
  push(String(offsets[i]).padStart(10, '0') + ' 00000 n \n')
}
push(
  `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
)

writeFileSync(process.env.PDF_OUT || 'media/vice-wing-deck.pdf', Buffer.concat(chunks))
console.log('pages=' + pages.length + ' objects=' + objects.length + ' links=' + links.length)
