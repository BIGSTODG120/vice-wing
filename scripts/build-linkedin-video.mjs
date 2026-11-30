// Builds the LinkedIn 4:5 walkthrough (1080x1350) from the captured scenes.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const FF = process.env.FF
const OUT = process.env.OUT
const HEAD = 'C\\:/Windows/Fonts/impact.ttf'
const MONO = 'C\\:/Windows/Fonts/consolab.ttf'
const W = 1080
const H = 1350
const FPS = 30
const PLAY = 'bigstodg120.github.io/vice-wing'
const REPO = 'github.com/BIGSTODG120/vice-wing'

const scenes = [
  {
    kind: 'cover',
    img: 'hero-clean.png',
    dur: 4.2,
    accent: '#ff2f92',
    kicker: 'A SINGLE-FILE ARCADE GAME',
    title: ['VICE WING'],
    sub: ['Twenty furious birds. Ten Leonida zones.', 'One skyline with a grudge.'],
    foot: ['PLAY IT IN YOUR BROWSER — NO DOWNLOAD', PLAY],
  },
  {
    img: 'm-birds.png',
    dur: 3.8,
    accent: '#39e6ff',
    idx: '01',
    tag: 'BIRD SELECT',
    title: ['TWENTY FELONS'],
    sub: ['Ten male, ten female, twenty ultimates.', 'Each flies differently. Each has a grudge.'],
  },
  {
    img: 'm-chop.png',
    dur: 3.8,
    accent: '#ffc24b',
    idx: '02',
    tag: 'THE COOP CHOP-SHOP',
    title: ['600 PARTS', '120 LINES'],
    sub: ['Five tiers per line, every tier named.', '$7,500 crate up to a $161,000,000 prototype.'],
  },
  {
    img: 'm-crew.png',
    dur: 3.8,
    accent: '#c8a2ff',
    idx: '03',
    tag: 'THE POSSE',
    title: ['120 HIRED WINGS'],
    sub: ['Gunners fire, Medics patch, Lookouts fence.', 'Every hire has its own name and its own line.'],
  },
  {
    img: 'm-contraband.png',
    dur: 3.8,
    accent: '#ff8a3c',
    idx: '04',
    tag: 'CONTRABAND LOCKER',
    title: ['ONE RUN, THEN GONE'],
    sub: ['120 one-run items, $240,000 to $481,000,000.', 'Stack the locker, burn it all at launch.'],
  },
  {
    img: 'm-cheats.png',
    dur: 3.8,
    accent: '#9dff6b',
    idx: '05',
    tag: 'CHEAT CODES',
    title: ['120 CODES,', 'ALL STACKABLE'],
    sub: ['Type a code or press X mid-run.', 'They stay equipped forever.'],
  },
  {
    kind: 'facts',
    dur: 4.4,
    accent: '#ffc24b',
    kicker: 'WHAT IS ACTUALLY IN THE FILE',
    title: ['ONE FILE.', 'NO ASSETS.'],
    facts: [
      ['20', 'birds, each with its own ultimate'],
      ['10', 'zones, each with its own weather and boss'],
      ['600', 'chop-shop parts across 120 lines'],
      ['480', 'hired wings, contraband items, codes, medals'],
      ['0', 'images, fonts or audio files downloaded'],
    ],
  },
  {
    kind: 'links',
    dur: 5.0,
    accent: '#39e6ff',
    kicker: 'PLAY IT, FORK IT, BREAK IT',
    title: ['WHERE TO FIND IT'],
    links: [
      ['PLAY IN BROWSER', PLAY],
      ['SOURCE', REPO],
      ['WALKTHROUGH', 'media/vice-wing-walkthrough.mp4'],
      ['INSPIRATION', 'INSPIRATION.md'],
    ],
    foot: ['Built from scratch: canvas, Web Audio, 11,000 lines of JavaScript.', 'An unofficial homage to Vice City and the GTA VI trailer.'],
  },
]

function hex(c) {
  return '0x' + c.replace('#', '')
}

function esc(t) {
  return t
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
    .replace(/,/g, '\\,')
    .replace(/%/g, '\\%')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
}

const files = []

