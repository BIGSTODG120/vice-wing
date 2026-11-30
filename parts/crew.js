        // =================================================================
        // THE POSSE: hired wingmen who fly the whole run, shoot, patch wings
        // and fence loot. They stack, so a full crew is three birds wide.
        // =================================================================

        var crew = []
        var shopCrew = document.getElementById('shop-crew')

        // Only the cheapest six hired birds physically fly the wing; the rest
        // of a 120-bird payroll pays a cut of every wreck instead of crowding
        // the screen.
        var CREW_FLY_MAX = 6

        function crewActive(id) {
          return profile.crew.indexOf(id) >= 0
        }

        function crewRole(id) {
          var member = CREW[id]
          return member ? member.role : 'Gunner'
        }

        function crewPayout() {
          var lookouts = 0
          for (var i = 0; i < profile.crew.length; i++)
            if (crewRole(profile.crew[i]) === 'Lookout') lookouts++
          var payroll = Math.max(0, profile.crew.length - CREW_FLY_MAX) * 0.02
          return 1 + Math.min(3, payroll) + Math.min(0.45, lookouts * 0.03)
        }

        function hireCrew(id) {
          var member = CREW[id]
          if (!member || crewActive(id)) return
          if (profile.cash < member.cost) return
          profile.cash -= member.cost
          profile.crew.push(id)
          saveProfile()
          refreshUI()
          renderShop()
          checkMedals()
          Sfx.hire()
          announce(member.name + ' hired. The posse grows.')
        }

        function spawnCrew() {
          crew.length = 0
          for (var i = 0; i < CREW_ORDER.length; i++) {
            if (crew.length >= CREW_FLY_MAX) break
            var id = CREW_ORDER[i]
            if (!crewActive(id)) continue
            crew.push({
              id: id,
              x: player.x - 62 - crew.length * 34,
              y: player.y + 28 + crew.length * 26,
              cool: 0.7,
              downT: 0,
              bob: Math.random() * 6,
            })
          }
        }

        function updateCrew(dt) {
          if (!crew.length) return
          for (var i = 0; i < crew.length; i++) {
            var c = crew[i]
            var targetX = player.x - 58 - i * 36
            var targetY = player.y + 26 + i * 26
            c.x += (targetX - c.x) * Math.min(1, dt * 3.4)
            c.y += (targetY - c.y) * Math.min(1, dt * 3.2)
            c.bob += dt * 6
            c.y += Math.sin(c.bob) * 28 * dt
            if (c.downT > 0) {
              c.downT -= dt
              continue
            }
            for (var s = 0; s < shots.items.length; s++) {
              var shot = shots.items[s]
              if (!shot.active || shot.friendly) continue
              if (Math.hypot(shot.x - c.x, shot.y - c.y) < 30) {
                c.downT = 4
                spawnPopup(c.x, c.y - 18, 'PEELING OFF', '#7ef3ff')
                break
              }
            }
            if (c.downT > 0) continue
            c.cool -= dt
            if (c.cool > 0) continue
            var role = crewRole(c.id)
            if (role === 'Medic') {
              c.cool = 16
              if (game.hp < player.maxHp) {
                game.hp += 1
                spawnPopup(c.x, c.y - 20, 'PATCHED', '#9dff6b')
                Sfx.pickup()
              }
            } else if (role === 'Gunner') {
              c.cool = 0.62
              var target = nearestThreat(640)
              var bullet = spawnBullet(
                c.x + 16,
                c.y,
                980,
                0,
                true,
                'turret',
                3,
                1.4,
                0,
                0,
              )
              if (target) {
                bullet.tx = target.x
                bullet.ty = target.y
              }
              Sfx.tone(1200, 700, 0.05, 'square', 0.018)
            } else {
              c.cool = 1
            }
          }
        }

        function renderCrewRows(container) {
          if (!container) return
          container.replaceChildren()
          for (var i = 0; i < CREW_ORDER.length; i++) {
            var id = CREW_ORDER[i]
            var member = CREW[id]
            var owned = crewActive(id)
            var row = document.createElement('div')
            row.className = 'shop-item' + (owned ? ' equipped' : '')
            var info = document.createElement('div')
            info.className = 'shop-info'
            var name = document.createElement('div')
            name.className = 'shop-name'
            name.textContent = member.name
            var tag = document.createElement('span')
            tag.className = 'shop-tag'
            tag.textContent = member.role
            name.append(tag)
            var blurb = document.createElement('p')
            blurb.className = 'shop-blurb'
            blurb.textContent = member.blurb
            info.append(name, blurb)
            var button = document.createElement('button')
            button.type = 'button'
            button.className = 'buy' + (owned ? ' equipped' : '')
            if (owned) {
              button.textContent = 'HIRED'
              button.disabled = true
            } else {
              button.textContent = money(member.cost)
              button.disabled = profile.cash < member.cost
              button.addEventListener(
                'click',
                (function (cid) {
                  return function () {
                    hireCrew(cid)
                  }
                })(id),
              )
            }
            row.append(info, button)
            container.append(row)
          }
        }
