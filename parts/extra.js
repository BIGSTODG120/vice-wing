        // =================================================================
        // EXPANSION SYSTEMS: rage ultimates, zone bosses, 5-star threats,
        // adaptive escalation and shop upgrade effects.
        // =================================================================

        var ZONE_BOSSES = [
          {
            kind: 'yacht',
            name: 'THE FLAMINGO FLOATILLA',
            hp: 190,
            reward: 90000,
          },
          {
            kind: 'zeppelin',
            name: 'VCPD SKY-FORTRESS',
            hp: 260,
            reward: 120000,
          },
          {
            kind: 'dredger',
            name: 'MECHA-GATOR DREDGER',
            hp: 340,
            reward: 150000,
          },
          {
            kind: 'mech',
            name: 'PROJECT ICARUS',
            hp: 440,
            reward: 190000,
          },
        ]

        var beamAcc = 0
        var auraAcc = 0
        var goldAcc = 0

        // ---------------------------------------------------------------- rage
        function addRage(amount) {
          if (game.mode !== 'playing' || game.ult > 0) return
          player.rage = Math.min(
            100,
            player.rage +
              amount *
                (1 + up('rage') * 0.3) *
                (birdPassive() === 'rage' ? 1.25 : 1),
          )
        }

        function activateUltimate() {
          if (game.mode !== 'playing') return
          if (game.ult > 0 || player.rage < 100) return
          var bird = currentBird()
          player.rage = 0
          game.ult = 5
          game.ultKind = bird.ultKind
          game.ultTick = 0
          bumpStat('ults')
          game.shake = Math.max(game.shake, 16)
          game.flash = Math.min(1, game.flash + 0.3)
          game.banner = 2.2
          game.bannerText = bird.ult
          Sfx.ultimate()
          announce(bird.ult + ' engaged.')

          var kind = bird.ultKind
          if (kind === 'swarm') pigeonSwarm()
          else if (kind === 'beam') {
            game.ult = 4
            beamAcc = 0
          } else if (kind === 'cannon') gulletCannon()
          else if (kind === 'slow') {
            game.slow = 5
            player.invuln = Math.max(player.invuln, 5)
          } else if (kind === 'gold') {
            game.gold = 6
            goldAcc = 0
          } else if (kind === 'heal') healBurst()
          else if (kind === 'emp') empBurst()
          else if (kind === 'nuke') nukeBurst()
          else if (kind === 'missiles') missileBarrage()
          else if (kind === 'tornado') tornadoBurst()
          else if (kind === 'drill') drillBurst()
          else pigeonSwarm()
          for (var i = 0; i < 22; i++)
            spawnSpark(
              player.x,
              player.y,
              rand(-420, 420),
              rand(-420, 420),
              rand(0.4, 0.9),
              rand(2, 5),
              i % 2 ? bird.glow : '#fff3fa',
              'spark',
              80,
            )
        }

        function tickUltimate(dt) {
          if (game.ult > 0) {
            game.ult = Math.max(0, game.ult - dt)
            game.ultTick += dt
            if (game.ultKind === 'beam') eyeBeams(dt)
            if (game.ultKind === 'gold') goldGuns(dt)
            if (game.ult <= 0) game.ultKind = ''
          }
          if (game.slow > 0) game.slow = Math.max(0, game.slow - dt)
          if (game.gold > 0) game.gold = Math.max(0, game.gold - dt)
          game.nukeFlash = Math.max(0, game.nukeFlash - dt * 2)
        }

        function threatPoints() {
          var pts = []
          function add(x, y) {
            if (isFinite(x) && isFinite(y)) pts.push({ x: x, y: y })
          }
          var i
          for (i = 0; i < helis.length; i++)
            if (helis[i].alive) add(helis[i].x, helis[i].y)
          for (i = 0; i < drones.length; i++)
            if (drones[i].alive) add(drones[i].x, drones[i].y)
          for (i = 0; i < vans.length; i++)
            if (vans[i].alive) add(vans[i].x, vans[i].y)
          for (i = 0; i < cops.length; i++)
            if (cops[i].alive) add(cops[i].x, cops[i].y)
          for (i = 0; i < jets.length; i++)
            if (jets[i].alive) add(jets[i].x, jets[i].y)
          for (i = 0; i < blimps.length; i++)
            if (blimps[i].alive) add(blimps[i].x, blimps[i].y)
          if (boss) add(boss.x, boss.y)
          for (i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (o.alive && o.kind !== 'crate' && o.x > player.x - 40)
              add(o.x + o.w / 2, o.y + o.h / 2)
          }
          if (!pts.length) {
            pts.push({ x: player.x + 480, y: player.y })
            pts.push({ x: player.x + 700, y: view.h * 0.32 })
          }
          return pts
        }

        function nearestThreat(range) {
          var pts = threatPoints()
          var best = null
          var bd = range || 600
          for (var i = 0; i < pts.length; i++) {
            var d = Math.hypot(pts[i].x - player.x, pts[i].y - player.y)
            if (d < bd) {
              bd = d
              best = pts[i]
            }
          }
          return best
        }

        function pigeonSwarm() {
          var pts = threatPoints()
          for (var i = 0; i < 30; i++) {
            var tgt = pts[i % pts.length]
            var s = spawnBullet(
              player.x + rand(-12, 12),
              player.y + rand(-18, 18),
              rand(140, 340),
              rand(-200, 200),
              true,
              'pigeon',
              5,
              3.6,
              0,
              0,
            )
            s.tx = tgt.x + rand(-20, 20)
            s.ty = tgt.y + rand(-20, 20)
          }
          for (var k = 0; k < 18; k++)
            spawnSpark(
              player.x,
              player.y,
              rand(-260, 260),
              rand(-260, 260),
              0.5,
              3,
              '#f4f8ff',
              'spark',
              0,
            )
          Sfx.screech()
        }

        function eyeBeams(dt) {
          beamAcc += dt
          if (beamAcc < 0.07) return
          beamAcc = 0
          var y1 = player.y - 18
          var y2 = player.y + 18
          var reach = Math.min(view.w + 80, player.x + 620)
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.alive) continue
            if (o.kind === 'building') {
              if (o.x + o.w < player.x || o.x > reach) continue
              if (o.y > y2 + 40 || o.y + o.h < y1 - 40) continue
              carve(o, Math.max(o.x + 12, player.x + 70), y1, 46)
              carve(o, Math.max(o.x + 12, player.x + 70), y2, 46)
            } else if (
              (o.kind === 'sign' || o.kind === 'palm') &&
              o.x < reach &&
              o.y < y2 + 30 &&
              o.y + o.h > y1 - 30
            ) {
              destroySimple(o)
            }
          }
          for (var h = 0; h < helis.length; h++) {
            var heli = helis[h]
            if (!heli.alive) continue
            if (Math.abs(heli.y - player.y) < 56 && heli.x > player.x) {
              heli.alive = false
              awardDamage(6000, 1, heli.x, heli.y)
              explodeAt(heli.x, heli.y, 80, 0)
            }
          }
          for (var d = 0; d < drones.length; d++) {
            var drone = drones[d]
            if (!drone.alive) continue
            if (Math.abs(drone.y - player.y) < 56 && drone.x > player.x) {
              drone.alive = false
              awardDamage(3500, 1, drone.x, drone.y)
              explodeAt(drone.x, drone.y, 60, 0)
            }
          }
          for (var v = 0; v < vans.length; v++) {
            var van = vans[v]
            if (!van.alive) continue
            if (Math.abs(van.y - player.y) < 70 && van.x > player.x) {
              van.alive = false
              awardDamage(5000, 1, van.x, van.y)
              explodeAt(van.x, van.y, 90, 0)
            }
          }
          if (boss && Math.abs(boss.y - player.y) < 80 && boss.x > player.x) {
            boss.hp -= 4
            boss.hitFlash = 0.2
          }
          Sfx.laser()
        }

        function gulletCannon() {
          var eaten = 0
          for (var i = 0; i < shots.items.length; i++) {
            var s = shots.items[i]
            if (!s.active || s.friendly) continue
            if (s.x > player.x - 20) {
              s.active = false
              eaten += 1
              spawnSpark(s.x, s.y, -200, rand(-80, 80), 0.3, 3, '#ffd27a', 'spark', 0)
            }
          }
          var p = spawnBullet(
            player.x + 46,
            player.y,
            680,
            0,
            true,
            'plasma',
            16,
            2.4,
            0,
            0,
          )
          p.tx = undefined
          if (eaten) awardDamage(400 * eaten, 1, player.x + 40, player.y)
          game.shake = Math.max(game.shake, 12)
          Sfx.bigBoom()
        }

        function lightningAura(dt) {
          auraAcc += dt
          if (auraAcc < 0.1) return
          auraAcc = 0
          var list = obstacles.slice()
          for (var i = 0; i < list.length; i++) {
            var o = list[i]
            if (!o.alive) continue
            var d = Math.hypot(o.x + o.w / 2 - player.x, o.y + o.h / 2 - player.y)
            if (d > 120) continue
            if (o.kind === 'building') carve(o, o.x + o.w / 2, o.y + o.h / 2, 60)
            else if (o.kind === 'barrel') destroyBarrel(o, 2)
            else if (o.kind === 'sign' || o.kind === 'palm') destroySimple(o)
          }
          for (var h = 0; h < helis.length; h++) {
            var heli = helis[h]
            if (heli.alive && Math.hypot(heli.x - player.x, heli.y - player.y) < 110) {
              heli.alive = false
              awardDamage(6000, 1, heli.x, heli.y)
            }
          }
          for (var v = 0; v < vans.length; v++) {
            var van = vans[v]
            if (van.alive && Math.hypot(van.x - player.x, van.y - player.y) < 110) {
              van.alive = false
              awardDamage(5000, 1, van.x, van.y)
              explodeAt(van.x, van.y, 80, 0)
            }
          }
          if (boss && Math.hypot(boss.x - player.x, boss.y - player.y) < 130)
            boss.hp -= 2
          for (var k = 0; k < 2; k++)
            spawnSpark(
              player.x + rand(-40, 40),
              player.y + rand(-40, 40),
              rand(-180, 180),
              rand(-180, 180),
              0.25,
              2,
              '#9dff6b',
              'spark',
              0,
            )
        }

        function goldGuns(dt) {
          goldAcc += dt
          if (goldAcc < 0.11) return
          goldAcc = 0
          var tgt = nearestThreat(760)
          for (var i = -1; i <= 1; i += 2) {
            var s = spawnBullet(
              player.x + 32,
              player.y + i * 7,
              900,
              0,
              true,
              'gold',
              3,
              1.8,
              0,
              0,
            )
            if (tgt) {
              s.tx = tgt.x
              s.ty = tgt.y
            }
          }
          Sfx.tone(1500, 900, 0.05, 'square', 0.02)
        }

        function updateTurrets(dt) {
          var lvl = up('turrets')
          if (!lvl) return
          game.turretTick -= dt
          if (game.turretTick > 0) return
          game.turretTick =
            Math.max(0.18, 0.95 - lvl * 0.15) *
            (cheatOn('rapid') ? 0.34 : 1) *
            modMult('turret') *
            (birdPassive() === 'gun' ? 0.9 : 1)
          var tgt = nearestThreat(560)
          var s = spawnBullet(
            player.x + 28,
            player.y - 4,
            1000,
            0,
            true,
            lvl >= 4 ? 'rocket' : 'turret',
            lvl >= 4 ? 4 : 3,
            1.5,
            0,
            0,
          )
          if (tgt && lvl >= 3) {
            s.tx = tgt.x
            s.ty = tgt.y
          }
        }

        // ------------------------------------------------ new ult archetypes
        function healBurst() {
          game.hp = player.maxHp
          player.invuln = Math.max(player.invuln, 6)
          spawnPopup(player.x, player.y - 44, 'PEARL ARMOR', '#ffd6f0')
          Sfx.pickup()
        }

        function empBurst() {
          for (var i = 0; i < shots.items.length; i++) {
            var shot = shots.items[i]
            if (shot.active && !shot.friendly) shot.active = false
          }
          game.slow = Math.max(game.slow, 3)
          game.flash = 0.7
          game.shake = 22
          var list = obstacles.slice()
          for (var o = 0; o < list.length; o++) {
            var item = list[o]
            if (!item.alive) continue
            if (item.kind === 'building')
              carve(item, item.x + item.w / 2, item.y + item.h / 2, 90)
            else if (item.kind === 'barrel') destroyBarrel(item, 3)
            else if (item.kind === 'sign' || item.kind === 'palm')
              destroySimple(item)
          }
          for (var c = 0; c < cops.length; c++)
            if (cops[c].alive) {
              cops[c].alive = false
              game.counts.cops += 1
              awardDamage(2500, 1, cops[c].x, cops[c].y)
            }
          for (var h = 0; h < helis.length; h++)
            if (helis[h].alive) {
              helis[h].alive = false
              game.counts.helis += 1
              awardDamage(6000, 1, helis[h].x, helis[h].y)
            }
          for (var d = 0; d < drones.length; d++)
            if (drones[d].alive) {
              drones[d].alive = false
              game.counts.drones += 1
              awardDamage(3500, 1, drones[d].x, drones[d].y)
            }
          Sfx.emp()
        }

        function nukeBurst() {
          game.nukeFlash = 1
          game.flash = 1
          game.shake = 34
          game.hitStop = 0.08
          for (var i = 0; i < 5; i++)
            queueBlast(
              player.x + rand(80, Math.max(160, view.w - 80)),
              rand(90, Math.max(120, view.ground - 50)),
              240,
              i * 0.1,
            )
          Sfx.nuke()
        }

        function missileBarrage() {
          var pts = threatPoints()
          for (var i = 0; i < 18; i++) {
            var target = pts[i % pts.length]
            var rocket = spawnBullet(
              player.x + rand(-10, 10),
              player.y + rand(-16, 16),
              rand(220, 360),
              rand(-60, 60),
              true,
              'rocket',
              5,
              3.2,
              0,
              0,
            )
            rocket.tx = target.x + rand(-16, 16)
            rocket.ty = target.y + rand(-16, 16)
          }
          Sfx.missile()
        }

        function tornadoBurst() {
          var list = obstacles.slice()
          for (var i = 0; i < list.length; i++) {
            var item = list[i]
            if (!item.alive) continue
            if (item.kind === 'building') {
              for (var x = item.x + 24; x < item.x + item.w; x += 56)
                carve(item, x, item.y + item.h / 2, 96)
            } else if (item.kind === 'barrel') destroyBarrel(item, 3)
            else if (item.kind === 'sign' || item.kind === 'palm')
              destroySimple(item)
          }
          for (var c = 0; c < coins.items.length; c++) {
            var coin = coins.items[c]
            if (!coin.active) continue
            coin.vx += (player.x - coin.x) * 2.4
            coin.vy += (player.y - coin.y) * 2.4
          }
          for (var s = 0; s < shots.items.length; s++) {
            var shot = shots.items[s]
            if (shot.active && !shot.friendly)
              shot.vy += (view.h * 0.4 - shot.y) * 1.5
          }
          game.shake = 20
          Sfx.emp()
        }

        function drillBurst() {
          var y = player.y
          var list = obstacles.slice()
          for (var i = 0; i < list.length; i++) {
            var item = list[i]
            if (!item.alive) continue
            if (item.kind === 'building') {
              for (var x = item.x + 30; x < item.x + item.w; x += 62)
                carve(item, x, y, 72)
            } else if (item.kind === 'barrel') {
              if (item.y < y + 70 && item.y + item.h > y - 70)
                destroyBarrel(item, 3)
            } else if (item.kind === 'sign' || item.kind === 'palm')
              destroySimple(item)
          }
          for (var v = 0; v < vans.length; v++) {
            var van = vans[v]
            if (van.alive && Math.abs(van.y - y) < 90) {
              van.alive = false
              game.counts.vans += 1
              awardDamage(5200, 1, van.x, van.y)
              explodeAt(van.x, van.y, 90, 0)
            }
          }
          for (var b = 0; b < 18; b++)
            spawnSpark(
              60 + b * 70,
              y + rand(-20, 20),
              rand(120, 300),
              rand(-80, 80),
              0.4,
              4,
              '#ffd27a',
              'spark',
              200,
            )
          game.shake = 18
          Sfx.laser()
        }

        function miniNuke() {
          game.nukeFlash = 1
          game.flash = Math.min(1, game.flash + 0.55)
          game.shake = 32
          game.hitStop = 0.06
          game.slow = Math.max(game.slow, 0.9)
          Sfx.nuke()
          game.banner = 1.8
          game.bannerText = 'MINI-NUKE'
          for (var i = 0; i < 3; i++)
            queueBlast(
              player.x + rand(90, 430),
              rand(90, Math.max(120, view.ground - 50)),
              250,
              i * 0.12,
            )
          game.score += 25000
          spawnPopup(player.x + 120, player.y - 54, '+$25,000', '#ffd27a')
        }

        // ------------------------------------------------------- zone bosses
        function spawnZoneBoss(zone) {
          var def = ZONE_BOSSES[Math.floor(zone) % ZONE_BOSSES.length]
          var tier = Math.floor(zone / ZONE_BOSSES.length)
          var hp = Math.round(def.hp * (1 + tier * 0.5))
          var reward = Math.round(def.reward * (1 + tier * 0.35))
          boss = {
            kind: def.kind,
            name: def.name + (tier > 0 ? ' MK ' + (tier + 1) : ''),
            x: view.w + 280,
            y: view.h * 0.4,
            hp: hp,
            maxHp: hp,
            reward: reward,
            spin: 0,
            cool: 2.6,
            entering: true,
            hitFlash: 0,
            attack: 0,
            hitR: def.kind === 'mech' ? 74 : 66,
            rotorTop: def.kind === 'zeppelin' ? 52 : 0,
            rotorBottom: def.kind === 'zeppelin' ? 52 : 0,
          }
          game.banner = 3
          game.bannerText = def.name
          game.bossAlarm = 3
          Sfx.siren()
          announce(def.name + ' has entered the airspace.')
        }

        function spawnBoss() {
          spawnZoneBoss(game.zone)
        }

        function bossAttack(b) {
          var ang = Math.atan2(player.y - b.y, player.x - b.x)
          var i
          if (b.kind === 'yacht') {
            for (i = -1; i <= 1; i++)
              spawnBullet(
                b.x + 46,
                b.y - 34,
                Math.cos(ang + i * 0.14) * 380,
                Math.sin(ang + i * 0.14) * 380,
                false,
                'cork',
                7,
                4,
                360,
                0,
              )
            Sfx.cork()
            if (b.attack % 3 === 0) {
              beams.push({ x: b.x, y: player.y, life: 0.5, max: 0.5 })
              Sfx.laser()
            }
          } else if (b.kind === 'zeppelin') {
            spawnBullet(b.x, b.y + 42, rand(-70, 10), 120, false, 'bomb', 8, 6, 760, 0)
            if (b.attack % 2 === 0) {
              for (i = -2; i <= 2; i++)
                spawnBullet(
                  b.x - 34,
                  b.y,
                  Math.cos(ang + i * 0.1) * 320,
                  Math.sin(ang + i * 0.1) * 320,
                  false,
                  'boss',
                  6,
                  4.5,
                  0,
                  0.6,
                )
              Sfx.missile()
            } else Sfx.cork()
          } else if (b.kind === 'dredger') {
            vbeams.push({ x: b.x - 74, warn: 0.55, life: 0.5, max: 0.5 })
            vbeams.push({ x: b.x - 18, warn: 0.55, life: 0.5, max: 0.5 })
            for (i = 0; i < 4; i++)
              spawnBullet(
                b.x,
                b.y + 6,
                rand(-300, -140),
                rand(-220, 30),
                false,
                'debrisShot',
                7,
                5,
                520,
                0,
              )
            Sfx.crash()
          } else {
            vbeams.push({ x: player.x, warn: 0.7, life: 0.55, max: 0.55 })
            for (i = -1; i <= 1; i++)
              spawnBullet(
                b.x - 42,
                b.y - 44,
                Math.cos(ang + i * 0.12) * 350,
                Math.sin(ang + i * 0.12) * 350,
                false,
                'missile',
                6,
                6,
                0,
                1,
              )
            Sfx.laser()
          }
        }

        function updateBoss(dt) {
          if (!boss) return
          var b = boss
          b.spin += dt * 22
          b.hitFlash = Math.max(0, b.hitFlash - dt)
          var targetX = view.w - (b.kind === 'mech' ? 130 : 185)
          b.x += (targetX - b.x) * Math.min(1, dt * 1.6)
          if (Math.abs(b.x - targetX) < 10) b.entering = false
          var ground = view.ground
          if (b.kind === 'yacht')
            b.y = ground - 64 + Math.sin(game.time * 1.2) * 5
          else if (b.kind === 'dredger')
            b.y = ground - 72 + Math.sin(game.time * 0.9) * 4
          else if (b.kind === 'mech')
            b.y = ground - 128 + Math.sin(game.time * 0.8) * 6
          else b.y = view.h * 0.34 + Math.sin(game.time * 0.9) * 40

          if (b.hp <= 0) {
            killBoss()
            return
          }

          b.cool -= dt
          if (!b.entering && b.cool <= 0) {
            b.cool = Math.max(1.15, 2.1 - game.maxStars * 0.08)
            b.attack += 1
            bossAttack(b)
          }

          var bb = {
            x: b.x - b.hitR * 0.7,
            y: b.y - (b.kind === 'mech' ? 96 : 40),
            w: b.hitR * 1.4,
            h: b.kind === 'mech' ? 150 : 76,
          }
          if (overlap(playerBox(), bb)) {
            if (player.diving || game.ult > 0) {
              b.hp -= player.diving ? 14 : 8
              b.hitFlash = 0.3
              bounce()
              onDiveSmash()
              Sfx.crash()
            } else if (player.invuln <= 0) {
              hurt('boss')
              player.vy = -320
            }
          }
        }

        function killBoss() {
          if (!boss) return
          var b = boss
          var bx = b.x
          var by = b.y
          var reward = Math.round((b.reward || 90000) * payoutMult())
          var name = b.name || 'THE COMMISSIONER'
          boss = null
          Sfx.bigBoom()
          game.flash = 1
          game.shake = 30
          game.hitStop = 0.09
          game.score += reward
          if (game.counts) game.counts.bosses += 1
          bumpStat('bosses')
          game.gold = Math.max(game.gold, 2)
          spawnPopup(bx, by - 44, '+' + money(reward), '#ffd27a')
          game.heat = Math.max(0, game.heat - 45)
          game.bossCool = 6
          game.banner = 3
          game.bannerText = name + ' DOWN'
          game.nextBoss = Math.max(
            game.nextBoss,
            Math.ceil(game.meters / 1000) * 1000,
          )
          addRage(30)
          explodeAt(bx, by, 250, 0)
          announce(name + ' destroyed. ' + money(reward) + ' banked.')
        }

        // --------------------------------------------------- 5-star threats
        function spawnVan() {
          vans.push({
            x: view.w + 80,
            y: view.ground - 24,
            hp: 2,
            cool: rand(1.4, 2.4),
            alive: true,
          })
        }

        function updateVans(dt) {
          for (var i = 0; i < vans.length; i++) {
            var v = vans[i]
            if (!v.alive) continue
            v.x -= game.speed * 0.55 * dt
            v.cool -= dt
            if (v.cool <= 0 && v.x < view.w - 40 && v.x > player.x + 50) {
              v.cool = rand(1.7, 2.9)
              spawnBullet(v.x - 8, v.y + 2, -280, -190, false, 'spikes', 8, 4, 540, 0)
              Sfx.crash()
            }
            var bb = { x: v.x - 27, y: v.y - 18, w: 54, h: 32 }
            if (overlap(playerBox(), bb)) {
              if (player.diving || game.ult > 0) {
                v.hp -= 4
                if (v.hp <= 0) {
                  v.alive = false
                  game.counts.vans += 1
                  awardDamage(5200, 1, v.x, v.y)
                  explodeAt(v.x, v.y, 100, 0)
                  spawnCoin(v.x, v.y - 20, 600)
                }
                bounce()
              } else if (player.invuln <= 0) hurt('van')
            }
            if (v.x < -140) v.alive = false
          }
          vans = vans.filter(function (v) {
            return v.alive
          })
        }

        function spawnJet() {
          jets.push({
            x: view.w + 140,
            y: rand(80, Math.max(140, view.ground - 180)),
            hp: 2,
            bombCool: 0.5,
            alive: true,
          })
          Sfx.jet()
          game.banner = 1.4
          game.bannerText = 'AIR STRIKE'
        }

        function updateJets(dt) {
          for (var i = 0; i < jets.length; i++) {
            var j = jets[i]
            if (!j.alive) continue
            j.x -= (game.speed * 1.4 + 480) * dt
            j.bombCool -= dt
            if (j.bombCool <= 0 && j.x < view.w - 60 && j.x > 40) {
              j.bombCool = rand(0.3, 0.65)
              spawnBullet(j.x, j.y + 16, -160, 140, false, 'bomb', 7, 5, 700, 0)
              Sfx.missile()
            }
            var bb = { x: j.x - 34, y: j.y - 16, w: 68, h: 32 }
            if (overlap(playerBox(), bb) && player.invuln <= 0) {
              hurt('jet')
              j.alive = false
              game.counts.jets += 1
              awardDamage(8000, 1, j.x, j.y)
            }
            if (j.x < -180) j.alive = false
          }
          jets = jets.filter(function (j) {
            return j.alive
          })
        }

        function updateOrbital(dt) {
          game.orbit -= dt
          if (game.orbit > 0) return
          game.orbit = rand(5, 8)
          vbeams.push({ x: player.x + rand(-50, 50), warn: 1.1, life: 0.5, max: 0.5 })
          Sfx.siren()
        }

        function updateVbeams(dt) {
          for (var i = 0; i < vbeams.length; i++) {
            var b = vbeams[i]
            if (b.warn > 0) {
              b.warn -= dt
              if (b.warn <= 0) {
                b.warn = 0
                game.shake = Math.max(game.shake, 12)
                Sfx.laser()
                if (Math.abs(player.x - b.x) < 26 && player.invuln <= 0)
                  hurt('orbital')
                for (var k = 0; k < 8; k++)
                  spawnSpark(
                    b.x + rand(-10, 10),
                    rand(60, view.ground),
                    rand(-60, 60),
                    rand(-120, 120),
                    0.35,
                    3,
                    '#ff5a6e',
                    'spark',
                    0,
                  )
              }
            } else b.life -= dt
          }
          vbeams = vbeams.filter(function (b) {
            return b.life > 0
          })
        }

        function queueBlast(x, y, r, delay) {
          blasts.push({ x: x, y: y, r: r, delay: delay || 0 })
        }

        function updateBlasts(dt) {
          for (var i = 0; i < blasts.length; i++) {
            var b = blasts[i]
            b.delay -= dt
            if (b.delay <= 0) explodeAt(b.x, b.y, b.r, 0)
          }
          blasts = blasts.filter(function (b) {
            return b.delay > 0
          })
        }
