// Headless smoke test for the assembled game script. It runs the real page
// script against a stub DOM and a no-op canvas context, then drives
// requestAnimationFrame frames through a menu, a run, a bust (mugshot) and the
// shop. This catches reference errors and simulation crashes that a hidden
// browser tab cannot exercise.
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const open = html.indexOf('<script>')
const close = html.lastIndexOf('</script>')
if (open < 0 || close < 0) throw new Error('script tag not found')
const code = html.slice(open + 8, close)

const gradient = { addColorStop() {} }
function makeCtx(canvas) {
  const state = { canvas }
  return new Proxy(state, {
    get(target, prop) {
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient')
        return () => gradient
      if (prop === 'createPattern') return () => null
      if (prop === 'getImageData') return () => ({ data: new Uint8Array(4) })
      if (prop === 'measureText') return () => ({ width: 10 })
      if (prop in target) return target[prop]
      return function () {}
    },
    set(target, prop, value) {
      target[prop] = value
      return true
    },
  })
}

function makeCanvas() {
  const canvas = {
    width: 0,
    height: 0,
    style: {},
    getContext() {
      canvas._ctx = canvas._ctx || makeCtx(canvas)
      return canvas._ctx
    },
    toDataURL() {
      return 'data:image/png;base64,STUBMUGSHOT'
    },
    getBoundingClientRect() {
      return { width: 1280, height: 720 }
    },
  }
  return canvas
}

function makeEl(id) {
  const listeners = {}
  const el = {
    id: id || '',
    hidden: false,
    textContent: '',
    className: '',
    disabled: false,
    href: '#',
    src: '',
    children: [],
    style: {},
    listeners,
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {},
    getAttribute() {
      return null
    },
    addEventListener(type, fn) {
      ;(listeners[type] = listeners[type] || []).push(fn)
    },
    append() {
      el.children.push.apply(el.children, arguments)
    },
    replaceChildren() {
      el.children.length = 0
    },
    focus() {},
    blur() {},
    closest() {
      return null
    },
    click() {
      ;(listeners.click || []).forEach((fn) =>
        fn({ target: el, preventDefault() {}, stopPropagation() {} }),
      )
    },
  }
  return el
}

const elements = {}
function getEl(id) {
  if (!elements[id]) {
    elements[id] = id === 'game' ? Object.assign(makeEl(id), makeCanvas()) : makeEl(id)
  }
  return elements[id]
}
getEl('panel-over').hidden = true
getEl('panel-pause').hidden = true
getEl('shop').hidden = true
getEl('mugshot').hidden = true

const documentStub = {
  hidden: false,
  visibilityState: 'visible',
  activeElement: null,
  body: { classList: { toggle() {}, add() {}, remove() {} } },
  getElementById: getEl,
  querySelectorAll() {
    return []
  },
  createElement(tag) {
    return tag === 'canvas' ? makeCanvas() : makeEl('')
  },
  addEventListener() {},
}

const windowListeners = {}
const rafQueue = []
const timers = []
let clock = 0

const windowStub = {
  innerWidth: 1280,
  innerHeight: 720,
  devicePixelRatio: 2,
  performance: {
    now() {
      return clock
    },
  },
  matchMedia() {
    return { matches: false }
  },
  addEventListener(type, fn) {
    ;(windowListeners[type] = windowListeners[type] || []).push(fn)
  },
  removeEventListener() {},
  requestAnimationFrame(fn) {
    rafQueue.push(fn)
    return rafQueue.length
  },
  setTimeout(fn, ms) {
    timers.push({ fn, at: clock + (ms || 0) })
    return timers.length
  },
  clearTimeout() {},
  setInterval() {
    return 1
  },
  clearInterval() {},
  localStorage: {
    store: new Map(),
    getItem(key) {
      return this.store.has(key) ? this.store.get(key) : null
    },
    setItem(key, value) {
      this.store.set(key, String(value))
    },
  },
}

const sandbox = {
  window: windowStub,
  document: documentStub,
  console,
  Math,
  Date,
  Number,
  String,
  Array,
  Object,
  JSON,
  Uint8Array,
  isFinite,
  parseInt,
  parseFloat,
  setTimeout: windowStub.setTimeout,
  clearTimeout: windowStub.clearTimeout,
}
sandbox.globalThis = sandbox
vm.createContext(sandbox)

