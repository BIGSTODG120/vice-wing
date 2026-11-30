# Why Vice Wing exists

> Twenty furious birds. Ten Leonida zones. One skyline with a grudge.

Vice Wing started as a question: what does the **GTA VI trailer** actually feel
like when you strip it down to one idea you can hold in your hands?

The trailer is not really about crime. It is about a place that is already
overripe — a state where the sunset is doing most of the talking, every
billboard is shouting, the radio is louder than the engine, and the whole thing
is one bad decision away from a police chase. That is the feeling this game
chases: not a Grand Theft Auto clone, but that specific **Florida-at-golden-hour,
everything-is-for-sale, five-stars-incoming** mood, compressed into a flapping
bird with a criminal record.

## The inspiration map

What the trailer (and Vice City before it) gave us, and where it landed:

| Inspiration | Where it lives in Vice Wing |
| --- | --- |
| **Leonida** — a whole fictional state, not just a city | Ten zones, each with its own sky, skyline mix and weather, one every 1,000 m |
| **Vice City at sunset** — magenta sky, teal water, gold light | The core palette: `#ff2f92`, `#39e6ff`, `#ffc24b` on `#0b0418`, plus a striped sun on the horizon |
| **The wanted system** — escalation as drama | Five stars: cruisers → armored vans → helicopters → snipers and gunships → fighter jets and orbital strikes |
| **Radio as a character** | A synthesized station dial on `M`, five stations, each its own tempo and waveform |
| **The economy of crime** | Property damage *is* the score. Wreck the city, then spend the proceeds in a shop that should not exist |
| **Vice's coral-and-neon signage** | Neon signs, boardwalk shacks and glass towers, all destructible, all drawn in code |
| **Trailer pacing** — cut, cut, cut, drop the beat | Chaos events fire every 20-32 seconds: meteor showers, blackouts, quakes, gold rushes |
| **Larger-than-life characters** | Twenty birds with names, tags and ultimates, plus 120 hireable wingmen with their own lines |
| **The mugshot** | Every bust ends on a generated VCPD mugshot with your score stamped on it |

## The motive

The point was never to imitate a game that does not exist yet. It was to prove
a smaller, sharper thing:

**A city can be a feeling, a game can be one file, and a sunset can be a threat.**

Vice Wing is what happens when you take the *emotional* grammar of the GTA VI
trailer — heat, excess, escalation, neon — and rebuild it from nothing but
`<canvas>`, oscillators and a few thousand lines of JavaScript.

## What was *not* borrowed

This matters more than what was.

- **No art.** Every bird, tower, barrel, coin, boss and cloud is drawn with
  canvas primitives at runtime.
- **No audio files.** Music and sound effects are synthesized with the Web Audio
  API: square, saw and triangle oscillators, filtered noise, no samples.
- **No fonts.** The game uses system fonts (`ui-sans-serif`, `ui-monospace`); the
  walkthrough video uses whatever the editing machine had installed.
- **No code, names, logos or trademarks** from Rockstar Games or Take-Two
  Interactive. "Vice Wing", "Leonida", the zones, birds, bosses and crew are
  original to this project.
- **No imitation of specific GTA VI characters, story beats or assets.** The
  homage is thematic: place, palette, heat and tone.

Vice Wing is an unofficial fan homage. It is not affiliated with, endorsed by,
or connected to Rockstar Games or Take-Two Interactive in any way.

## Design notes

**Why a bird?** Because flight is the only verb that makes a destructible
skyline feel like a playground instead of a maze. A dive-bomb is the smallest
possible version of "ram a car through a storefront".

**Why the shop is 120 lines deep?** Escalation needs somewhere to go. The
cheapest kit is $7,500; the last prototype tier is over $161,000,000. The
contraband ceiling is $481,000,000 on Gala Pass V (pay ×2.65). Around 38 clean
runs buy the whole catalogue, so a save keeps giving you a reason to fly.

**Why everything is generated?** Because a single file that boots in 200 ms with
no network requests is a design constraint that forces every decision to be
about the *feel* of the thing. No asset pipeline, no loading screen, no excuses.

**Why the honest pause card?** Because the game pauses when it loses focus and
tells you so. A city this loud should have at least one polite door.

---

[← Back to the README](README.md)
