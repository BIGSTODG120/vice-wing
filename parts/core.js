      (function () {
        'use strict'

        var canvas = document.getElementById('game')
        var ctx = canvas.getContext('2d', { alpha: false })
        var overlay = document.getElementById('overlay')
        var panels = {
          menu: document.getElementById('panel-menu'),
          over: document.getElementById('panel-over'),
          pause: document.getElementById('panel-pause'),
        }
        var shopEl = document.getElementById('shop')
        var shopBirds = document.getElementById('shop-birds')
        var shopUpgrades = document.getElementById('shop-upgrades')
        var shopCash = document.getElementById('shop-cash')
        var bestLabels = document.querySelectorAll('[data-best]')
        var menuBird = document.getElementById('menu-bird')
        var menuCash = document.getElementById('menu-cash')
        var finalScore = document.getElementById('final-score')
        var finalNote = document.getElementById('final-note')
        var overEyebrow = document.getElementById('over-eyebrow')
        var mugshotImg = document.getElementById('mugshot')
        var downloadShot = document.getElementById('download-shot')
        var sfxButton = document.getElementById('btn-sfx')
        var radioButton = document.getElementById('btn-radio')
        var crtButton = document.getElementById('btn-crt')
        var ultButton = document.getElementById('btn-ult')
        var playHint = document.getElementById('play-hint')
        var statusLine = document.getElementById('status')
        var startButton = document.getElementById('btn-start')
        var againButton = document.getElementById('btn-again')
        var resumeButton = document.getElementById('btn-resume')
        var shopOpenButton = document.getElementById('btn-shop')
        var shopOpenOverButton = document.getElementById('btn-shop-over')
        var shopCloseButton = document.getElementById('btn-shop-close')

        var TAU = Math.PI * 2
        var MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
        var reduced =
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches
        var DIVE_HOLD = 0.18
        var MAX_PARTICLES = 250

        function rand(a, b) {
          return a + Math.random() * (b - a)
        }
        function irand(a, b) {
          return Math.floor(rand(a, b + 1))
        }
        function pick(list) {
          return list[(Math.random() * list.length) | 0]
        }
        function clamp(v, a, b) {
          return v < a ? a : v > b ? b : v
        }
        function lerp(a, b, t) {
          return a + (b - a) * t
        }
        function money(n) {
          return '$' + Math.round(n).toLocaleString('en-US')
        }
        function store(key, value) {
          try {
            if (value === undefined) return window.localStorage.getItem(key)
            window.localStorage.setItem(key, value)
          } catch (error) {
            /* private mode still plays */
          }
        }
        function announce(text) {
          statusLine.textContent = text
        }

        var colorCache = {}
        function rgbOf(color) {
          var cached = colorCache[color]
          if (cached) return cached
          var out
          if (color.charAt(0) === 'r') {
            var parts = color.slice(color.indexOf('(') + 1, -1).split(',')
            out = {
              r: parseInt(parts[0], 10) || 0,
              g: parseInt(parts[1], 10) || 0,
              b: parseInt(parts[2], 10) || 0,
            }
          } else {
            var h = color.replace('#', '')
            if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
            var n = parseInt(h, 16)
            out = { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
          }
          colorCache[color] = out
          return out
        }
        function mix(a, b, t) {
          var A = rgbOf(a)
          var B = rgbOf(b)
          return (
            'rgb(' +
            Math.round(A.r + (B.r - A.r) * t) +
            ',' +
            Math.round(A.g + (B.g - A.g) * t) +
            ',' +
            Math.round(A.b + (B.b - A.b) * t) +
            ')'
          )
        }
        function rgba(hex, alpha) {
          var c = rgbOf(hex)
          return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + alpha + ')'
        }

        // ------------------------------------------------------------- content
        var BIRDS = {
          rico: {
            name: 'Rico the Pigeon',
            tag: 'All-rounder',
            blurb: 'Scarred brow, tiny gold chain, permanently furious.',
            ult: 'PIGEON SWARM',
            ultBlurb: 'Thirty kamikaze street pigeons obliterate the screen.',
            cost: 0,
            hp: 4,
            speed: 1,
            glow: '#ffd166',
            body: '#c9d4e8',
            art: 'pigeon',
            gender: 'M',
            ultKind: 'swarm',
            passive: 'balanced',
          },
          brenda: {
            name: 'Brenda the Flamingo',
            tag: 'Laser',
            blurb: 'Neon-pink feathers, oversized shades, stiletto beak.',
            ult: 'NEON EYE-BEAMS',
            ultBlurb: 'Twin magenta beams saw the skyline in half.',
            cost: 105000,
            hp: 3,
            speed: 1.12,
            glow: '#ff4fa3',
            body: '#ff8fc4',
            art: 'flamingo',
            gender: 'F',
            ultKind: 'beam',
            passive: 'magnet',
          },
          tank: {
            name: 'Tank the Pelican',
            tag: 'Juggernaut',
            blurb: 'Heavy bomber with a jaw pouch and a cigar stub.',
            ult: 'GULLET CANNON',
            ultBlurb: 'Swallows the barrage and spits back a plasma meatball.',
            cost: 320000,
            hp: 6,
            speed: 0.94,
            glow: '#ff2f92',
            body: '#ffd0e7',
            art: 'pelican',
            gender: 'M',
            ultKind: 'cannon',
            passive: 'highg',
          },
          zippy: {
            name: 'Zippy the Hummingbird',
            tag: 'Bullet-time',
            blurb: 'Hyper-caffeinated emerald speedster with a headband.',
            ult: 'HYPER-CAFFEINE',
            ultBlurb: 'World time crawls while Zippy turns into a lightning bolt.',
            cost: 790000,
            hp: 3,
            speed: 1.25,
            glow: '#9dff6b',
            body: '#3ee08a',
            art: 'hummingbird',
            gender: 'M',
            ultKind: 'slow',
            passive: 'lowg',
          },
          corvus: {
            name: 'Don Corvus the Raven',
            tag: 'Mafia',
            blurb: 'Pinstripe feathers, cybernetic monocle, briefcase full of cash.',
            ult: 'GOLDEN TOMMY-GUN',
            ultBlurb: 'Dual gold drums turn every wreck into triple cash.',
            cost: 1950000,
            hp: 4,
            speed: 1.05,
            glow: '#c8a2ff',
            body: '#2a2340',
            art: 'raven',
            gender: 'M',
            ultKind: 'gold',
            passive: 'rich',
          },
          wanda: {
            name: 'Wanda the Seagull',
            tag: 'Boardwalk',
            gender: 'F',
            blurb: 'Steals fries, smokes on the pier, fights tourists.',
            ult: 'BOARDWALK VACUUM',
            ultKind: 'tornado',
            ultBlurb: 'A salt-air cyclone drags the whole block out to sea.',
            cost: 240000,
            hp: 4,
            speed: 1.06,
            glow: '#7ef3ff',
            body: '#f4f8ff',
            art: 'generic',
            passive: 'glide',
            spec: { body: '#f7fbff', belly: '#cfe0f2', wing: '#9fb6cf', beak: '#ffd166', accent: '#7ef3ff', tail: 'fan', beakType: 'short', crest: false, shades: true, accessory: 'scarf' },
          },
          queenie: {
            name: 'Queenie the Swan',
            tag: 'Healer',
            gender: 'F',
            blurb: 'Owns the marina, the yacht club and the paramedics.',
            ult: 'PEARL ARMOR',
            ultKind: 'heal',
            ultBlurb: 'Wraps you in pearl plating and rebuilds every wing.',
            cost: 950000,
            hp: 5,
            speed: 1.02,
            glow: '#ffd6f0',
            body: '#ffffff',
            art: 'generic',
            passive: 'glide',
            spec: { body: '#ffffff', belly: '#f0dcf0', wing: '#e3c2dd', beak: '#ff8a3c', accent: '#ffd6f0', tail: 'fan', beakType: 'long', crest: false, shades: false, accessory: 'crown' },
          },
          roxy: {
            name: 'Roxy the Parrot',
            tag: 'Hype',
            gender: 'F',
            blurb: 'Club promoter with a mirror-ball habit and a loud beak.',
            ult: 'DISCO BARRAGE',
            ultKind: 'missiles',
            ultBlurb: 'Eighteen mirror-rockets strobe the skyline to dust.',
            cost: 1175000,
            hp: 4,
            speed: 1.14,
            glow: '#ff5fa8',
            body: '#39e08a',
            art: 'generic',
            passive: 'rage',
            spec: { body: '#39e08a', belly: '#ffe066', wing: '#1f9e63', beak: '#ff8a3c', accent: '#ff5fa8', tail: 'long', beakType: 'hook', crest: true, shades: true, accessory: 'headband' },
          },
          mabel: {
            name: 'Mabel the Owl',
            tag: 'Night shift',
            gender: 'F',
            blurb: 'Sees every ambush before dispatch does.',
            ult: 'SILENT WINGS',
            ultKind: 'emp',
            ultBlurb: 'Kills every round in the air and blacks out the chase.',
            cost: 2150000,
            hp: 4,
            speed: 0.98,
            glow: '#c8a2ff',
            body: '#8a6a4a',
            art: 'generic',
            passive: 'lowg',
            spec: { body: '#8a6a4a', belly: '#e8d8b8', wing: '#5a4230', beak: '#ffcf5e', accent: '#c8a2ff', tail: 'fan', beakType: 'hook', crest: true, shades: false, accessory: 'monocle' },
          },
          cleo: {
            name: 'Cleo the Crane',
            tag: 'Wrecker',
            gender: 'F',
            blurb: 'Construction heiress with a demolition permit she forged.',
            ult: 'CONCRETE DRILL',
            ultKind: 'drill',
            ultBlurb: 'A boring head chews a tunnel straight through downtown.',
            cost: 2450000,
            hp: 5,
            speed: 0.96,
            glow: '#ffd166',
            body: '#f2f6ff',
            art: 'generic',
            passive: 'glide',
            spec: { body: '#f2f6ff', belly: '#d8e4f2', wing: '#b8c8dc', beak: '#ffcf5e', accent: '#ff2f92', tail: 'fan', beakType: 'long', crest: true, shades: false, accessory: 'headband' },
          },
          trixie: {
            name: 'Trixie the Roadrunner',
            tag: 'Getaway',
            gender: 'F',
            blurb: 'Wheelwoman. Has never once been pulled over.',
            ult: 'DUST DEVIL',
            ultKind: 'missiles',
            ultBlurb: 'Lays a rocket trail the whole precinct chases into.',
            cost: 3100000,
            hp: 3,
            speed: 1.3,
            glow: '#9dff6b',
            body: '#c9a06a',
            art: 'generic',
            passive: 'dive',
            spec: { body: '#c9a06a', belly: '#f0e0c8', wing: '#8a6a44', beak: '#ffcf5e', accent: '#9dff6b', tail: 'long', beakType: 'long', crest: true, shades: false, accessory: 'headband' },
          },
          nessa: {
            name: 'Nessa the Nightingale',
            tag: 'Crooner',
            gender: 'F',
            blurb: 'Torch singer whose high notes crack concrete.',
            ult: 'FINAL ENCORE',
            ultKind: 'nuke',
            ultBlurb: 'One held note, then the block is gone.',
            cost: 3750000,
            hp: 4,
            speed: 1.04,
            glow: '#ff8a3c',
            body: '#a88a6a',
            art: 'generic',
            passive: 'rage',
            spec: { body: '#a88a6a', belly: '#f0e0c8', wing: '#6a5240', beak: '#ffcf5e', accent: '#ff8a3c', tail: 'long', beakType: 'short', crest: false, shades: false, accessory: 'scarf' },
          },
          pearl: {
            name: 'Pearl the Duck',
            tag: 'Matriarch',
            gender: 'F',
            blurb: 'Runs the canal crew and everyone in it.',
            ult: 'GULLET CANNON',
            ultKind: 'cannon',
            ultBlurb: 'Swallows the barrage and returns a plasma meatball.',
            cost: 4500000,
            hp: 6,
            speed: 0.98,
            glow: '#39e6ff',
            body: '#39b06a',
            art: 'generic',
            passive: 'rich',
            spec: { body: '#39b06a', belly: '#c8a06a', wing: '#2a7a4a', beak: '#ffd166', accent: '#39e6ff', tail: 'stub', beakType: 'short', crest: false, shades: false, accessory: 'chain' },
          },
          sable: {
            name: 'Sable the Crow',
            tag: 'Fence',
            gender: 'F',
            blurb: 'Launders the take before you land.',
            ult: 'BLACK LEDGER',
            ultKind: 'gold',
            ultBlurb: 'Every round is gold and every wreck pays triple.',
            cost: 9500000,
            hp: 4,
            speed: 1.12,
            glow: '#c8a2ff',
            body: '#1c1a26',
            art: 'generic',
            passive: 'rich',
            spec: { body: '#1c1a26', belly: '#3a3450', wing: '#0e0c16', beak: '#c8a2ff', accent: '#c8a2ff', tail: 'fan', beakType: 'hook', crest: false, shades: true, accessory: 'monocle' },
          },
          bruno: {
            name: 'Bruno the Buzzard',
            tag: 'Junkyard',
            gender: 'M',
            blurb: 'Runs the scrapyard and the crematorium next to it.',
            ult: 'SCRAP STORM',
            ultKind: 'nuke',
            ultBlurb: 'Drops a flaming crusher on the whole zip code.',
            cost: 5250000,
            hp: 6,
            speed: 0.92,
            glow: '#ff8a3c',
            body: '#8a6a52',
            art: 'generic',
            passive: 'highg',
            spec: { body: '#8a6a52', belly: '#c8b098', wing: '#5a4230', beak: '#ffcf5e', accent: '#ff8a3c', tail: 'fan', beakType: 'hook', crest: false, shades: false, accessory: 'chain' },
          },
          ace: {
            name: 'Ace the Falcon',
            tag: 'Intercepter',
            gender: 'M',
            blurb: 'Ex-air-force. Still has the keys to something.',
            ult: 'MISSILE LOCK',
            ultKind: 'missiles',
            ultBlurb: 'Locks every airborne unit and empties the rails.',
            cost: 6250000,
            hp: 4,
            speed: 1.24,
            glow: '#7ef3ff',
            body: '#6a7a8a',
            art: 'generic',
            passive: 'dive',
            spec: { body: '#6a7a8a', belly: '#e8f0f8', wing: '#3a4652', beak: '#ffcf5e', accent: '#7ef3ff', tail: 'long', beakType: 'hook', crest: false, shades: true, accessory: 'headband' },
          },
          otis: {
            name: 'Otis the Ostrich',
            tag: 'Ground pound',
            gender: 'M',
            blurb: 'Too heavy to fly, too angry to care.',
            ult: 'ASPHALT DRILL',
            ultKind: 'drill',
            ultBlurb: 'Buries a drill head under the street and tears it open.',
            cost: 7250000,
            hp: 7,
            speed: 0.88,
            glow: '#ffcf5e',
            body: '#b09aa8',
            art: 'generic',
            passive: 'highg',
            spec: { body: '#b09aa8', belly: '#f0e0e8', wing: '#8a7080', beak: '#ffd166', accent: '#ffcf5e', tail: 'fan', beakType: 'short', crest: false, shades: false, accessory: 'chain' },
          },
          gus: {
            name: 'Gus the Goose',
            tag: 'Brawler',
            gender: 'M',
            blurb: 'Has an opinion about everyone and a beak to share it.',
            ult: 'HONK SWARM',
            ultKind: 'swarm',
            ultBlurb: 'Thirty furious geese blot out the sun.',
            cost: 8250000,
            hp: 6,
            speed: 1.02,
            glow: '#ffd166',
            body: '#c8d4e2',
            art: 'generic',
            passive: 'rage',
            spec: { body: '#c8d4e2', belly: '#f4f8ff', wing: '#8a9aac', beak: '#ff8a3c', accent: '#ffd166', tail: 'stub', beakType: 'short', crest: false, shades: false, accessory: 'scarf' },
          },
          rex: {
            name: 'Rex the Eagle',
            tag: 'Patriot',
            gender: 'M',
            blurb: 'Calls airstrikes on the HOA that fined him.',
            ult: 'FREEDOM BEAMS',
            ultKind: 'beam',
            ultBlurb: 'Twin red-white beams carve a bald eagle silhouette.',
            cost: 11000000,
            hp: 5,
            speed: 1.08,
            glow: '#ff5a3c',
            body: '#6a4a2a',
            art: 'generic',
            passive: 'gun',
            spec: { body: '#6a4a2a', belly: '#f4f8ff', wing: '#3a2a1a', beak: '#ffd166', accent: '#ff5a3c', tail: 'fan', beakType: 'hook', crest: true, shades: false, accessory: 'none' },
          },
          gideon: {
            name: 'Gideon the Rooster',
            tag: 'Kingpin',
            gender: 'M',
            blurb: 'Runs the docks, the diner and most of the mayor.',
            ult: 'COOP CYCLONE',
            ultKind: 'tornado',
            ultBlurb: 'A feathered funnel lifts the block and drops it offshore.',
            cost: 13000000,
            hp: 6,
            speed: 1.06,
            glow: '#ff2f92',
            body: '#c05a3a',
            art: 'generic',
            passive: 'magnet',
            spec: { body: '#c05a3a', belly: '#ffd6a0', wing: '#8a3020', beak: '#ffd166', accent: '#ff2f92', tail: 'fan', beakType: 'short', crest: true, shades: true, accessory: 'crown' },
          },
        }

        var UPGRADES = {
          payload: {
            name: 'Dive-Bomb Payload',
            group: 'DIVE-BOMB PAYLOAD',
            blurb: 'Bigger craters and stranger explosives.',
            tiers: [
              'Hard-boiled egg',
              'Hot-sauce napalm',
              'Cluster-yolk bombs',
              'Seismic shockwave',
              'Mini-nuke ostrich egg',
            ],
            costs: [10500, 44000, 170000, 615000, 2200000],
          },
          thrusters: {
            name: 'Wing Thrusters',
            group: 'WING THRUSTERS',
            blurb: 'Faster recovery, hotter trails, harder flaps.',
            tiers: [
              'Natural feathers',
              'Bottlerocket boosters',
              'Nitro afterburner pipes',
              'Twin scramjet turbines',
              'Anti-gravity warp wings',
            ],
            costs: [9500, 37500, 150000, 550000, 2050000],
          },
          armor: {
            name: 'Armor Plating',
            group: 'ARMOR PLATING',
            blurb: 'More wings between you and the pavement.',
            tiers: [
              'Duct-taped cardboard',
              'Kevlar bird-vest',
              'Titanium riot helmet',
              'Reactive explosive armor',
              'Full mech-suit exoskeleton',
            ],
            costs: [13000, 55000, 205000, 750000, 2625000],
          },
          magnet: {
            name: 'Heist Magnet',
            group: 'HEIST MAGNET & LOOT',
            blurb: 'Cash comes to you, then brings friends.',
            tiers: [
              'Beak grab',
              'Static feather aura',
              'Industrial electromagnet',
              'Auto-siphon wingman',
              'Crypto-feather Midas touch',
            ],
            costs: [7500, 30000, 120000, 465000, 1725000],
          },
          rage: {
            name: 'Rage Meter',
            group: 'RAGE & COMBO',
            blurb: 'Fury arrives sooner and lingers longer.',
            tiers: [
              'Standard rage',
              'Hot-headed',
              'Unstoppable tantrum',
              'Chain-reaction master',
              'Perpetual apocalypse',
            ],
            costs: [16000, 65000, 230000, 850000, 2950000],
          },
          turrets: {
            name: 'Wingman Turrets',
            group: 'PASSIVE TURRETS',
            blurb: 'Shoulder-mounted friends that shoot first.',
            tiers: [
              'Shoulder pea-shooter',
              'Dual micro-uzis',
              'Homing bottle-rocket pod',
              'Shoulder railgun',
              'Orbital bird-satellite',
            ],
            costs: [20500, 80000, 290000, 1050000, 3700000],
          },
          heat: {
            name: 'Police Scanner',
            group: 'POLICE & PAPERWORK',
            blurb: 'Bribes and cooked books keep the wanted meter cool.',
            tiers: [
              'Cracked scanner app',
              'Bribe envelope',
              'Paid-off precinct captain',
              'City hall filing cabinet',
              'Governor on the payroll',
            ],
            costs: [17500, 70000, 250000, 925000, 3150000],
          },
          payout: {
            name: 'Laundry & Fencing',
            group: 'MONEY LAUNDERING',
            blurb: 'Better fences mean every wreck pays more.',
            tiers: [
              'Cash in a gym bag',
              'Front business receipts',
              'Offshore shell company',
              'Crypto-feather ledger',
              'Full cartel accounting',
            ],
            costs: [24000, 90000, 340000, 1250000, 4375000],
          },
          luck: {
            name: 'Contraband Luck',
            group: 'CONTRABAND LUCK',
            blurb: 'Loot crates arrive faster and carry better gear.',
            tiers: [
              'Lucky feather',
              'Loaded dice',
              'Smuggler contact',
              'Rigged customs office',
              'Midas of the marina',
            ],
            costs: [12500, 55000, 215000, 790000, 2750000],
          },
          clinic: {
            name: 'Black Clinic',
            group: 'BLACK CLINIC',
            blurb: 'An unlicensed vet patches torn wings mid-flight.',
            tiers: [
              'Duct-tape stitches',
              'Back-alley vet',
              'Mobile surgery van',
              'Illegal stem feathers',
              'Full avian rebuild',
            ],
            costs: [29000, 110000, 415000, 1500000, 5125000],
          },
          guns: {
            name: 'Gunsmith',
            group: 'BALLISTICS',
            blurb: 'Hotter rounds carve deeper and hit bosses harder.',
            tiers: ['Reloaded primers', 'Hollow-point beaks', 'Armor-piercing', 'Depleted quill', 'Railgun rounds'],
            costs: [35000, 130000, 475000, 1750000, 6000000],
          },
          shield: {
            name: 'Reactive Shield',
            group: 'DEFENSE SYSTEMS',
            blurb: 'Longer invulnerability and better round deflection.',
            tiers: ['Emergency blanket', 'Ceramic plate', 'Reactive panels', 'Ablative shell', 'Hard-light cage'],
            costs: [40000, 145000, 525000, 1900000, 6500000],
          },
          combo: {
            name: 'Hype Machine',
            group: 'COMBO & HYPE',
            blurb: 'Holds the chain longer and raises the ceiling.',
            tiers: ['Hype flyer', 'Block party', 'Radio shoutout', 'Viral clip', 'Citywide manhunt'],
            costs: [30000, 115000, 425000, 1550000, 5500000],
          },
          coin: {
            name: 'Coin Press',
            group: 'COIN PRESS',
            blurb: 'Every dropped coin is stamped with a bigger number.',
            tiers: ['Loose change', 'Rolled quarters', 'Counterfeit press', 'Offshore mint', 'Central bank job'],
            costs: [25000, 95000, 350000, 1300000, 4625000],
          },
          dive: {
            name: 'Dive Computer',
            group: 'DIVE COMPUTER',
            blurb: 'Heavier nose-dives and a much cleaner pull-out.',
            tiers: ['Sticky notes', 'Gyro assist', 'Fly-by-wire', 'Predictive vectoring', 'Quantum dive core'],
            costs: [37500, 140000, 490000, 1775000, 6250000],
          },
          boss: {
            name: 'Boss Killer',
            group: 'BOSS KILLER',
            blurb: 'Every hit on a zone boss lands harder.',
            tiers: ['Sharpened beak', 'Boss intel', 'Weak-point chart', 'Bunker buster', 'Anime finisher'],
            costs: [45000, 160000, 575000, 2050000, 7000000],
          },
          crate: {
            name: 'Crate Finder',
            group: 'CRATE FINDER',
            blurb: 'More weapon crates and much better loot inside.',
            tiers: ['Flyer on a pole', 'Scanner app', 'Docks manifest', 'Customs leak', 'Whole warehouse'],
            costs: [27500, 105000, 375000, 1400000, 5000000],
          },
          revive: {
            name: 'Second Wind',
            group: 'SECOND WIND',
            blurb: 'Once per run, a fatal hit is refused.',
            tiers: ['Adrenaline shot', 'Defibrillator', 'Trauma kit', 'Backup heart', 'Nine lives'],
            costs: [65000, 225000, 800000, 2750000, 8000000],
          },
          interest: {
            name: 'Interest Desk',
            group: 'INTEREST DESK',
            blurb: 'The bank pays a cut on top of every busted run.',
            tiers: ['Savings account', 'Loan shark', 'Shell company', 'Hedge fund', 'Central bank'],
            costs: [50000, 180000, 650000, 2250000, 7500000],
          },
          salvage: {
            name: 'Salvage Yard',
            group: 'SALVAGE YARD',
            blurb: 'Every barrel and wreck sells for scrap on top.',
            tiers: ['Scrap bin', 'Weigh station', 'Copper stripper', 'Chop line', 'Recycling empire'],
            costs: [32500, 120000, 440000, 1600000, 5625000],
          },
          chaos: {
            name: 'Chaos Dial',
            group: 'CHAOS DIAL',
            blurb: 'Crank the city chaos — more events, richer wrecks.',
            tiers: [
              'Static hiss',
              'Pirate radio',
              'Riot schedule',
              'Feral power grid',
              'Total collapse',
            ],
            costs: [60000, 220000, 800000, 2875000, 9000000],
          },
          zone: {
            name: 'Zone Charts',
            group: 'ZONE CHARTS',
            blurb: 'Fly deeper into Leonida and reach the far zones sooner.',
            tiers: [
              'Tourist map',
              'Smuggler charts',
              'Radar atlas',
              'Satellite uplink',
              'Leonida oracle',
            ],
            costs: [75000, 265000, 950000, 3375000, 10500000],
          },
          ammo: {
            name: 'Ammo Belt',
            group: 'BALLISTICS STORAGE',
            blurb: 'Belt-fed crates keep the minigun screaming longer.',
            tiers: [
              'Cardboard box',
              'Ammo can',
              'Belt-fed drum',
              'Bandolier rig',
              'Walking arsenal',
            ],
            costs: [50000, 190000, 700000, 2450000, 7600000],
          },
          aero: {
            name: 'Aerodynamics',
            group: 'AIRFRAME AERO',
            blurb: 'Wing warp and feather pitch give a harder flap.',
            tiers: [
              'Trim tabs',
              'Feather pitch',
              'Wing warp kit',
              'Boundary-layer cheat',
              'Physics violation',
            ],
            costs: [42000, 160000, 590000, 2100000, 6600000],
          },
          boom: {
            name: 'Demolition Permit',
            group: 'DEMOLITION PERMIT',
            blurb: 'Barrel chains jump further and hit far harder.',
            tiers: [
              'Fake permit',
              'Greased chain',
              'Pressure cooker',
              'Fuel-air mix',
              'Leonida protocol',
            ],
            costs: [58000, 215000, 790000, 2750000, 8600000],
          },
          afterburner: {
            name: 'Afterburner',
            group: 'AFTERBURNER',
            blurb: 'Raw thrust stacked on top of everything else you bolted on.',
            tiers: [
              'Shiny nozzle',
              'Duct fan',
              'Ramjet',
              'Plasma torch',
              'Contained star',
            ],
            costs: [64000, 240000, 880000, 3050000, 9500000],
          },
        }

        // Cheat codes are typed in the console (X) or the Black Market. Any
        // number of them can stay equipped and they toggle live during a run.
        var CHEATS = {
          godmode: {
            code: 'IDDQD',
            name: 'God Mode',
            desc: 'Wings never break. Ground still slaps, but never hurts.',
          },
          fury: {
            code: 'FURYBIRD',
            name: 'Infinite Rage',
            desc: 'Rage stays pinned at 100%, so the ultimate is always ready.',
          },
          cash: {
            code: 'LOADSOFCASH',
            name: 'Laundered Cash',
            desc: 'Every wreck, kill and boss pays double.',
          },
          nopolice: {
            code: 'NOPOLICE',
            name: 'Ghost Heat',
            desc: 'The wanted meter never climbs. No new heat units spawn.',
          },
          bigbird: {
            code: 'BIGBIRD',
            name: 'Big Crater',
            desc: 'Dive-bomb craters and blast radii are twice the size.',
          },
          moon: {
            code: 'MOONWALK',
            name: 'Moon Gravity',
            desc: 'Float like a paper bag through the skyline.',
          },
          bullet: {
            code: 'BULLETTIME',
            name: 'Bullet Time',
            desc: 'The world crawls at 30% speed while you fly normal.',
          },
          gunship: {
            code: 'GUNSHIP',
            name: 'Infinite Minigun',
            desc: 'The shoulder minigun never runs dry.',
          },
          glass: {
            code: 'GLASSBIRD',
            name: 'Glass Bird',
            desc: 'One wing only, but every wreck pays triple.',
          },
          tiny: {
            code: 'TINYBIRD',
            name: 'Tiny Bird',
            desc: 'A 65% hitbox that threads every gap.',
          },
          bigwings: {
            code: 'BIGWINGS',
            name: 'Big Wings',
            desc: 'Four extra wings bolted on mid-flight.',
          },
          rapid: {
            code: 'RAPIDFIRE',
            name: 'Rapid Fire',
            desc: 'Wingman turrets cycle three times faster.',
          },
          vacuum: {
            code: 'MAGNETISM',
            name: 'Magnetism',
            desc: 'Every coin on screen crawls into your beak.',
          },
          speed: {
            code: 'SPEEDDEMON',
            name: 'Speed Demon',
            desc: 'The city scrolls 40% faster for faster money.',
          },
          rainbow: {
            code: 'RAINBOW',
            name: 'Rainbow Wake',
            desc: 'A full-spectrum exhaust trail. Purely for the flex.',
          },
          laser: {
            code: 'LASEREYES',
            name: 'Laser Eyes',
            desc: 'Twin eye-beams fire on their own every half second.',
          },
          zerog: { code: 'ZEROG', name: 'Zero G', desc: 'Gravity barely exists.', mods: { gravity: 0.18 } },
          brick: { code: 'BRICKBIRD', name: 'Brick Bird', desc: 'Falls like a brick, pays 50% more.', mods: { gravity: 1.6, payout: 1.5 } },
          floaty: { code: 'FEATHERWEIGHT', name: 'Featherweight', desc: 'Soft, floaty gravity.', mods: { gravity: 0.62 } },
          overdrive: { code: 'OVERDRIVE', name: 'Overdrive', desc: '80% faster city, 40% more cash.', mods: { speed: 1.8, payout: 1.4 } },
          cruise: { code: 'SUNDAYDRIVE', name: 'Sunday Drive', desc: 'Slow city, richer wrecks.', mods: { speed: 0.62, payout: 1.3 } },
          trustfund: { code: 'TRUSTFUND', name: 'Trust Fund', desc: 'Five times the cash, double the heat.', mods: { payout: 5, heat: 2 } },
          pawnstar: { code: 'PAWNSTAR', name: 'Pawn Star', desc: 'Half pay, six extra wings.', mods: { payout: 0.5, wings: 6 } },
          bubble: { code: 'BUBBLEBIRD', name: 'Bubble Bird', desc: 'Invincible, but only half pay.', mods: { god: true, payout: 0.5 } },
          ironwings: { code: 'IRONWINGS', name: 'Iron Wings', desc: 'Eight extra wings, slower flight.', mods: { wings: 8, speed: 0.85 } },
          mouse: { code: 'MOUSEBIRD', name: 'Mouse Bird', desc: '45% hitbox, 30% more cash.', mods: { size: 0.45, payout: 1.3 } },
          giant: { code: 'BIGUNIT', name: 'Big Unit', desc: 'Huge bird, huge craters.', mods: { size: 1.9, crater: 1.6 } },
          nukebird: { code: 'NUKEBIRD', name: 'Nuke Bird', desc: 'Triple craters, slower city.', mods: { crater: 3, speed: 0.82 } },
          peashooter: { code: 'PEASHOOTER', name: 'Peashooter', desc: 'Slow turrets, 50% more pay.', mods: { turret: 2.5, payout: 1.5 } },
          gatling: { code: 'GATLING', name: 'Gatling', desc: 'Turrets at 40% cycle time.', mods: { turret: 0.4 } },
          deathray: { code: 'DEATHRAY', name: 'Death Ray', desc: 'Automatic eye-beams forever.', mods: { laser: true } },
          coinstorm: { code: 'COINSTORM', name: 'Coin Storm', desc: 'Coins are worth five times as much.', mods: { coin: 5 } },
          stormfront: { code: 'STORMFRONT', name: 'Stormfront', desc: 'Forces the electric storm.', mods: { weather: 'storm' } },
          monsoon: { code: 'MONSOON', name: 'Monsoon', desc: 'Forces neon rain.', mods: { weather: 'rain' } },
          ashes: { code: 'ASHES', name: 'Ashes', desc: 'Forces ember ash.', mods: { weather: 'ash' } },
          panicbutton: { code: 'PANICBUTTON', name: 'Panic Button', desc: 'Instant five-star lockdown.', mods: { stars: 5 } },
          cleanheat: { code: 'CLEANHEAT', name: 'Clean Heat', desc: 'No heat gain, 20% less pay.', mods: { heat: 0 } },
          heatwave: { code: 'HEATWAVE', name: 'Heatwave', desc: 'Double heat, double pay.', mods: { heat: 2.5, payout: 2 } },
          luckybird: { code: 'LUCKYBIRD', name: 'Lucky Bird', desc: 'Crates every few seconds.', mods: { crate: 0.4 } },
          unlucky: { code: 'UNLUCKY', name: 'Unlucky', desc: 'Rare crates, 80% more pay.', mods: { crate: 2.2, payout: 1.8 } },
          fragile: { code: 'FRAGILE', name: 'Fragile', desc: 'Two fewer wings, 2.5x pay.', mods: { wings: -2, payout: 2.5 } },
          ragemode: { code: 'RAGEMODE', name: 'Rage Mode', desc: 'Always full rage, 30% less pay.', mods: { rage: true, payout: 0.7 } },
          furywing: { code: 'FURYWING', name: 'Fury Wing', desc: 'Always full rage and fast turrets.', mods: { rage: true, turret: 0.5 } },
          gunwing: { code: 'GUNWING', name: 'Gun Wing', desc: 'Infinite minigun, 20% less pay.', mods: { gun: true, payout: 0.8 } },
          skyhigh: { code: 'SKYHIGH', name: 'Sky High', desc: 'Half gravity, 30% faster.', mods: { gravity: 0.48, speed: 1.3 } },
          lowrider: { code: 'LOWRIDER', name: 'Lowrider', desc: 'Slow crawl, bigger craters.', mods: { speed: 0.8, crater: 1.4 } },
          cashout: { code: 'CASHOUT', name: 'Cash Out', desc: 'Triple pay for one wing.', mods: { payout: 3, wings: -1 } },
          highroller: { code: 'HIGHROLLER', name: 'High Roller', desc: 'Quadruple pay and instant heat.', mods: { payout: 4, stars: 4 } },
          stealth: { code: 'STEALTH', name: 'Stealth', desc: 'No heat, slightly better pay.', mods: { heat: 0, payout: 1.1 } },
          nofly: { code: 'NOFLY', name: 'No-Fly Zone', desc: 'No new pursuit units, 40% less pay.', mods: { nothreats: true, payout: 0.6 } },
          cityhall: { code: 'CITYHALL', name: 'City Hall', desc: 'No pursuit, faster city.', mods: { nothreats: true, speed: 1.2 } },
          minitown: { code: 'MINITOWN', name: 'Mini Town', desc: 'Small bird, small craters, fast turrets.', mods: { size: 0.7, crater: 0.6, turret: 0.6 } },
          glowbird: { code: 'GLOWBIRD', name: 'Glow Bird', desc: 'Rainbow wake, 15% more pay.', mods: { rainbow: true, payout: 1.15 } },
          neonbird: { code: 'NEONBIRD', name: 'Neon Bird', desc: 'Rainbow wake at speed.', mods: { rainbow: true, speed: 1.2 } },
          zenmode: { code: 'ZENMODE', name: 'Zen Mode', desc: 'Slow world, 60% more pay.', mods: { slow: true, payout: 1.6 } },
          mayhem: { code: 'MAYHEM', name: 'Mayhem', desc: 'Fast, hot, huge and rich.', mods: { speed: 1.8, crater: 1.5, heat: 2, payout: 2.5 } },
          pinprick: { code: 'PINPRICK', name: 'Pinprick', desc: 'Tiny craters, 60% more pay.', mods: { crater: 0.4, payout: 1.6 } },
          anvil: { code: 'ANVIL', name: 'Anvil', desc: 'Double gravity, 80% more pay.', mods: { gravity: 2.2, payout: 1.8 } },
          metropolis: { code: 'METROPOLIS', name: 'Metropolis', desc: 'Faster city, constant crates.', mods: { speed: 1.15, crate: 0.6 } },
          tourist: { code: 'TOURIST', name: 'Tourist', desc: 'Slow cruise, rich coins.', mods: { speed: 0.7, coin: 2.5 } },
          fogbank: { code: 'FOGBANK', name: 'Fog Bank', desc: 'Forces the dock fog in every zone.', mods: { weather: 'fog' } },
          meteors: { code: 'METEOR', name: 'Meteor Magnet', desc: 'Chaos events arrive four times as often.', mods: { chaos: 4 } },
          calmskies: { code: 'CALMSKIES', name: 'Calm Skies', desc: 'No chaos at all, 30% more pay.', mods: { chaos: 0, payout: 1.3 } },
          doubleornothing: { code: 'DOUBLEORNOTHING', name: 'Double or Nothing', desc: 'Double pay for one less wing.', mods: { payout: 2, wings: -1 } },
          zonerush: { code: 'ZONERUSH', name: 'Zone Rush', desc: 'Zones arrive twice as fast.', mods: { advance: 2 } },
          bountyboard: { code: 'BOUNTY', name: 'Bounty Board', desc: 'More pay, much more heat.', mods: { payout: 1.6, heat: 1.6 } },
          cratefestival: { code: 'CRATEFEST', name: 'Crate Festival', desc: 'Loot crates rain down.', mods: { crate: 0.35 } },
          sunsetrush: { code: 'SUNSETRUSH', name: 'Sunset Rush', desc: 'Faster city, bigger payouts.', mods: { speed: 1.25, payout: 1.5 } },
          ironclad: { code: 'IRONCLAD', name: 'Ironclad', desc: 'Invincible, slow, and paid badly.', mods: { god: true, speed: 0.7, payout: 0.8 } },
          glasscannon: { code: 'GLASSCANNON', name: 'Glass Cannon', desc: 'Two wings, huge craters, big money.', mods: { wings: -2, crater: 2.2, payout: 2.2 } },
          featherstorm: { code: 'FEATHERSTORM', name: 'Featherstorm', desc: 'Quadruple coins at speed.', mods: { coin: 4, speed: 1.1 } },
          midnightrun: { code: 'MIDNIGHTRUN', name: 'Midnight Run', desc: 'Electric storm, half the heat, more pay.', mods: { weather: 'storm', heat: 0.5, payout: 1.7 } },
        }

        var CHEAT_ORDER = [
          'godmode',
          'fury',
          'cash',
          'nopolice',
          'bigbird',
          'moon',
          'bullet',
          'gunship',
          'glass',
          'tiny',
          'bigwings',
          'rapid',
          'vacuum',
          'speed',
          'rainbow',
          'laser',
          'zerog',
          'brick',
          'floaty',
          'overdrive',
          'cruise',
          'trustfund',
          'pawnstar',
          'bubble',
          'ironwings',
          'mouse',
          'giant',
          'nukebird',
          'peashooter',
          'gatling',
          'deathray',
          'coinstorm',
          'stormfront',
          'monsoon',
          'ashes',
          'panicbutton',
          'cleanheat',
          'heatwave',
          'luckybird',
          'unlucky',
          'fragile',
          'ragemode',
          'furywing',
          'gunwing',
          'skyhigh',
          'lowrider',
          'cashout',
          'highroller',
          'stealth',
          'nofly',
          'cityhall',
          'minitown',
          'glowbird',
          'neonbird',
          'zenmode',
          'mayhem',
          'pinprick',
          'anvil',
          'metropolis',
          'tourist',
          'fogbank',
          'meteors',
          'calmskies',
          'doubleornothing',
          'zonerush',
          'bountyboard',
          'cratefestival',
          'sunsetrush',
          'ironclad',
          'glasscannon',
          'featherstorm',
          'midnightrun',
        ]

        // Hired wingmen fly with you for the whole run. Multiple crew stack.
        var CREW = {
          gunner: {
            name: 'Mack the Magpie',
            role: 'Gunner',
            blurb: 'Rides your wing with twin uzis and a bad attitude.',
            cost: 465000,
            color: '#9ecbff',
            accent: '#39e6ff',
          },
          medic: {
            name: 'Sister Sparrow',
            role: 'Medic',
            blurb: 'Patches torn wings mid-air with dental floss.',
            cost: 850000,
            color: '#ffd6a0',
            accent: '#ffb020',
          },
          lookout: {
            name: 'Echo the Owl',
            role: 'Lookout',
            blurb: 'Spots the ambush and fences the loot for +15% cash.',
            cost: 1300000,
            color: '#d8c6ff',
            accent: '#c8a2ff',
          },
        }

        var CREW_ORDER = ['gunner', 'medic', 'lookout']

        // Medals progress from lifetime counters. The board is deliberately
        // long-tail so a save keeps giving you reasons to fly.
        var MEDALS = [
          { id: 'first', name: 'First Busted', desc: 'Finish a single run.', stat: 'runs', goal: 1 },
          { id: 'career', name: 'Career Criminal', desc: 'Finish 10 runs.', stat: 'runs', goal: 10 },
          { id: 'menace', name: 'Public Menace', desc: 'Finish 50 runs.', stat: 'runs', goal: 50 },
          { id: 'six', name: 'Six Figures', desc: 'Bank $100,000 lifetime.', stat: 'cash', goal: 100000 },
          { id: 'seven', name: 'Seven Figures', desc: 'Bank $1,000,000 lifetime.', stat: 'cash', goal: 1000000 },
          { id: 'laundry', name: 'Laundromat Legend', desc: 'Bank $10,000,000 lifetime.', stat: 'cash', goal: 10000000 },
          { id: 'tower50', name: 'Tower Crasher', desc: 'Flatten 50 towers.', stat: 'towers', goal: 50 },
          { id: 'tower500', name: 'Skyline Eraser', desc: 'Flatten 500 towers.', stat: 'towers', goal: 500 },
          { id: 'tower2500', name: 'Urban Renewal', desc: 'Flatten 2,500 towers.', stat: 'towers', goal: 2500 },
          { id: 'barrel100', name: 'Chain Reaction', desc: 'Detonate 100 barrels.', stat: 'barrels', goal: 100 },
          { id: 'barrel1000', name: 'Firebug', desc: 'Detonate 1,000 barrels.', stat: 'barrels', goal: 1000 },
          { id: 'kill100', name: 'Air Traffic Control', desc: 'Down 100 pursuit units.', stat: 'kills', goal: 100 },
          { id: 'kill1000', name: 'No-Fly Zone', desc: 'Down 1,000 pursuit units.', stat: 'kills', goal: 1000 },
          { id: 'boss4', name: 'Boss Hunter', desc: 'Destroy 4 zone bosses.', stat: 'bosses', goal: 4 },
          { id: 'boss40', name: 'Kingpin', desc: 'Destroy 40 zone bosses.', stat: 'bosses', goal: 40 },
          { id: 'ult25', name: 'Rage Quit', desc: 'Fire 25 ultimates.', stat: 'ults', goal: 25 },
          { id: 'combo20', name: 'Combo Royalty', desc: 'Reach a 20x destruction chain.', stat: 'bestCombo', goal: 20 },
          { id: 'distance', name: 'Long Haul', desc: 'Fly 5,000 m in one run.', stat: 'bestDistance', goal: 5000 },
          { id: 'wanted', name: 'Most Wanted', desc: 'Reach a five-star wanted level.', stat: 'bestStars', goal: 5 },
          { id: 'posse', name: 'Full Posse', desc: 'Hire all three crew members.', stat: 'crew', goal: 3 },
          { id: 'zone5', name: 'Deep Leonida', desc: 'Reach zone 5 in one run.', stat: 'bestZone', goal: 5 },
          { id: 'zone10', name: 'End of the Map', desc: 'Reach zone 10 in one run.', stat: 'bestZone', goal: 10 },
          { id: 'chaos25', name: 'Agent of Chaos', desc: 'Trigger 25 chaos events.', stat: 'chaos', goal: 25 },
          { id: 'chaos250', name: 'City Wrecker', desc: 'Trigger 250 chaos events.', stat: 'chaos', goal: 250 },
          { id: 'ult100', name: 'Ultimate Menace', desc: 'Fire 100 ultimates.', stat: 'ults', goal: 100 },
          { id: 'distance10k', name: 'Sky Marathon', desc: 'Fly 10,000 m in one run.', stat: 'bestDistance', goal: 10000 },
        ]

        var STORE_KEY = 'vice-wing-profile'

        function loadProfile() {
          var base = {
            cash: 0,
            best: 0,
            birds: ['rico'],
            bird: 'rico',
            shop: {
              payload: 0,
              thrusters: 0,
              armor: 0,
              magnet: 0,
              rage: 0,
              turrets: 0,
              heat: 0,
              payout: 0,
              luck: 0,
              clinic: 0,
              guns: 0,
              shield: 0,
              combo: 0,
              coin: 0,
              dive: 0,
              boss: 0,
              crate: 0,
              revive: 0,
              interest: 0,
              salvage: 0,
              chaos: 0,
              zone: 0,
              ammo: 0,
              aero: 0,
              boom: 0,
              afterburner: 0,
            },
            cheats: [],
            contraband: [],
            crew: [],
            medals: [],
            lifetime: {
              runs: 0,
              cash: 0,
              towers: 0,
              barrels: 0,
              kills: 0,
              bosses: 0,
              ults: 0,
              bestCombo: 0,
              bestDistance: 0,
              bestStars: 0,
              bestRunCash: 0,
              bestZone: 0,
              chaos: 0,
            },
            scores: [],
            crt: true,
            sound: true,
            station: 0,
          }
          var raw = null
          try {
            raw = JSON.parse(store(STORE_KEY) || 'null')
          } catch (error) {
            raw = null
          }
          if (!raw || typeof raw !== 'object') return base
          if (typeof raw.cash === 'number' && isFinite(raw.cash))
            base.cash = Math.max(0, Math.round(raw.cash))
          if (typeof raw.best === 'number' && isFinite(raw.best))
            base.best = Math.max(0, Math.round(raw.best))
          var legacyBird = {
            pelican: 'tank',
            flamingo: 'brenda',
            heron: 'zippy',
            toucan: 'corvus',
          }
          if (Array.isArray(raw.birds))
            base.birds = raw.birds
              .filter(function (key) {
                return typeof key === 'string'
              })
              .map(function (key) {
                return legacyBird[key] || key
              })
              .filter(function (key) {
                return !!BIRDS[key]
              })
          if (base.birds.indexOf('rico') < 0) base.birds.unshift('rico')
          var savedBird = legacyBird[raw.bird] || raw.bird
          if (BIRDS[savedBird] && base.birds.indexOf(savedBird) >= 0)
            base.bird = savedBird
          if (raw.shop && typeof raw.shop === 'object') {
            var legacy = {
              beak: 'payload',
              napalm: 'payload',
              kevlar: 'armor',
              nitro: 'thrusters',
            }
            for (var oldKey in raw.shop) {
              var key = legacy[oldKey] || oldKey
              if (!UPGRADES[key]) continue
              var value = raw.shop[oldKey]
              if (typeof value === 'number' && value >= 0)
                base.shop[key] = Math.max(
                  base.shop[key],
                  Math.min(UPGRADES[key].costs.length, Math.floor(value)),
                )
            }
          }
          if (Array.isArray(raw.scores))
            base.scores = raw.scores
              .filter(function (row) {
                return row && typeof row.score === 'number'
              })
              .slice(0, 5)
              .map(function (row) {
                return {
                  score: Math.round(row.score),
                  stars: clamp(Math.round(row.stars) || 0, 0, 5),
                  bird: BIRDS[row.bird] ? row.bird : 'rico',
                  date: typeof row.date === 'string' ? row.date : '',
                }
              })
          if (Array.isArray(raw.crew))
            base.crew = raw.crew.filter(function (id) {
              return typeof id === 'string' && !!CREW[id]
            })
          if (Array.isArray(raw.medals))
            base.medals = raw.medals.filter(function (id) {
              return typeof id === 'string'
            })
          if (raw.lifetime && typeof raw.lifetime === 'object')
            for (var stat in base.lifetime)
              if (typeof raw.lifetime[stat] === 'number' && isFinite(raw.lifetime[stat]))
                base.lifetime[stat] = Math.max(0, Math.round(raw.lifetime[stat]))
          if (Array.isArray(raw.cheats))
            base.cheats = raw.cheats.filter(function (id) {
              return typeof id === 'string' && !!CHEATS[id]
            })
          if (Array.isArray(raw.contraband))
            base.contraband = raw.contraband
              .filter(function (id) {
                return typeof id === 'string'
              })
              .slice(0, 200)
          if (typeof raw.crt === 'boolean') base.crt = raw.crt
          if (typeof raw.sound === 'boolean') base.sound = raw.sound
          if (
            typeof raw.station === 'number' &&
            raw.station >= 0 &&
            raw.station < 3
          )
            base.station = Math.floor(raw.station)
          return base
        }

        var profile = loadProfile()

        function saveProfile() {
          store(STORE_KEY, JSON.stringify(profile))
        }
        function currentBird() {
          return BIRDS[profile.bird] || BIRDS.rico
        }

        // Boost tracks (late-game chop-shop lines) feed existing stats instead
        // of inventing a formula each, so every purchase changes the game.
        var boostMap = {}
        function recomputeBoosts() {
          boostMap = {}
          for (var id in UPGRADES) {
            var def = UPGRADES[id]
            if (!def || !def.boosts) continue
            var lvl = profile.shop[id] || 0
            if (!lvl) continue
            boostMap[def.boosts] =
              (boostMap[def.boosts] || 0) + lvl * (def.boost || 0.5)
          }
        }

        function up(key) {
          return (profile.shop[key] || 0) + (boostMap[key] || 0)
        }

        // -------------------------------------------------------------- audio
        var Sfx = {
          ctx: null,
          master: null,
          noise: null,
          enabled: profile.sound,
          ensure: function () {
            if (!this.enabled) return null
            if (!this.ctx) {
              var AC = window.AudioContext || window.webkitAudioContext
              if (!AC) return null
              this.ctx = new AC()
              this.master = this.ctx.createGain()
              this.master.gain.value = 0.5
              this.master.connect(this.ctx.destination)
              var length = Math.floor(this.ctx.sampleRate * 0.7)
              var buffer = this.ctx.createBuffer(
                1,
                length,
                this.ctx.sampleRate,
              )
              var data = buffer.getChannelData(0)
              for (var i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
              this.noise = buffer
            }
            if (this.ctx.state === 'suspended') this.ctx.resume()
            return this.ctx
          },
          tone: function (from, to, duration, type, gain, delay) {
            var c = this.ensure()
            if (!c) return
            var start = c.currentTime + (delay || 0)
            var osc = c.createOscillator()
            var amp = c.createGain()
            osc.type = type || 'sine'
            osc.frequency.setValueAtTime(Math.max(20, from), start)
            osc.frequency.exponentialRampToValueAtTime(
              Math.max(20, to),
              start + duration,
            )
            amp.gain.setValueAtTime(0.0001, start)
            amp.gain.exponentialRampToValueAtTime(gain, start + 0.012)
            amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)
            osc.connect(amp)
            amp.connect(this.master)
            osc.start(start)
            osc.stop(start + duration + 0.03)
          },
          hiss: function (duration, gain, frequency, mode, delay) {
            var c = this.ensure()
            if (!c) return
            var start = c.currentTime + (delay || 0)
            var source = c.createBufferSource()
            source.buffer = this.noise
            var filter = c.createBiquadFilter()
            filter.type = mode || 'bandpass'
            filter.frequency.value = frequency
            filter.Q.value = 0.9
            var amp = c.createGain()
            amp.gain.setValueAtTime(gain, start)
            amp.gain.exponentialRampToValueAtTime(0.0001, start + duration)
            source.connect(filter)
            filter.connect(amp)
            amp.connect(this.master)
            source.start(start)
            source.stop(start + duration)
          },
          flap: function () {
            this.tone(320, 560, 0.09, 'triangle', 0.06)
          },
          dive: function () {
            this.hiss(0.35, 0.09, 900, 'lowpass')
            this.tone(240, 80, 0.3, 'sine', 0.05)
          },
          glass: function () {
            this.hiss(0.3, 0.13, 3800, 'highpass')
            this.tone(2100, 3200, 0.14, 'sine', 0.028)
            this.tone(1400, 900, 0.2, 'triangle', 0.026, 0.04)
          },
          crash: function () {
            this.hiss(0.25, 0.12, 700, 'lowpass')
            this.tone(160, 60, 0.2, 'square', 0.045)
          },
          boom: function () {
            this.hiss(0.6, 0.24, 420, 'lowpass')
            this.tone(120, 32, 0.65, 'sine', 0.21)
            this.tone(70, 28, 0.8, 'triangle', 0.13, 0.05)
          },
          bigBoom: function () {
            this.hiss(0.9, 0.3, 300, 'lowpass')
            this.tone(90, 24, 1.1, 'sine', 0.26)
            this.tone(52, 20, 1.2, 'triangle', 0.16, 0.04)
          },
          pickup: function () {
            this.tone(660, 660, 0.09, 'square', 0.05)
            this.tone(880, 880, 0.09, 'square', 0.05, 0.08)
            this.tone(1320, 1320, 0.14, 'square', 0.045, 0.16)
          },
          coin: function () {
            this.tone(1180, 1760, 0.08, 'square', 0.035)
          },
          hurt: function () {
            this.tone(260, 70, 0.28, 'sawtooth', 0.1)
          },
          missile: function () {
            this.tone(420, 1200, 0.22, 'sawtooth', 0.04)
          },
          donut: function () {
            this.tone(700, 300, 0.12, 'triangle', 0.03)
          },
          laser: function () {
            this.tone(1600, 220, 0.28, 'square', 0.055)
            this.hiss(0.2, 0.06, 2400, 'highpass')
          },
          screech: function () {
            this.tone(1500, 220, 0.55, 'sawtooth', 0.075)
            this.tone(900, 140, 0.5, 'square', 0.045, 0.05)
          },
          emp: function () {
            this.tone(90, 40, 0.5, 'sine', 0.16)
            this.hiss(0.4, 0.08, 1800, 'highpass')
          },
          siren: function () {
            this.tone(680, 980, 0.32, 'square', 0.05)
            this.tone(980, 680, 0.32, 'square', 0.05, 0.32)
          },
          radio: function () {
            this.hiss(0.14, 0.05, 2200, 'bandpass')
            this.tone(880, 1320, 0.12, 'triangle', 0.03)
          },
          busted: function () {
            this.tone(320, 40, 0.9, 'square', 0.1)
            this.hiss(0.7, 0.14, 300, 'lowpass', 0.05)
          },
          medal: function () {
            this.tone(660, 990, 0.18, 'triangle', 0.06)
            this.tone(990, 1320, 0.18, 'triangle', 0.055, 0.14)
            this.tone(1320, 1980, 0.3, 'triangle', 0.05, 0.28)
          },
          hire: function () {
            this.tone(320, 220, 0.16, 'square', 0.05)
            this.tone(480, 640, 0.22, 'triangle', 0.045, 0.1)
          },
          cheat: function (on) {
            this.tone(on ? 620 : 420, on ? 1480 : 220, 0.16, 'square', 0.05)
            this.tone(on ? 990 : 330, on ? 1980 : 160, 0.1, 'triangle', 0.03, 0.09)
          },
          ultimate: function () {
            this.tone(180, 1500, 0.55, 'sawtooth', 0.07)
            this.tone(90, 900, 0.6, 'square', 0.05, 0.05)
            this.hiss(0.55, 0.1, 1400, 'highpass')
          },
          nuke: function () {
            this.hiss(1.1, 0.32, 260, 'lowpass')
            this.tone(70, 18, 1.4, 'sine', 0.3)
            this.tone(140, 40, 0.7, 'sawtooth', 0.12, 0.05)
          },
          cork: function () {
            this.tone(520, 180, 0.12, 'triangle', 0.05)
            this.hiss(0.1, 0.05, 1200, 'bandpass')
          },
          jet: function () {
            this.hiss(0.7, 0.12, 900, 'highpass')
            this.tone(900, 160, 0.7, 'sawtooth', 0.05)
          },
        }

        // --------------------------------------------------------- radio 3ch
        var STATIONS = [
          {
            name: 'WAVE 106',
            short: 'WAVE 106',
            bpm: 104,
            root: 110,
            scale: [0, 3, 5, 7, 10],
            lead: 'triangle',
          },
          {
            name: 'FM 88 SUNSET',
            short: 'FM 88.5',
            bpm: 88,
            root: 98,
            scale: [0, 2, 3, 7, 8],
            lead: 'square',
          },
          {
            name: 'UNDERTOW 12',
            short: 'AM 12',
            bpm: 120,
            root: 82.4,
            scale: [0, 1, 5, 6, 8],
            lead: 'sawtooth',
          },
        ]

        var Radio = {
          index: profile.station % STATIONS.length,
          ctx: null,
          bus: null,
          timer: 0,
          step: 0,
          next: 0,
          playing: false,
          cooldown: 0,
          intensity: 1,
          ensure: function () {
            var c = Sfx.ensure()
            if (!c) return null
            this.ctx = c
            if (!this.bus) {
              this.bus = c.createGain()
              this.bus.gain.value = 0
              this.bus.connect(Sfx.master)
            }
            return c
          },
          start: function () {
            var c = this.ensure()
            if (!c || this.playing) return
            this.playing = true
            this.step = 0
            this.next = c.currentTime + 0.08
            this.bus.gain.cancelScheduledValues(c.currentTime)
            this.bus.gain.setValueAtTime(0.0001, c.currentTime)
            this.bus.gain.linearRampToValueAtTime(0.16, c.currentTime + 1)
            if (!this.timer)
              this.timer = window.setInterval(this.tick.bind(this), 60)
          },
          stop: function () {
            if (this.timer) {
              window.clearInterval(this.timer)
              this.timer = 0
            }
            this.playing = false
            if (this.bus && this.ctx) {
              try {
                this.bus.gain.cancelScheduledValues(this.ctx.currentTime)
                this.bus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1)
              } catch (error) {
                /* audio graph can be closed */
              }
            }
          },
          station: function () {
            return STATIONS[this.index]
          },
          tick: function () {
            var c = this.ctx
            if (!c || !this.playing) return
            var st = this.station()
            var stepDur = 60 / st.bpm / 2
            var guard = 0
            while (this.next < c.currentTime + 0.3 && guard < 32) {
              this.play(this.step, this.next, st)
              this.step++
              this.next += stepDur
              guard++
            }
          },
          play: function (step, when, st) {
            var bar = step % 32
            var s16 = step % 16
            var layer = this.intensity
            // Layer 1: Miami bassline, always present.
            if (s16 % 4 === 0) this.note(st.root, when, 0.22, 'sawtooth', 0.085)
            if (s16 === 6 || s16 === 14)
              this.note(st.root * 1.5, when, 0.16, 'sawtooth', 0.05)
            if (s16 === 0 || s16 === 8) this.kick(when)
            // Layer 2: gated snare and synth arpeggio at two stars.
            if (layer >= 2) {
              if (s16 % 2 === 1) this.noise(when, 0.03, 0.026)
              if (s16 % 2 === 0) {
                var degree = st.scale[(step * 3 + bar) % st.scale.length]
                this.note(
                  st.root * 4 * Math.pow(2, degree / 12),
                  when,
                  0.18,
                  st.lead,
                  0.03,
                )
              }
            }
            // Layer 3: screaming lead riff and sax-ish stabs at three stars.
            if (layer >= 3 && s16 === 12)
              this.note(
                st.root * 6 * Math.pow(2, st.scale[(step + 2) % 5] / 12),
                when,
                0.3,
                'sawtooth',
                0.032,
              )
            if (layer >= 3 && bar === 16) this.note(st.root * 5, when, 0.5, 'square', 0.028)
            // Layer 4: cyber-metal double kick plus police siren at five stars.
            if (layer >= 4) {
              if (s16 === 4 || s16 === 12) this.kick(when)
              if (step % 8 === 7) this.note(880, when, 0.16, 'square', 0.026)
              if (step % 32 === 0) this.note(st.root * 2, when, 1.7, 'sine', 0.03)
            }
          },
          note: function (freq, when, duration, type, gain) {
            var c = this.ctx
            if (!c) return
            var osc = c.createOscillator()
            var amp = c.createGain()
            osc.type = type
            osc.frequency.setValueAtTime(freq, when)
            amp.gain.setValueAtTime(0.0001, when)
            amp.gain.exponentialRampToValueAtTime(gain, when + 0.01)
            amp.gain.exponentialRampToValueAtTime(0.0001, when + duration)
            osc.connect(amp)
            amp.connect(this.bus)
            osc.start(when)
            osc.stop(when + duration + 0.02)
          },
          noise: function (when, duration, gain) {
            var c = this.ctx
            if (!c || !Sfx.noise) return
            var src = c.createBufferSource()
            src.buffer = Sfx.noise
            var filter = c.createBiquadFilter()
            filter.type = 'highpass'
            filter.frequency.value = 6500
            var amp = c.createGain()
            amp.gain.setValueAtTime(gain, when)
            amp.gain.exponentialRampToValueAtTime(0.0001, when + duration)
            src.connect(filter)
            filter.connect(amp)
            amp.connect(this.bus)
            src.start(when)
            src.stop(when + duration)
          },
          kick: function (when) {
            var c = this.ctx
            if (!c) return
            var osc = c.createOscillator()
            var amp = c.createGain()
            osc.frequency.setValueAtTime(130, when)
            osc.frequency.exponentialRampToValueAtTime(44, when + 0.14)
            amp.gain.setValueAtTime(0.18, when)
            amp.gain.exponentialRampToValueAtTime(0.0001, when + 0.16)
            osc.connect(amp)
            amp.connect(this.bus)
            osc.start(when)
            osc.stop(when + 0.18)
          },
          cycle: function (auto) {
            this.index = (this.index + 1) % STATIONS.length
            profile.station = this.index
            saveProfile()
            this.step = 0
            if (this.playing && this.ctx)
              this.next = this.ctx.currentTime + 0.05
            updateAudioUI()
            Sfx.radio()
            announce('Radio station ' + STATIONS[this.index].name)
            if (auto)
              spawnPopup(
                view.w * 0.5,
                view.h * 0.18,
                STATIONS[this.index].name,
                '#7ef3ff',
              )
          },
        }

        // -------------------------------------------------------------- biomes
        var BIOMES = [
          {
            name: 'OCEAN DRIVE',
            sky: ['#160426', '#3d0a54', '#8c1a63', '#e04b57', '#ff9a4d'],
            sun: ['#ffe98a', '#ff9a3c', '#ff2f92'],
            neon: '#ff2f92',
            accent: '#39e6ff',
            road: '#0a0316',
            fog: '#ff7ab8',
            fogAlpha: 0.1,
            structure: {
              towerBody: '#3a2166',
              towerEdge: '#ff5cb4',
              towerWindow: '#7ef3ff',
              shackBody: '#7d4830',
              shackRoof: '#9a6335',
              shackGlow: '#ffb020',
              signBody: '#5a1370',
              signEdge: '#5ef0ff',
            },
            city: [
              { body: '#2c1149', edge: '#3b1a5e', window: '#6a3a9c', chance: 0.1 },
              { body: '#210c3a', edge: '#2f1450', window: '#8a3fb0', chance: 0.14 },
              { body: '#150727', edge: '#251041', window: '#ff5fae', chance: 0.17 },
            ],
            mix: { tower: 0.26, sign: 0.16, shack: 0.14, palm: 0.2, barrel: 0.24 },
          },
          {
            name: 'STARFISH ISLAND',
            sky: ['#0b1230', '#3a2350', '#a3504a', '#ffb45e', '#ffe9a8'],
            sun: ['#fff6c8', '#ffc45e', '#ff7a3c'],
            neon: '#ffc24b',
            accent: '#57f0c0',
            road: '#100a12',
            fog: '#ffc56e',
            fogAlpha: 0.08,
            structure: {
              towerBody: '#6b4e35',
              towerEdge: '#ffd27a',
              towerWindow: '#ffe9a8',
              shackBody: '#8a6a44',
              shackRoof: '#caa05e',
              shackGlow: '#ffd27a',
              signBody: '#5a3a22',
              signEdge: '#57f0c0',
            },
            city: [
              { body: '#2a2340', edge: '#3c3155', window: '#6d5a8a', chance: 0.09 },
              { body: '#3a2a33', edge: '#513a44', window: '#c58a5e', chance: 0.12 },
              { body: '#241a26', edge: '#3a2a30', window: '#ffd27a', chance: 0.16 },
            ],
            mix: { tower: 0.18, sign: 0.16, shack: 0.3, palm: 0.24, barrel: 0.12 },
          },
          {
            name: 'LEONIDA SWAMPS',
            sky: ['#06120c', '#123322', '#2f5a33', '#8a8f3a', '#c8b45a'],
            sun: ['#e7f0a0', '#b8c45a', '#6f8a3a'],
            neon: '#9dff6b',
            accent: '#ffcf5e',
            road: '#050d08',
            fog: '#9dff6b',
            fogAlpha: 0.12,
            structure: {
              towerBody: '#2b4a38',
              towerEdge: '#9dff6b',
              towerWindow: '#d8ff9a',
              shackBody: '#5a4a2c',
              shackRoof: '#7a6a34',
              shackGlow: '#ffcf5e',
              signBody: '#243a22',
              signEdge: '#9dff6b',
            },
            city: [
              { body: '#0e2018', edge: '#17301f', window: '#3a6a3a', chance: 0.08 },
              { body: '#14281c', edge: '#1d3a24', window: '#5a8a3a', chance: 0.1 },
              { body: '#0c1a12', edge: '#19301c', window: '#9dff6b', chance: 0.13 },
            ],
            mix: { tower: 0.12, sign: 0.12, shack: 0.34, palm: 0.2, barrel: 0.22 },
          },
          {
            name: 'DOWNTOWN',
            sky: ['#04061c', '#121334', '#3a1a5c', '#7a2a6a', '#c04a7a'],
            sun: ['#ffd6f0', '#ff6ec7', '#7a3cff'],
            neon: '#ff2f92',
            accent: '#7ef3ff',
            road: '#05040f',
            fog: '#7ef3ff',
            fogAlpha: 0.08,
            structure: {
              towerBody: '#1d2748',
              towerEdge: '#7ef3ff',
              towerWindow: '#bff6ff',
              shackBody: '#3a3f52',
              shackRoof: '#4d5368',
              shackGlow: '#7ef3ff',
              signBody: '#241a44',
              signEdge: '#ff5cb4',
            },
            city: [
              { body: '#0b0f24', edge: '#151a36', window: '#3a4a8a', chance: 0.1 },
              { body: '#121736', edge: '#1c2248', window: '#5a6ab0', chance: 0.13 },
              { body: '#080b1c', edge: '#171d3a', window: '#7ef3ff', chance: 0.18 },
            ],
            mix: { tower: 0.4, sign: 0.2, shack: 0.06, palm: 0.06, barrel: 0.28 },
          },
          {
            name: 'PORT VICE',
            sky: ['#08131c', '#123043', '#2c5a62', '#7fa08a', '#e8a862'],
            sun: ['#ffe8b0', '#ffb060', '#ff6a3c'],
            neon: '#ffb347',
            accent: '#39e6ff',
            road: '#040a0e',
            fog: '#9fd8d0',
            fogAlpha: 0.1,
            structure: {
              towerBody: '#233c48',
              towerEdge: '#ffb347',
              towerWindow: '#bff6ff',
              shackBody: '#8a3a2c',
              shackRoof: '#c05a34',
              shackGlow: '#ffb347',
              signBody: '#1d3440',
              signEdge: '#39e6ff',
            },
            city: [
              { body: '#0d1c24', edge: '#183040', window: '#3a6a7a', chance: 0.1 },
              { body: '#122630', edge: '#1e3a48', window: '#ffb347', chance: 0.14 },
              { body: '#0a161e', edge: '#152630', window: '#7ef3ff', chance: 0.18 },
            ],
            mix: { tower: 0.2, sign: 0.14, shack: 0.34, palm: 0.14, barrel: 0.18 },
          },
          {
            name: 'PRISON ISLAND',
            sky: ['#050a14', '#101a2e', '#243247', '#5a6a6a', '#c8a45e'],
            sun: ['#f0f6ff', '#c8d8e8', '#8aa0b8'],
            neon: '#ffd24b',
            accent: '#7ef3ff',
            road: '#05080f',
            fog: '#9fb4c8',
            fogAlpha: 0.12,
            structure: {
              towerBody: '#2b3446',
              towerEdge: '#ffd24b',
              towerWindow: '#dce8ff',
              shackBody: '#4a4a52',
              shackRoof: '#6a6a72',
              shackGlow: '#ffe08a',
              signBody: '#1c2436',
              signEdge: '#7ef3ff',
            },
            city: [
              { body: '#0c1220', edge: '#161e2e', window: '#3a4a6a', chance: 0.09 },
              { body: '#141a28', edge: '#1e2636', window: '#ffd24b', chance: 0.12 },
              { body: '#080c16', edge: '#141a26', window: '#dce8ff', chance: 0.16 },
            ],
            mix: { tower: 0.3, sign: 0.14, shack: 0.2, palm: 0.1, barrel: 0.26 },
          },
          {
            name: 'OIL RIGS',
            sky: ['#100609', '#2a0f10', '#5a2418', '#9a4a24', '#e8a04a'],
            sun: ['#ffe0a0', '#ff9a3c', '#e03c1c'],
            neon: '#ff7a3c',
            accent: '#ffd27a',
            road: '#0a0406',
            fog: '#ff8a4c',
            fogAlpha: 0.16,
            structure: {
              towerBody: '#4a2a20',
              towerEdge: '#ff7a3c',
              towerWindow: '#ffd27a',
              shackBody: '#3a241c',
              shackRoof: '#5a3424',
              shackGlow: '#ffb020',
              signBody: '#2a1610',
              signEdge: '#ffd27a',
            },
            city: [
              { body: '#1a0d0a', edge: '#2a1611', window: '#5a2a1a', chance: 0.1 },
              { body: '#24120c', edge: '#341a12', window: '#ff7a3c', chance: 0.14 },
              { body: '#140808', edge: '#22100e', window: '#ffd27a', chance: 0.17 },
            ],
            mix: { tower: 0.22, sign: 0.12, shack: 0.26, palm: 0.06, barrel: 0.34 },
          },
          {
            name: 'AIRPORT MILE',
            sky: ['#03061a', '#0a1230', '#16244a', '#33406a', '#7a7a9a'],
            sun: ['#ffffff', '#bff6ff', '#5a86ff'],
            neon: '#39e6ff',
            accent: '#ff5c5c',
            road: '#04060f',
            fog: '#8fb4ff',
            fogAlpha: 0.08,
            structure: {
              towerBody: '#1e2a48',
              towerEdge: '#39e6ff',
              towerWindow: '#dcefff',
              shackBody: '#3a4462',
              shackRoof: '#4d587a',
              shackGlow: '#ff5c5c',
              signBody: '#161e36',
              signEdge: '#39e6ff',
            },
            city: [
              { body: '#0a1024', edge: '#141c34', window: '#3a4a7a', chance: 0.1 },
              { body: '#10182e', edge: '#1a2440', window: '#39e6ff', chance: 0.13 },
              { body: '#070c1a', edge: '#141a2c', window: '#ff5c5c', chance: 0.16 },
            ],
            mix: { tower: 0.34, sign: 0.22, shack: 0.14, palm: 0.08, barrel: 0.22 },
          },
          {
            name: 'BONEYARD',
            sky: ['#170a20', '#331434', '#5a2440', '#a04a3a', '#e0a05a'],
            sun: ['#ffe9a8', '#ffb45e', '#c85a3c'],
            neon: '#ffe066',
            accent: '#c8ff5a',
            road: '#0c0710',
            fog: '#ffc87a',
            fogAlpha: 0.16,
            structure: {
              towerBody: '#4a3a2a',
              towerEdge: '#ffe066',
              towerWindow: '#fff3b0',
              shackBody: '#6a5a40',
              shackRoof: '#8a7a52',
              shackGlow: '#c8ff5a',
              signBody: '#33241c',
              signEdge: '#ffe066',
            },
            city: [
              { body: '#1c1220', edge: '#2a1c2c', window: '#5a4436', chance: 0.08 },
              { body: '#26182a', edge: '#342238', window: '#ffe066', chance: 0.11 },
              { body: '#150e1a', edge: '#241628', window: '#c8ff5a', chance: 0.14 },
            ],
            mix: { tower: 0.1, sign: 0.14, shack: 0.3, palm: 0.08, barrel: 0.38 },
          },
          {
            name: 'THUNDERHEAD',
            sky: ['#02030f', '#0a0a28', '#221a4a', '#3c2a6a', '#6a4a9a'],
            sun: ['#e8e0ff', '#9a8aff', '#4a3cff'],
            neon: '#7a3cff',
            accent: '#7ef3ff',
            road: '#03030c',
            fog: '#8a9aff',
            fogAlpha: 0.1,
            structure: {
              towerBody: '#241c40',
              towerEdge: '#7a3cff',
              towerWindow: '#c8b0ff',
              shackBody: '#2f2848',
              shackRoof: '#443a66',
              shackGlow: '#7ef3ff',
              signBody: '#141028',
              signEdge: '#7a3cff',
            },
            city: [
              { body: '#0a0818', edge: '#141028', window: '#3a2a6a', chance: 0.1 },
              { body: '#120e24', edge: '#1c1636', window: '#7a3cff', chance: 0.13 },
              { body: '#07050f', edge: '#100c1e', window: '#c8b0ff', chance: 0.17 },
            ],
            mix: { tower: 0.36, sign: 0.16, shack: 0.16, palm: 0.06, barrel: 0.26 },
          },
        ]

        var WEATHERS = ['clear', 'rain', 'ash', 'storm', 'fog']
        var WEATHER_LABELS = {
          clear: 'CLEAR',
          rain: 'NEON RAIN',
          ash: 'EMBER ASH',
          storm: 'ELECTRIC STORM',
          fog: 'DOCK FOG',
        }

        var theme = null
        var themeKey = ''

        function buildTheme() {
          var from = BIOMES[biomePrev]
          var to = BIOMES[biomeIndex]
          var t = biomePrev === biomeIndex ? 1 : biomeMix
          var key = biomeIndex + ':' + biomePrev + ':' + t.toFixed(3)
          if (theme && key === themeKey) return theme
          themeKey = key
          var out = {
            sky: [],
            sun: [],
            neon: mix(from.neon, to.neon, t),
            accent: mix(from.accent, to.accent, t),
            road: mix(from.road, to.road, t),
            fog: t < 0.5 ? from.fog : to.fog,
            fogAlpha: lerp(from.fogAlpha, to.fogAlpha, t),
            structure: {},
          }
          for (var i = 0; i < 5; i++) out.sky.push(mix(from.sky[i], to.sky[i], t))
          for (var s = 0; s < 3; s++) out.sun.push(mix(from.sun[s], to.sun[s], t))
          for (var k in from.structure)
            out.structure[k] = mix(from.structure[k], to.structure[k], t)
          theme = out
          return out
        }

        // --------------------------------------------------------------- view
        var view = { w: 0, h: 0, ground: 0, dpr: 1 }
        var world = { offset: 0 }
        var skyGradient = null
        var skyKey = ''
        var stars = []
        var clouds = []
        var cars = []
        var cityCache = {}

        function resize() {
          var dpr = Math.min(window.devicePixelRatio || 1, 2)
          var w = Math.max(320, window.innerWidth)
          var h = Math.max(320, window.innerHeight)
          view.w = w
          view.h = h
          view.dpr = dpr
          canvas.width = Math.round(w * dpr)
          canvas.height = Math.round(h * dpr)
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          view.ground = Math.round(h - Math.max(54, h * 0.09))
          player.x = Math.max(84, w * 0.27)
          if (!player.y) player.y = h * 0.44
          player.y = clamp(player.y, 40, view.ground - 30)
          skyKey = ''
          cityCache = {}
          ensureCity(biomeIndex)
          if (biomeMix < 1 && biomePrev !== biomeIndex) ensureCity(biomePrev)
          buildAmbient()
        }

        function buildAmbient() {
          stars = []
          for (var i = 0; i < 88; i++)
            stars.push({
              x: Math.random() * view.w,
              y: Math.random() * view.ground * 0.52,
              r: rand(0.7, 1.8),
              phase: Math.random() * TAU,
            })
          clouds = []
          for (var j = 0; j < 5; j++)
            clouds.push({
              x: Math.random() * view.w,
              y: rand(0.12, 0.38) * view.ground,
              scale: rand(0.6, 1.35),
              speed: rand(5, 15),
            })
          var colors = ['#ff5fb0', '#39e6ff', '#ffd166', '#b47bff', '#ff8a5c']
          cars = []
          for (var c = 0; c < 6; c++)
            cars.push({
              x: rand(0, view.w),
              lane: 15 + (c % 2) * 16,
              speed: rand(0.85, 1.5),
              color: colors[c % colors.length],
            })
        }

        function ensureSky() {
          var key = theme.sky.join('|')
          if (key === skyKey && skyGradient) return
          skyKey = key
          skyGradient = ctx.createLinearGradient(0, 0, 0, view.ground)
          var stops = [0, 0.34, 0.6, 0.82, 1]
          for (var i = 0; i < 5; i++)
            skyGradient.addColorStop(stops[i], theme.sky[i])
        }

        // Half-res skyline layers, cached per biome and cross-faded on switch.
        function ensureCity(index) {
          if (cityCache[index]) return cityCache[index]
          var biome = BIOMES[index]
          var scale = 0.5
          var cssWidth = view.w * 1.6 + 200
          var layers = []
          for (var s = 0; s < 3; s++) {
            var spec = biome.city[s]
            var layer = document.createElement('canvas')
            layer.width = Math.max(2, Math.round(cssWidth * scale))
            layer.height = Math.max(2, Math.round(view.ground * scale))
            var g = layer.getContext('2d')
            var heights = [0.09, 0.32, 0.17, 0.5, 0.26, 0.62]
            var widths = [30, 16, 24, 12, 22, 14]
            var x = 0
            var i = 0
            while (x < layer.width) {
              var bw = (widths[i % widths.length] + rand(0, 16)) * 2 * scale
              var bh =
                (heights[i % heights.length] * 0.75 +
                  (s * 0.09 + 0.06) * rand(0.6, 1.2)) *
                layer.height
              var top = layer.height - bh
              g.fillStyle = spec.body
              g.fillRect(x, top, bw, bh)
              g.fillStyle = spec.edge
              g.fillRect(x, top, bw, Math.max(1, 2 * scale))
              var wx = x + 3
              while (wx < x + bw - 3) {
                var wy = top + 5
                while (wy < layer.height - 4) {
                  if (Math.random() < spec.chance) {
                    g.globalAlpha = rand(0.25, 0.85)
                    g.fillStyle = spec.window
                    g.fillRect(
                      wx,
                      wy,
                      Math.max(1, 2 * scale),
                      Math.max(1, 3 * scale),
                    )
                  }
                  wy += 9 * scale + 3
                }
                wx += 7 * scale + 3
              }
              g.globalAlpha = 1
              if (Math.random() < 0.18) {
                g.fillStyle = spec.edge
                g.fillRect(
                  x + bw / 2 - 1,
                  top - rand(8, 26) * scale,
                  Math.max(1, 2 * scale),
                  rand(10, 30) * scale,
                )
              }
              x += bw + rand(1, 8) * scale
              i++
            }
            layers.push({
              canvas: layer,
              speed: 0.14 + s * 0.16,
              cssWidth: layer.width / scale,
              cssHeight: layer.height / scale,
            })
          }
          cityCache[index] = layers
          return layers
        }

        function drawCitySet(layers, alpha) {
          if (!layers) return
          ctx.globalAlpha = alpha
          for (var i = 0; i < layers.length; i++) {
            var layer = layers[i]
            var w = layer.cssWidth
            var offset = (world.offset * layer.speed) % w
            ctx.drawImage(
              layer.canvas,
              Math.round(-offset),
              0,
              w,
              layer.cssHeight,
            )
            ctx.drawImage(
              layer.canvas,
              Math.round(w - offset),
              0,
              w,
              layer.cssHeight,
            )
          }
          ctx.globalAlpha = 1
        }

        // --------------------------------------------------------- object pools
        function makePool(cap, factory) {
          var items = []
          for (var i = 0; i < cap; i++) {
            var item = factory()
            item.active = false
            items.push(item)
          }
          var next = 0
          return {
            items: items,
            cap: cap,
            clear: function () {
              for (var k = 0; k < cap; k++) items[k].active = false
            },
            spawn: function () {
              for (var n = 0; n < cap; n++) {
                var idx = (next + n) % cap
                if (!items[idx].active) {
                  next = (idx + 1) % cap
                  items[idx].active = true
                  return items[idx]
                }
              }
              var item = items[next]
              next = (next + 1) % cap
              item.active = true
              return item
            },
          }
        }

        var particles = makePool(MAX_PARTICLES, function () {
          return {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            life: 0,
            life0: 1,
            size: 2,
            color: '#fff',
            kind: 'spark',
            gravity: 0,
          }
        })
        var debris = makePool(150, function () {
          return {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            life: 0,
            life0: 1,
            size: 4,
            color: '#fff',
            rot: 0,
            rotSpeed: 0,
            gravity: 900,
          }
        })
        var coins = makePool(24, function () {
          return { x: 0, y: 0, vx: 0, vy: 0, life: 0, value: 0 }
        })
        var popups = makePool(30, function () {
          return { x: 0, y: 0, life: 0, life0: 1, text: '', color: '#fff' }
        })
        var shots = makePool(80, function () {
          return {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            r: 4,
            life: 0,
            friendly: false,
            kind: 'bullet',
            gravity: 0,
            homing: 0,
            rot: 0,
          }
        })

        function spawnSpark(x, y, vx, vy, life, size, color, kind, gravity) {
          var p = particles.spawn()
          p.x = x
          p.y = y
          p.vx = vx
          p.vy = vy
          p.life = life
          p.life0 = life
          p.size = size
          p.color = color
          p.kind = kind || 'spark'
          p.gravity = gravity || 0
        }

        function spawnDebris(x, y, size, color, hot) {
          var d = debris.spawn()
          d.x = x
          d.y = y
          d.vx = rand(-160, 240)
          d.vy = rand(-320, 40)
          d.life = rand(0.5, 1.1)
          d.life0 = d.life
          d.size = size * rand(0.4, 0.9)
          d.color = color
          d.rot = Math.random() * TAU
          d.rotSpeed = rand(-9, 9)
          d.gravity = hot ? 700 : 1000
        }

        function spawnPopup(x, y, text, color) {
          var p = popups.spawn()
          p.x = x
          p.y = y
          p.life = 1.15
          p.life0 = 1.15
          p.text = text
          p.color = color || '#fff3fa'
        }

        function spawnCoin(x, y, value) {
          var c = coins.spawn()
          c.x = x
          c.y = y
          c.vx = rand(-40, 40)
          c.vy = rand(-120, -30)
          c.life = 6
          c.value = value
        }

        function spawnBullet(
          x,
          y,
          vx,
          vy,
          friendly,
          kind,
          r,
          life,
          gravity,
          homing,
        ) {
          var s = shots.spawn()
          s.x = x
          s.y = y
          s.vx = vx
          s.vy = vy
          s.friendly = !!friendly
          s.kind = kind || 'bullet'
          s.r = r || 4
          s.life = life || 2
          s.gravity = gravity || 0
          s.homing = homing || 0
          s.rot = 0
          s.tx = undefined
          s.ty = undefined
          return s
        }