scenes.forEach((scene, i) => {
  const label = `li${String(i).padStart(2, '0')}.mp4`
  const d = String(scene.dur)
  const filters = []
  const inputs = ['-f', 'lavfi', '-i', `gradients=s=${W}x${H}:c0=0x0b0418:c1=0x26072f:x0=0:y0=0:x1=${W}:y1=${H}:d=${d}:r=${FPS}`]

  if (scene.img) inputs.push('-loop', '1', '-i', `.tmp-shots/${scene.img}`)

  if (scene.kind === 'cover') {
    filters.push(
      '[1:v]scale=1080:1350:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1350[img]',
      '[0:v][img]overlay=0:0:shortest=1[base]',
    )
  } else if (scene.img) {
    filters.push(
      `[1:v]delogo=x=14:y=14:w=180:h=44,scale=${Math.round(1080 * 1.12)}:${Math.round(608 * 1.12)}:flags=lanczos,zoompan=z='min(1+0.0007*on,1.06)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x608:fps=${FPS}[img]`,
      '[0:v][img]overlay=0:306:shortest=1[base]',
    )
  } else {
    filters.push('[0:v]null[base]')
  }

  const t = []
  // accent spine
  t.push(`drawbox=x=0:y=0:w=8:h=${H}:color=${hex(scene.accent)}@0.95:t=fill`)

  if (scene.kind === 'cover') {
    t.push(`drawbox=x=0:y=0:w=${W}:h=${H}:color=0x0b0418@0.55:t=fill`)
    t.push(`drawbox=x=72:y=452:w=936:h=1:color=${hex(scene.accent)}@0.7:t=fill`)
    t.push(`drawtext=fontfile='${MONO}':text='${esc(scene.kicker)}':fontcolor=${hex(scene.accent)}:fontsize=24:x=76:y=400`)
    t.push(`drawtext=fontfile='${HEAD}':text='${esc(scene.title[0])}':fontcolor=white:fontsize=132:x=68:y=470`)
    scene.sub.forEach((line, n) => {
      t.push(`drawtext=fontfile='${MONO}':text='${esc(line)}':fontcolor=0xe8d6f0:fontsize=27:x=76:y=${630 + n * 42}`)
    })
    scene.foot.forEach((line, n) => {
      t.push(
        `drawtext=fontfile='${MONO}':text='${esc(line)}':fontcolor=${n === 0 ? '0xffd27a' : scene.accent}:fontsize=${n === 0 ? 22 : 33}:x=76:y=${1080 + n * 54}`,
      )
    })
  } else if (scene.kind === 'facts') {
    t.push(`drawtext=fontfile='${MONO}':text='${esc(scene.kicker)}':fontcolor=${hex(scene.accent)}:fontsize=24:x=76:y=200`)
    t.push(`drawtext=fontfile='${HEAD}':text='${esc(scene.title[0])}':fontcolor=white:fontsize=86:x=70:y=240`)
    t.push(`drawtext=fontfile='${HEAD}':text='${esc(scene.title[1])}':fontcolor=${hex(scene.accent)}:fontsize=86:x=70:y=330`)
    scene.facts.forEach((pair, n) => {
      const y = 470 + n * 152
      t.push(`drawtext=fontfile='${HEAD}':text='${esc(pair[0])}':fontcolor=${hex(scene.accent)}:fontsize=76:x=70:y=${y}`)
      t.push(`drawtext=fontfile='${MONO}':text='${esc(pair[1])}':fontcolor=0xe8d6f0:fontsize=25:x=${70 + pair[0].length * 44}:y=${y + 30}`)
      t.push(`drawbox=x=70:y=${y + 108}:w=940:h=1:color=0xffffff@0.12:t=fill`)
    })
  } else if (scene.kind === 'links') {
    t.push(`drawtext=fontfile='${MONO}':text='${esc(scene.kicker)}':fontcolor=${hex(scene.accent)}:fontsize=24:x=76:y=200`)
    t.push(`drawtext=fontfile='${HEAD}':text='${esc(scene.title[0])}':fontcolor=white:fontsize=96:x=70:y=240`)
    scene.links.forEach((pair, n) => {
      const y = 400 + n * 130
      t.push(`drawtext=fontfile='${MONO}':text='${esc(pair[0])}':fontcolor=${hex(scene.accent)}:fontsize=21:x=76:y=${y}`)
      t.push(`drawtext=fontfile='${MONO}':text='${esc(pair[1])}':fontcolor=white:fontsize=31:x=76:y=${y + 34}`)
      t.push(`drawbox=x=70:y=${y + 92}:w=940:h=1:color=0xffffff@0.12:t=fill`)
    })
    scene.foot.forEach((line, n) => {
      t.push(`drawtext=fontfile='${MONO}':text='${esc(line)}':fontcolor=0xbfa8cf:fontsize=20:x=76:y=${1010 + n * 34}`)
    })
  } else {
    t.push(`drawtext=fontfile='${MONO}':text='${esc(scene.idx)}':fontcolor=${hex(scene.accent)}:fontsize=26:x=76:y=96`)
    t.push(`drawtext=fontfile='${MONO}':text='${esc(scene.tag)}':fontcolor=0xc9b3d6:fontsize=24:x=126:y=97`)
    scene.title.forEach((line, n) => {
      t.push(`drawtext=fontfile='${HEAD}':text='${esc(line)}':fontcolor=white:fontsize=74:x=70:y=${132 + n * 76}`)
    })
    t.push(`drawbox=x=0:y=296:w=${W}:h=4:color=${hex(scene.accent)}:t=fill`)
    scene.sub.forEach((line, n) => {
      t.push(`drawtext=fontfile='${MONO}':text='${esc(line)}':fontcolor=0xe8d6f0:fontsize=26:x=76:y=${966 + n * 42}`)
    })
    t.push(`drawtext=fontfile='${MONO}':text='${esc(PLAY)}':fontcolor=${hex(scene.accent)}:fontsize=26:x=76:y=1240`)
    t.push(`drawbox=x=70:y=1222:w=940:h=1:color=0xffffff@0.14:t=fill`)
  }

  t.push(`fade=t=in:st=0:d=0.3`, `fade=t=out:st=${(scene.dur - 0.3).toFixed(2)}:d=0.3`, `format=yuv420p`)

  const fc = filters.join(';') + ';' + `[base]${t.join(',')}[v]`
  const args = [
    '-hide_banner', '-loglevel', 'error', '-y',
    ...inputs, '-t', d,
    '-filter_complex', fc,
    '-map', '[v]', '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    `${OUT}/${label}`,
  ]
  execFileSync(FF, args, { stdio: 'inherit' })
  files.push(`${OUT}/${label}`)
  console.log('built ' + label)
})

writeFileSync(`${OUT}/li-list.txt`, files.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'))
execFileSync(FF, ['-hide_banner', '-y', '-f', 'concat', '-safe', '0', '-i', `${OUT}/li-list.txt`, '-c', 'copy', `${OUT}/linkedin-45.mp4`], { stdio: 'inherit' })
console.log('concat done')