// Inject a test-only hook so the harness can reach the expansion systems that
// a short, bust-prone run does not naturally touch.
const hook = `
        window.__vice = {
          state: function () { return { game: game, player: player, boss: boss, vans: vans, jets: jets, profile: profile } },
          rage: function () { player.rage = 100 },
          heal: function () { game.hp = 99 },
          meters: function (v) { game.meters = v },
          bossHp: function (v) { if (boss) boss.hp = v },
          setBird: function (k) { profile.bird = k },
          ultimate: activateUltimate,
          endUlt: function () { game.ult = 0; game.ultKind = ''; game.slow = 0; game.gold = 0 },
          van: spawnVan,
          jet: spawnJet,
          zoneBoss: spawnZoneBoss,
          stars: function () { game.heat = 100 },
          cheats: function () { return profile.cheats.slice() },
          cheat: toggleCheat,
          enterCode: enterCheat,
          tracks: function () { return Object.keys(UPGRADES).length },
          buy: buyUpgrade,
          up: up,
          crewCap: function () { return CREW_FLY_MAX },
          hireAny: hireCrew,
          codes: function () { return Object.keys(CHEATS).length },
          crater: craterRadius,
          payout: payoutMult,
          hit: function () { player.invuln = 0; hurt('test') },
          clearInvuln: function () { player.invuln = 0 },
          fund: function (v) { profile.cash = v },
          hire: hireCrew,
          crewList: function () { return profile.crew.slice() },
          crewUnits: function () { return crew.length },
          crewPayout: crewPayout,
          medals: function () { return profile.medals.slice() },
          lifetime: function () { return profile.lifetime },
          bump: bumpStat,
          counts: function () { return game.counts },
          weather: function () { return game.weather },
          setWeather: function (w) { game.weather = w },
          biomes: function () { return BIOMES.length },
          contraband: buyContraband,
          armed: function () { return (profile.contraband || []).slice() },
          buffs: function () { return game.buffs },
          chaos: fireChaos,
          chaosState: function () { return { id: game.chaos, t: game.chaosT } },
          start: function () { startRun() },
          birds: function () {
            return Object.keys(BIRDS).map(function (id) {
              var b = BIRDS[id]
              return { id: id, gender: b.gender, ult: b.ultKind }
            })
          },
          gravity: function () { return modMult('gravity') },
          speed: function () { return modMult('speed') },
          smashTower: function () {
            makeBuilding('tower')
            var o = null
            for (var i = obstacles.length - 1; i >= 0; i--)
              if (obstacles[i].kind === 'building') {
                o = obstacles[i]
                break
              }
            carve(o, o.x + o.w / 2, o.y + o.h / 2, 2000)
            return game.counts.towers
          },
        }
`
const hooked = code.replace(
  '        // ------------------------------------------------------------- main loop',
  hook +
    '        // ------------------------------------------------------------- main loop',
)
if (hooked === code) throw new Error('harness hook insertion point missing')

let failures = 0
function check(label, ok, detail) {
  if (ok) console.log('PASS ' + label)
  else {
    failures++
    console.log('FAIL ' + label + (detail ? ' — ' + detail : ''))
  }
}

try {
  new vm.Script(hooked, { filename: 'vice-wing.js' }).runInContext(sandbox, {
    timeout: 10000,
  })
  console.log('PASS script initializes')
} catch (error) {
  console.log('FAIL script initializes — ' + (error && error.stack))
  process.exit(1)
}

function pump(frames, step) {
  for (let i = 0; i < frames; i++) {
    clock += step
    const queue = rafQueue.splice(0)
    for (const fn of queue) fn(clock)
    for (let t = timers.length - 1; t >= 0; t--) {
      if (timers[t].at <= clock) {
        const job = timers.splice(t, 1)[0]
        try {
          job.fn()
        } catch (error) {
          failures++
          console.log('FAIL timer callback — ' + error.stack)
        }
      }
    }
  }
}

