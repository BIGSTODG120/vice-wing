        // =================================================================
        // CHAOS: the city stops behaving. On a timer the run rolls one random
        // event — meteor shower, gold rush, blackout, supply drop, cop swarm,
        // city quake or double pay — and the HUD calls it out while it runs.
        // =================================================================

        var CHAOS_EVENTS = [
          { id: 'meteor', name: 'METEOR SHOWER', color: '#ff8a3c', dur: 9, tick: 0.6 },
          { id: 'goldrush', name: 'GOLD RUSH', color: '#ffd27a', dur: 8, tick: 0.3 },
          { id: 'airdrop', name: 'SUPPLY DROP', color: '#9dff6b', dur: 2, tick: 0 },
          { id: 'swarm', name: 'COP SWARM', color: '#39e6ff', dur: 2, tick: 0 },
          { id: 'blackout', name: 'CITY BLACKOUT', color: '#a759ff', dur: 11, tick: 0 },
          { id: 'quake', name: 'CITY QUAKE', color: '#ff5c5c', dur: 4, tick: 0.45 },
          { id: 'double', name: 'DOUBLE TROUBLE', color: '#ff2f92', dur: 10, tick: 0 },
        ]

        var CHAOS_BY_ID = {}
        for (var chaosIdx = 0; chaosIdx < CHAOS_EVENTS.length; chaosIdx++)
          CHAOS_BY_ID[CHAOS_EVENTS[chaosIdx].id] = CHAOS_EVENTS[chaosIdx]

        function chaosRate() {
          return (
            modMult('chaos') *
            runBuff('chaos', 1) *
            (1 + up('chaos') * 0.22)
          )
        }

        function chaosWeighted() {
          var total = 0
          var i
          for (i = 0; i < CHAOS_EVENTS.length; i++)
            total += CHAOS_EVENTS[i].dur >= 4 ? 2 : 1
          var roll = Math.random() * total
          for (i = 0; i < CHAOS_EVENTS.length; i++) {
            roll -= CHAOS_EVENTS[i].dur >= 4 ? 2 : 1
            if (roll <= 0) return CHAOS_EVENTS[i]
          }
          return CHAOS_EVENTS[0]
        }

        function chaosSupplyDrop(count) {
          for (var i = 0; i < count; i++)
            obstacles.push({
              kind: 'crate',
              x: view.w * 0.35 + i * 120,
              y: rand(90, Math.max(150, view.ground - 210)),
              w: 44,
              h: 38,
              phase: 0,
              loot: pick(['gun', 'eggs', 'screech']),
              alive: true,
            })
        }

        function fireChaos(forceId) {
          if (game.mode !== 'playing') return null
          var def = forceId ? CHAOS_BY_ID[forceId] : chaosWeighted()
          if (!def) return null
          game.chaos = def.id
          game.chaosT = def.dur
          game.chaosTick = def.tick
          game.banner = 2
          game.bannerText = 'CHAOS · ' + def.name
          game.shake = Math.max(game.shake, 10)
          bumpStat('chaos')
          spawnPopup(player.x, player.y - 54, 'CHAOS · ' + def.name, def.color)
          Sfx.emp()
          if (def.id === 'airdrop') chaosSupplyDrop(3)
          if (def.id === 'swarm') {
            spawnCop()
            spawnCop()
            spawnHeli()
            game.heat = Math.min(100, game.heat + 12)
          }
          if (def.id === 'double') game.gold = Math.max(game.gold, 0)
          announce('Chaos event: ' + def.name + '.')
          return def
        }

        function chaosTickEvent(dt) {
          var def = CHAOS_BY_ID[game.chaos]
          if (!def || !def.tick) return
          game.chaosTick -= dt
          if (game.chaosTick > 0) return
          game.chaosTick = def.tick
          if (def.id === 'meteor') {
            var mx = rand(player.x + 220, view.w + 120)
            var my = rand(70, Math.max(110, view.ground - 60))
            explodeAt(mx, my, rand(55, 95), 0)
            game.shake = Math.max(game.shake, 12)
          } else if (def.id === 'goldrush') {
            spawnCoin(
              rand(40, view.w - 40),
              rand(70, Math.max(110, view.ground - 90)),
              irand(80, 320),
            )
          } else if (def.id === 'quake') {
            game.shake = Math.max(game.shake, 16)
            var list = obstacles.slice()
            for (var i = 0; i < list.length; i++) {
              var o = list[i]
              if (!o.alive || o.kind !== 'building') continue
              if (Math.random() > 0.45) continue
              carve(o, o.x + rand(0, o.w), o.y + rand(0, o.h), rand(30, 58))
            }
          }
        }

        function updateChaos(dt) {
          if (game.chaos) {
            game.chaosT -= dt
            chaosTickEvent(dt)
            if (game.chaosT <= 0) {
              game.chaos = ''
              game.chaosT = 0
            }
          }
          var rate = chaosRate()
          if (!(rate > 0)) return
          if (game.chaos) return
          game.chaosCool -= dt * rate
          if (game.chaosCool > 0) return
          game.chaosCool = rand(20, 32)
          fireChaos()
        }

        function chaosTint() {
          if (!game.chaos) return null
          if (game.chaos === 'double') return ['rgba(255,47,146,0.12)', 0]
          if (game.chaos === 'swarm') return ['rgba(57,230,255,0.1)', 0]
          if (game.chaos === 'meteor') return ['rgba(255,138,60,0.1)', 0]
          if (game.chaos === 'quake') return ['rgba(255,92,92,0.1)', 0]
          if (game.chaos === 'goldrush') return ['rgba(255,210,122,0.08)', 0]
          return null
        }

        function drawChaos(t) {
          if (!game.chaos || game.mode !== 'playing') return
          var w = view.w
          var ground = view.ground
          var tint = chaosTint()
          if (game.chaos === 'blackout') {
            ctx.save()
            ctx.fillStyle = 'rgba(3,2,10,0.62)'
            ctx.fillRect(0, 0, w, ground)
            var glow = ctx.createRadialGradient(
              player.x,
              player.y,
              10,
              player.x,
              player.y,
              220,
            )
            glow.addColorStop(0, 'rgba(126,243,255,0.16)')
            glow.addColorStop(1, 'rgba(3,2,10,0)')
            ctx.fillStyle = glow
            ctx.fillRect(0, 0, w, ground)
            ctx.restore()
          }
          if (game.chaos === 'meteor') {
            ctx.save()
            ctx.lineCap = 'round'
            for (var i = 0; i < 7; i++) {
              var seed = i * 137.3
              var y = ((t * 520 + seed * 41) % (ground + 160)) - 80
              var x = w - ((t * 760 + seed * 97) % (w + 260)) + 130
              ctx.strokeStyle = i % 2 ? 'rgba(255,210,122,0.75)' : 'rgba(255,110,60,0.7)'
              ctx.lineWidth = i % 2 ? 2 : 3
              ctx.beginPath()
              ctx.moveTo(x, y)
              ctx.lineTo(x + 74, y - 52)
              ctx.stroke()
            }
            ctx.restore()
          }
          if (game.chaos === 'goldrush') {
            ctx.save()
            for (var g = 0; g < 40; g++) {
              var gs = g * 53.7
              var gx = (gs * 71 + t * 210) % (w + 60) - 30
              var gy = ((gs * 37 + t * 160) % (ground + 60)) - 30
              ctx.globalAlpha = 0.25 + ((g % 4) * 0.16)
              ctx.fillStyle = g % 3 ? '#ffd27a' : '#fff3b0'
              ctx.fillRect(gx, gy, 2.4, 2.4)
            }
            ctx.restore()
          }
          if (game.chaos === 'quake') {
            ctx.save()
            ctx.globalAlpha = 0.18
            ctx.fillStyle = '#c8b4a0'
            for (var q = 0; q < 16; q++) {
              var qs = q * 91.3
              var qx = (qs * 43 + t * 320) % (w + 80) - 40
              var qy = ground - ((qs * 19 + t * 240) % 160)
              ctx.fillRect(qx, qy, 3, 3)
            }
            ctx.restore()
          }
          if (tint) {
            ctx.save()
            ctx.fillStyle = tint[0]
            ctx.fillRect(0, 0, w, ground)
            ctx.restore()
          }
        }
