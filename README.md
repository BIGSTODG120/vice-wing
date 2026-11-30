<div align="center">

# VICE WING

**Twenty furious birds. Ten Leonida zones. One skyline with a grudge.**

A browser arcade game in a single HTML file. Canvas, Web Audio, zero image,
font or audio downloads. Fly it, wreck it, fence the proceeds.

[**▶ PLAY IT IN YOUR BROWSER**](https://bigstodg120.github.io/vice-wing/) ·
[Production build](https://vicewing.freebuff.site/) ·
[**Walkthrough**](media/vice-wing-walkthrough.mp4) ·
[Share kit PDF](media/vice-wing-deck.pdf)

**No download, no install, no account.** The link above is the whole game —
GitHub Pages serves `index.html` straight off `main`.

[![Vice Wing walkthrough](media/walkthrough-poster.jpg)](media/vice-wing-walkthrough.mp4)

</div>

---

## The 40-second pitch

You are a bird with a criminal record. The city is destructible. The police
escalate. The shop is worse than the crime.

| | |
| --- | --- |
| **Flap** | Space, click or tap |
| **Dive-bomb** | Hold — a fiery nose-dive that goes *through* glass towers |
| **Ultimate** | `E` when the rage meter fills |
| **Black Market** | 120 birds, 600 parts, 120 hired wings, 120 contraband items, 120 codes, 120 medals |
| **Heat** | Five stars. Cruisers, vans, choppers, snipers, jets, orbital strikes |

Everything is generated in code at load time — the skyline, the birds, the
explosions, the radio, the mugshot on the busted screen. `index.html` is the
whole game.

## Watch the walkthrough

[`media/vice-wing-walkthrough.mp4`](media/vice-wing-walkthrough.mp4) — 40
seconds, 1280×720, silent, 30 fps.

| Time | What you are looking at |
| --- | --- |
| 0:00 | Title card |
| 0:04 | Ocean Drive, 1986 — flying, crew on the wing |
| 0:08 | Bird select: twenty felons, twenty ultimates |
| 0:12 | The Coop Chop-Shop — 600 parts, five tiers each |
| 0:16 | The Posse — 120 hired wings, every one with its own line |
| 0:20 | Contraband Locker — one run, then it is gone |
| 0:24 | Cheat Codes — 120 of them, all stackable |
| 0:28 | Medal Board — 120 lifetime records |
| 0:32 | Busted: three stars, a destruction report and a mugshot |
| 0:36 | Where to play |

There is also a **4:5 cut for LinkedIn** —
[`media/vice-wing-linkedin.mp4`](media/vice-wing-linkedin.mp4), 1080×1350,
33 seconds, captioned, silent — built from the same scenes with big type and
each section's accent colour.

## Screenshots

All captured from the live build, nothing staged.

**Ocean Drive, three stars, an air strike inbound** —
![Vice Wing gameplay over the Leonida skyline](media/screens/01-ocean-drive-air-strike.png)

**The title screen** —
![Vice Wing title screen](media/screens/02-title-screen.png)

**Black Market → Birds: twenty felons, ten male and ten female** —
![Bird select screen](media/screens/03-black-market-birds.png)

**The Coop Chop-Shop, before and after a few upgrades** —
![Chop-shop, nothing bought yet](media/screens/04-chop-shop-fresh.png)
![Chop-shop after upgrades](media/screens/05-chop-shop-upgraded.png)

**Black Market → Crew: the Posse, 120 hired wings** —
![The Posse crew list](media/screens/06-black-market-posse.png)

## Why it exists

A love letter to **Vice City** and to the **GTA VI** trailer that made a whole
state look like a sunset with a body count — the Leonida skyline, the five-star
escalation, the radio dial, the shop that sells you illegal parts with a
straight face. None of it borrowed: no art, no audio, no code, no assets.

Full design notes and the inspiration map:
[**INSPIRATION.md**](INSPIRATION.md).

## Run it locally

```sh
bun install
bun run dev
```

Open the printed loopback URL. No build step is needed to play — you can also
just open `index.html` directly.

## Controls

- **Space / click / tap** — flap.
- **Hold** — dive-bomb: a fiery nose-dive that smashes through glass towers,
  neon signs, and beach shacks.
- **E / Shift / right-click / double-tap / RAGE button** — fire the equipped
  bird's ultimate when the rage meter is full.
- **P / Esc** — pause (also pauses when the tab loses focus).
- **M** — switch radio station. **C** — CRT filter.
- **X** — cheat console (pauses the run). **1-8** — toggle cheats mid-flight.

## Roster & ultimates

Twenty birds, ten male and ten female, each with its own stats, flight passive
and ultimate:

| Female | Passive | Ultimate |
| --- | --- | --- |
| Brenda the Flamingo | Magnet | Neon Eye-Beams |
| Wanda the Seagull | Glide | Boardwalk Vacuum |
| Queenie the Swan | Glide | Pearl Armor (heals) |
| Roxy the Parrot | Rage | Disco Barrage |
| Mabel the Owl | Low gravity | Silent Wings (EMP) |
| Cleo the Crane | Glide | Concrete Drill |
| Trixie the Roadrunner | Dive | Dust Devil |
| Nessa the Nightingale | Rage | Final Encore (nuke) |
| Pearl the Duck | Rich | Gullet Cannon |
| Sable the Crow | Rich | Black Ledger |

| Male | Passive | Ultimate |
| --- | --- | --- |
| Rico the Pigeon | Balanced | Pigeon Swarm |
| Tank the Pelican | Heavy | Gullet Cannon |
| Zippy the Hummingbird | Low gravity | Hyper-Caffeine |
| Don Corvus the Raven | Rich | Golden Tommy-Gun |
| Bruno the Buzzard | Heavy | Scrap Storm (nuke) |
| Ace the Falcon | Dive | Missile Lock |
| Otis the Ostrich | Heavy | Asphalt Drill |
| Gus the Goose | Rage | Honk Swarm |
| Rex the Eagle | Turret | Freedom Beams |
| Gideon the Rooster | Magnet | Coop Cyclone |

## Zones & bosses

Ten zones, one every 1,000 meters: Ocean Drive, Starfish Island, the Leonida
Swamps, Downtown, Port Vice, Prison Island, the Oil Rigs, Airport Mile, the
Boneyard and Thunderhead. Each has its own sky, skyline mix and weather.

A zone boss arrives on the same beat — the Flamingo Floatilla, the VCPD
Sky-Fortress zeppelin, the Mecha-Gator Dredger and Project Icarus. Past the
fourth they return as **MK 2, MK 3...** with 50% more hull and a 35% bigger
reward per lap, so deep runs stay lethal.

## The Coop Chop-Shop

**120 chop-shop lines, 600 upgrade items** — five tiers each. The first 26 are
the hand-written lines below; the other 94 are boost parts (Yolk Works, Jet
Nest, Bribe Desk, Fence Rates, Railgun Works...) that each feed one existing
stat half a level per tier, so every purchase still moves the game. Every line
has its own five tier names and its own blurb — nothing in the catalogue repeats.

Prices climb all the way down the list: the cheapest kit is $7,500 and the last
prototype tier of the final line is **over $161,000,000**.

| Upgrade | Effect | Tier 1 → Tier 5 |
| --- | --- | --- |
| Dive-Bomb Payload | Crater size, napalm, cluster eggs, mini-nuke | $10,500 → $2,200,000 |
| Wing Thrusters | Dive recovery, trail heat, flap power | $9,500 → $2,050,000 |
| Armor Plating | Wings, hit points, round deflection | $13,000 → $2,625,000 |
| Heist Magnet | Cash magnetism and destruction multipliers | $7,500 → $1,725,000 |
| Rage Meter | Rage gain and combo grace | $16,000 → $2,950,000 |
| Wingman Turrets | Automatic turret cadence and homing | $20,500 → $3,700,000 |
| Police Scanner | Slower heat gain, faster cool-down | $17,500 → $3,150,000 |
| Laundry & Fencing | Up to +60% payout on every wreck | $24,000 → $4,375,000 |
| Contraband Luck | Faster crates, better loot | $12,500 → $2,750,000 |
| Black Clinic | Unlicensed mid-flight wing repairs | $29,000 → $5,125,000 |
| Gunsmith | Hotter rounds, harder boss hits | $35,000 → $6,000,000 |
| Reactive Shield | Invulnerability and round deflection | $40,000 → $6,500,000 |
| Hype Machine | Longer chains, higher ceiling | $30,000 → $5,500,000 |
| Coin Press | Bigger stamped coin values | $25,000 → $4,625,000 |
| Dive Computer | Heavier dives, cleaner pull-outs | $37,500 → $6,250,000 |
| Boss Killer | Extra damage to every zone boss | $45,000 → $7,000,000 |
| Crate Finder | More crates, better loot inside | $27,500 → $5,000,000 |
| Second Wind | Refuses one fatal hit per run | $65,000 → $8,000,000 |
| Interest Desk | A cut of every banked run | $50,000 → $7,500,000 |
| Salvage Yard | Scrap value on barrels and wrecks | $32,500 → $5,625,000 |
| Chaos Dial | Chaos events arrive sooner, wrecks pay more | $60,000 → $9,000,000 |
| Zone Charts | Fly deeper into Leonida, further per meter | $75,000 → $10,500,000 |
| Ammo Belt | Longer minigun runs from every crate | $50,000 → $7,600,000 |
| Aerodynamics | Harder flap, tighter recovery | $42,000 → $6,600,000 |
| Demolition Permit | Barrel chains reach further and hit harder | $58,000 → $8,600,000 |
| Afterburner | Raw top speed on top of everything else | $64,000 → $9,500,000 |

Birds were repriced with them: Brenda $105,000, Tank $320,000, Zippy $790,000,
Don Corvus $1,950,000, and the last birds in the roster reach $13,000,000.

## The Posse

**120 hireable wingmen**, priced from $465,000 up to roughly $135,000,000. The
six cheapest hired birds physically fly with you — Gunners fire homing bursts,
Medics patch a wing every 16 seconds, Lookouts add to every payout — and the
rest of the payroll pays 2% of your take each instead of crowding the screen.
Flyers peel off when a hostile round gets close and rejoin a few seconds later.

Every hire has its own name and its own line; no two share a blurb.

| Crew | Role | Price |
| --- | --- | --- |
| Mack the Magpie | Gunner | $465,000 |
| Sister Sparrow | Medic | $850,000 |
| Echo the Owl | Lookout | $1,300,000 |
| Mako the Magpie | Gunner | $1,425,000 |

## Contraband locker

**120 one-run items**, sorted cheapest first, from $240,000 to
$481,000,000. Each purchase is armed immediately and burned at the next launch,
so they stack into a single absurd run: a Rigged Cage (+2 wings), a Briefcase
of Bribes (half heat), the Hit List (three stars, +80% pay), a Golden
Parachute, a Nitro Drum, a Smoke Machine (dock fog), a Storm Cell, a Supply
Drop (three crates at launch), a Back-Alley Clinic revive, a Riot Kit
(chaos ×3), a Plate Carrier, a Vault Key (double pay, -1 wing), the Atlas of
Leonida (start three zones deep), a Black Gala invite (no chaos, +25% pay), a
Titanium Spine, a Power Surge, Grid Down (the run opens in a blackout), Gold
Plating, the Deep Atlas (start five zones deep) and an Armada Beacon (double
chaos, +30% pay).

Prices were ranked by what the effect actually does — pay first, then wings,
revives, crates, stars, start depth, chaos, heat, speed and weather — so the
$481,000,000 ceiling sits on **Gala Pass V** (pay ×2.65), not on a fog canister.

## Weather

Each zone carries its own weather: clear skies over Ocean Drive, neon rain on
Starfish Island, drifting ember ash in the swamps, an electric storm with
lightning flashes downtown, and dock fog rolling through Port Vice. Weather is
cosmetic but changes the read of every skyline; the Fog Bank and Storm Cell
contraband and the `FOGBANK` / `STORMFRONT` codes force it on demand.

## Chaos events

Every 20-32 seconds the run rolls a city-wide chaos event: **Meteor Shower**
(meteors crater the skyline), **Gold Rush** (coins rain), **Supply Drop** (three
crates at once), **Cop Swarm**, **City Blackout** (the screen goes dark around
you), **City Quake** (buildings shed floors) and **Double Trouble** (+60% pay).
The active event is called out on the HUD with a countdown. Chaos Dial tiers,
the Riot Kit contraband and the `METEOR` code speed the timer up; `CALMSKIES`
and the Black Gala switch it off entirely.

## Medals

**120 lifetime medals** track runs, banked cash, towers flattened, barrels
detonated, bosses, ultimates, best chain, best distance, best zone, chaos
events, five-star heat, single-run paydays and a full posse. The medal board
lives in the Black Market, and unlocks pop a toast mid-run.

Every bust also prints a **destruction report**: towers, shacks and signs,
barrels, pursuit units, bosses and your best chain for that run.

## Cheat codes

Press **X** (or open the Black Market's *Cheat Codes* tab) and enter a code.
**120 codes** ship in the list. Codes toggle, stay equipped across runs, and
any number of them can be live at the same time. Number keys **1-8** toggle the
first eight mid-flight without pausing.

| Key | Code | Effect |
| --- | --- | --- |
| 1 | `IDDQD` | God mode — wings never break |
| 2 | `FURYBIRD` | Infinite rage, ultimate always ready |
| 3 | `LOADSOFCASH` | Double payout on everything |
| 4 | `NOPOLICE` | Wanted meter never climbs |
| 5 | `BIGBIRD` | Double-size dive craters |
| 6 | `MOONWALK` | Moon gravity |
| 7 | `BULLETTIME` | World runs at 30% speed |
| 8 | `GUNSHIP` | Infinite minigun |
| — | `GLASSBIRD` | One wing, triple payout |
| — | `TINYBIRD` | 65% hitbox |
| — | `BIGWINGS` | Four extra wings |
| — | `RAPIDFIRE` | Turrets cycle 3x faster |
| — | `MAGNETISM` | Every coin crawls to you |
| — | `SPEEDDEMON` | 40% faster city |
| — | `RAINBOW` | Rainbow exhaust wake |
| — | `LASEREYES` | Automatic eye-beams |

The other codes are stackable modifiers — gravity, speed, heat, crater, wings,
turret cadence, coin value, crate cadence, weather locks and instant wanted
levels — including `ZEROG`, `OVERDRIVE`, `TRUSTFUND`, `PAWNSTAR`, `BUBBLEBIRD`,
`IRONWINGS`, `MOUSEBIRD`, `BIGUNIT`, `NUKEBIRD`, `GATLING`, `DEATHRAY`,
`COINSTORM`, `STORMFRONT`, `MONSOON`, `ASHES`, `PANICBUTTON`, `CLEANHEAT`,
`HEATWAVE`, `LUCKYBIRD`, `UNLUCKY`, `FRAGILE`, `RAGEMODE`, `FURYWING`,
`GUNWING`, `SKYHIGH`, `LOWRIDER`, `CASHOUT`, `HIGHROLLER`, `STEALTH`, `NOFLY`,
`CITYHALL`, `MINITOWN`, `GLOWBIRD`, `NEONBIRD`, `ZENMODE`, `MAYHEM`, `PINPRICK`,
`ANVIL`, `METROPOLIS`, `TOURIST`, `BRICKBIRD`, `FEATHERWEIGHT`, `SUNDAYDRIVE`
and `PEASHOOTER`.

## Rules

- Hitting an obstacle costs a wing; armor plating adds wings and can deflect
  rounds. Losing every wing ends the run.
- Destruction earns property damage dollars, multiplied by the combo chain,
  wanted stars, the heist magnet and Don Corvus's gold mode.
- Red barrels explode and chain. Weapon crates grant a minigun, a sonic
  screech, or cluster eggs.
- The wanted meter rises with destruction. One star sends cruisers, two adds
  armored vans, three adds helicopters, four adds snipers and gunships, and
  five brings fighter jets and orbital strikes.

Best damage, cash, owned birds, shop levels, crew, contraband and equipped
cheats are stored locally.

## Share kit

Everything you need to post about it lives in [`media/`](media):

| File | What it is |
| --- | --- |
| [`vice-wing-share-kit.zip`](media/vice-wing-share-kit.zip) | **Everything below in one 8.6 MB download** + a links sheet. |
| [`vice-wing-deck.pdf`](media/vice-wing-deck.pdf) | 4-page 4:5 carousel/poster: cover, contents, tabs, links. Vector type, clickable URLs. |
| [`vice-wing-linkedin.mp4`](media/vice-wing-linkedin.mp4) | 4:5 1080×1350 walkthrough cut for the LinkedIn feed. |
| [`vice-wing-walkthrough.mp4`](media/vice-wing-walkthrough.mp4) | 16:9 1280×720 scene tour. |
| [`vice-wing-hero-1920.png`](media/vice-wing-hero-1920.png) | 1920×1080 gameplay still, free to use anywhere. |
| [`walkthrough-poster.jpg`](media/walkthrough-poster.jpg) | Thumbnail frame. |
| [`screens/`](media/screens) | Six 1600px captures: title, gameplay, bird select, chop-shop ×2, posse. |

![Vice Wing gameplay at 1920x1080](media/vice-wing-hero-1920.png)

## Where it is hosted

| Host | URL | What it is |
| --- | --- | --- |
| GitHub Pages | <https://bigstodg120.github.io/vice-wing/> | Straight off `main` — the repo *is* the game |
| Sites (production) | <https://vicewing.freebuff.site/> | Managed production deployment |
| Sites (preview) | <https://vice-wing-d1xsoe-preview.freebuff.site/> | Preview environment |

Because the game is one self-contained `index.html`, GitHub Pages serves it with
no build step at all.

## Verify

```sh
bun run typecheck
bun test tests
bun run build
node scripts/assemble-vice.mjs
node scripts/check-vice-runtime.mjs
```

`parts/` holds the editable sources; `node scripts/assemble-vice.mjs` rebuilds
`index.html`. The repository still contains the template's Worker, optional
Freebuff auth, and D1 leaderboard code (`src/worker/index.ts`,
`src/game/physics.ts`, `tests/`) so the build and checks stay wired up for
deployment. The Vice Wing page itself does not use those endpoints.

---

<div align="center">

**VICE WING** — unofficial fan homage. Not affiliated with Rockstar Games or
Take-Two Interactive. Every pixel and every note is generated in code.

</div>