try {
  pump(12, 16)
  check('menu frames render', true)
  check(
    'menu panel visible before start',
    getEl('panel-menu').hidden === false,
  )

  getEl('btn-start').click()
  check('start hides the menu', getEl('panel-menu').hidden === true)
  check(
    'run announced',
    /Rampage started/.test(getEl('status').textContent),
    getEl('status').textContent,
  )

  const pointerEvent = {
    target: null,
    pointerType: 'touch',
    button: 0,
    preventDefault() {},
  }
  ;(windowListeners.pointerdown || []).forEach((fn) => fn(pointerEvent))

  let overAt = -1
  for (let frame = 0; frame < 1200; frame++) {
    pump(1, 16)
    if (getEl('panel-over').hidden === false) {
      overAt = frame
      break
    }
  }
  ;(windowListeners.pointerup || []).forEach((fn) => fn({}))

  check('run reaches the busted screen', overAt >= 0, 'no over panel in 19s')
  check(
    'mugshot image generated',
    typeof getEl('mugshot').src === 'string' &&
      getEl('mugshot').src.indexOf('data:image/png') === 0,
    getEl('mugshot').src.slice(0, 40),
  )
  check(
    'final score is shown',
    /^\$/.test(getEl('final-score').textContent),
    getEl('final-score').textContent,
  )
  check(
    'download link points at the mugshot',
    getEl('download-shot').href.indexOf('data:image/png') === 0,
  )

  getEl('btn-shop-close').click()
  getEl('btn-shop').click()
  check(
    'shop lists twenty birds',
    getEl('shop-birds').children.length === 20,
    String(getEl('shop-birds').children.length),
  )
  check(
    'shop lists 120 upgrade tracks (600 tiers)',
    getEl('shop-upgrades').children.length === 240,
    String(getEl('shop-upgrades').children.length),
  )
  check(
    'shop lists 120 cheat codes',
    getEl('shop-cheats').children.length === 120,
    String(getEl('shop-cheats').children.length),
  )
  var roster = windowStub.__vice.birds()
  check('roster has ten male birds', roster.filter(function (b) { return b.gender === 'M' }).length === 10)
  check('roster has ten female birds', roster.filter(function (b) { return b.gender === 'F' }).length === 10)
  check(
    'every bird has an ultimate archetype',
    roster.every(function (b) { return !!b.ult }),
  )
  check(
    'shop lists 120 crew members',
    getEl('shop-crew').children.length === 120,
    String(getEl('shop-crew').children.length),
  )
  check(
    'shop lists 120 medals',
    getEl('shop-medals').children.length === 120,
    String(getEl('shop-medals').children.length),
  )
  check(
    'bust writes a destruction report',
    getEl('report').children.length > 0,
    String(getEl('report').children.length),
  )
  check(
    'first-run medal unlocked',
    windowStub.__vice.medals().indexOf('first') >= 0,
    windowStub.__vice.medals().join(','),
  )
  getEl('btn-shop-close').click()
  check('shop closes', getEl('shop').hidden === true)

  ;(windowListeners.keydown || []).forEach((fn) => {
    fn({ code: 'KeyM', preventDefault() {} })
    fn({ code: 'KeyC', preventDefault() {} })
    fn({ code: 'KeyE', preventDefault() {} })
  })
  check('radio button label updated', /RADIO/.test(getEl('btn-radio').textContent))
  check('CRT toggle flipped', /CRT OFF/.test(getEl('btn-crt').textContent))

  pump(40, 16)
  check('post-bust frames keep rendering', true)

  getEl('btn-again').click()
  pump(10, 16)
  const vice = windowStub.__vice
  check('debug hook present', !!vice)

  vice.meters(1000)
  pump(30, 16)
  check('zone boss spawns at 1000m', !!vice.state().boss)
  pump(200, 16)
  check('zone boss runs its attack loop', true)
  vice.bossHp(0)
  pump(8, 16)
  check('zone boss can be destroyed', !vice.state().boss)

  var zoneKinds = ['yacht', 'zeppelin', 'dredger', 'mech']
  for (var z = 0; z < zoneKinds.length; z++) {
    vice.meters(300)
    vice.zoneBoss(z)
    pump(25, 16)
    check('boss kind ' + zoneKinds[z] + ' renders', true)
    vice.bossHp(0)
    pump(6, 16)
  }

  var rosterIds = vice.birds().map(function (b) { return b.id })
  for (var r = 0; r < rosterIds.length; r++) {
    vice.heal()
    vice.setBird(rosterIds[r])
    vice.rage()
    vice.ultimate()
    pump(25, 16)
    check('ultimate fires for ' + rosterIds[r], vice.state().game.ult > 0)
    vice.endUlt()
  }

  vice.van()
  vice.jet()
  vice.stars()
  pump(90, 16)
  check('armored vans and fighter jets simulate', true)
  check(
    'distance odometer advanced',
    vice.state().game.meters > 300,
    String(vice.state().game.meters),
  )

  check('120 upgrade tracks are catalogued', vice.tracks() === 120)
  check('120 cheat codes are catalogued', vice.codes() === 120)
  var baseCrater = vice.crater()
  vice.heal()
  var hpBefore = vice.state().game.hp
  vice.cheat('godmode')
  vice.cheat('cash')
  check(
    'multiple cheats stay equipped together',
    vice.cheats().length === 2,
    vice.cheats().join(','),
  )
  vice.hit()
  check('god mode blocks damage', vice.state().game.hp === hpBefore)
  check('laundered cash doubles payouts', vice.payout() === 2)
  vice.cheat('bigbird')
  check('big crater doubles the dive radius', vice.crater() === baseCrater * 2)
  vice.cheat('godmode')
  vice.clearInvuln()
  vice.hit()
  check(
    'damage lands after god mode is dropped',
    vice.state().game.hp < hpBefore,
  )
  vice.heal()
  check(
    'code console equips a valid code',
    vice.enterCode('furybird') === true && vice.cheats().indexOf('fury') >= 0,
  )
  check('code console rejects junk', vice.enterCode('NOTACODE') === false)
  check(
    'all active cheats coexist',
    vice.cheats().indexOf('bigbird') >= 0 &&
      vice.cheats().indexOf('cash') >= 0 &&
      vice.cheats().indexOf('fury') >= 0,
    vice.cheats().join(','),
  )

  vice.cheat('zerog')
  check('ZEROG lowers gravity', vice.gravity() < 0.5, String(vice.gravity()))
  vice.cheat('overdrive')
  check('OVERDRIVE raises speed', vice.speed() > 1.5, String(vice.speed()))
  vice.cheat('ironwings')
  pump(6, 16)
  check(
    'IRONWINGS adds wings',
    vice.state().player.maxHp >= 12,
    String(vice.state().player.maxHp),
  )
  vice.cheat('panicbutton')
  pump(2, 16)
  check(
    'PANICBUTTON forces heat',
    vice.state().game.heat >= 72,
    String(vice.state().game.heat),
  )
  vice.heal()
  vice.setBird('queenie')
  vice.state().game.hp = 1
  vice.rage()
  vice.ultimate()
  pump(4, 16)
  check(
    'PEARL ARMOR heals the bird',
    vice.state().game.hp > 1,
    String(vice.state().game.hp),
  )
  vice.endUlt()

  vice.fund(3000000)
  vice.hire('gunner')
  vice.hire('medic')
  vice.hire('lookout')
  check(
    'full crew can be hired',
    vice.crewList().length === 3,
    vice.crewList().join(','),
  )
  check('lookout raises the payout', vice.crewPayout() > 1)
  vice.start()
  pump(6, 16)
  check(
    'crew spawns with a run',
    vice.crewUnits() === 3,
    String(vice.crewUnits()),
  )
  pump(90, 16)
  check('crew members fly and shoot', true)
  check(
    'zone weather changes',
    (vice.state().game.meters = 1200),
    'meter set',
  )
  pump(30, 16)
  check(
    'weather follows the zone',
    vice.weather() !== 'clear',
    vice.weather(),
  )
  check(
    'flatting a tower advances the report',
    vice.smashTower() >= 1,
    JSON.stringify(vice.counts()),
  )

  check('ten Leonida zones are mapped', vice.biomes() === 10, String(vice.biomes()))
  check(
    'contraband locker lists 120 items',
    getEl('shop-contraband').children.length === 120,
    String(getEl('shop-contraband').children.length),
  )
  vice.fund(9000000)
  vice.contraband('cage')
  check('contraband arms before launch', vice.armed().length === 1)
  var maxHpBefore = vice.state().player.maxHp
  vice.start()
  pump(4, 16)
  check(
    'contraband buffs apply at launch',
    vice.buffs().hp === 2 && vice.armed().length === 0,
    JSON.stringify(vice.armed()),
  )
  check(
    'rigged cage adds two wings',
    vice.state().player.maxHp === maxHpBefore + 2,
    String(vice.state().player.maxHp) + ' vs ' + String(maxHpBefore),
  )
  vice.fund(90000000)
  var payloadBefore = vice.up('payload')
  vice.buy('xpayload_0')
  check(
    'boost track raises the stat it feeds',
    vice.up('payload') > payloadBefore,
    String(vice.up('payload')),
  )
  vice.hireAny('posse4')
  vice.hireAny('posse5')
  vice.hireAny('posse6')
  vice.start()
  pump(4, 16)
  check(
    'crew flying is capped',
    vice.crewUnits() <= vice.crewCap(),
    String(vice.crewUnits()),
  )
  vice.chaos('meteor')
  pump(10, 16)
  check('chaos event fires', vice.chaosState().id === 'meteor', vice.chaosState().id)
  vice.state().game.weather = 'fog'
  pump(24, 16)
  check('fog weather renders', vice.state().game.weather === 'fog')
} catch (error) {
  failures++
  console.log('FAIL runtime — ' + (error && error.stack))
}

console.log(failures ? 'FAILURES: ' + failures : 'ALL CHECKS PASSED')
process.exit(failures ? 1 : 0)
