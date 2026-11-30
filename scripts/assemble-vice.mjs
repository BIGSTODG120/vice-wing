// Assembles the single-file game page from parts/base.html and the JavaScript
// chunks, so each source chunk stays small enough to edit safely.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const base = readFileSync(new URL('parts/base.html', root), 'utf8')
const script = [
  'core.js',
  'sim.js',
  'extra.js',
  'cheats.js',
  'crew.js',
  'medals.js',
  'chaos.js',
  'contraband.js',
  'market.js',
  'render.js',
]
  .map((name) => readFileSync(new URL('parts/' + name, root), 'utf8'))
  .join('\n')

if (!base.includes('<!--GAME_SCRIPT-->')) {
  throw new Error('parts/base.html is missing the GAME_SCRIPT placeholder')
}

const marker = '<!--GAME_SCRIPT-->'
const [before, after] = base.split(marker)
if (after === undefined) throw new Error('GAME_SCRIPT marker missing')
writeFileSync(new URL('index.html', root), before + script + after)
console.log(
  'Assembled index.html from parts (' +
    script.split('\n').length +
    ' script lines) -> ' +
    fileURLToPath(new URL('index.html', root)),
)
