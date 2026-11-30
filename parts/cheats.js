        // =================================================================
        // CHEAT CODES: typed in the console (X) or the Black Market, toggled
        // live in-flight with the number keys. Any number can be equipped at
        // once, and they persist across runs in the saved profile.
        // =================================================================

        var cheatRoot = document.getElementById('cheats')
        var cheatList = document.getElementById('cheat-list')
        var cheatInput = document.getElementById('cheat-input')
        var cheatFeedback = document.getElementById('cheat-feedback')
        var cheatButton = document.getElementById('btn-cheats')
        var cheatCloseButton = document.getElementById('btn-cheat-close')
        var cheatRunButton = document.getElementById('btn-cheat-run')
        var cheatChip = document.getElementById('cheat-chip')
        var shopCheats = document.getElementById('shop-cheats')
        var shopCheatInput = document.getElementById('cheat-shop-input')
        var shopCheatButton = document.getElementById('btn-cheat-shop')
        var shopCheatFeedback = document.getElementById('cheat-shop-feedback')
        var cheatPausedRun = false

        function cheatOn(id) {
          return profile.cheats.indexOf(id) >= 0
        }

        function cheatMod(key, mode) {
          var out = mode === 'add' ? 0 : mode === 'last' ? null : 1
          for (var i = 0; i < profile.cheats.length; i++) {
            var def = CHEATS[profile.cheats[i]]
            if (!def || !def.mods) continue
            var value = def.mods[key]
            if (value === undefined) continue
            if (mode === 'add') out += value
            else if (mode === 'last') out = value
            else out *= value
          }
          return out
        }

        function modMult(key) {
          return cheatMod(key, 'mult')
        }
        function modAdd(key) {
          return cheatMod(key, 'add')
        }
        function modFlag(key) {
          return cheatMod(key, 'add') > 0
        }
        function modText(key) {
          return cheatMod(key, 'last')
        }

        function birdPassive() {
          return currentBird().passive || 'balanced'
        }

        function payoutMult() {
          return (
            (1 + up('payout') * 0.12) *
            (cheatOn('cash') ? 2 : 1) *
            (cheatOn('glass') ? 3 : 1) *
            (birdPassive() === 'rich' ? 1.08 : 1) *
            crewPayout() *
            modMult('payout') *
            runBuff('pay', 1) *
            (game.chaos === 'double' ? 1.6 : 1)
          )
        }

        function toggleCheat(id) {
          if (!CHEATS[id]) return
          var at = profile.cheats.indexOf(id)
          var on = at < 0
          if (on) profile.cheats.push(id)
          else profile.cheats.splice(at, 1)
          saveProfile()
          Sfx.cheat(on)
          if (game.mode === 'playing')
            spawnPopup(
              player.x,
              player.y - 46,
              (on ? 'CHEAT ON · ' : 'CHEAT OFF · ') + CHEATS[id].code,
              on ? '#ffd27a' : '#7ef3ff',
            )
          announce(
            'Cheat ' +
              CHEATS[id].name +
              (on ? ' equipped.' : ' removed.') +
              ' ' +
              profile.cheats.length +
              ' live.',
          )
          refreshCheatChip()
          if (!cheatRoot.hidden) renderCheatRows(cheatList, true)
          else if (!shopEl.hidden) renderShop()
        }

        function toggleCheatAt(index) {
          var id = CHEAT_ORDER[index]
          if (!id) return false
          toggleCheat(id)
          return true
        }

        function enterCheat(raw, surface) {
          var feedback = surface || cheatFeedback
          var input = feedback === shopCheatFeedback ? shopCheatInput : cheatInput
          var code = String(raw || '')
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, '')
          if (!code) return false
          for (var id in CHEATS) {
            if (CHEATS[id].code !== code) continue
            toggleCheat(id)
            if (feedback)
              feedback.textContent =
                CHEATS[id].code +
                ' → ' +
                CHEATS[id].name +
                ' ' +
                (cheatOn(id) ? 'ON' : 'OFF')
            if (input) input.value = ''
            return true
          }
          if (feedback) feedback.textContent = 'NO SUCH CODE: ' + code
          Sfx.hurt()
          return false
        }

        function renderCheatRows(container, inGame) {
          if (!container) return
          container.replaceChildren()
          for (var i = 0; i < CHEAT_ORDER.length; i++) {
            var id = CHEAT_ORDER[i]
            var cheat = CHEATS[id]
            var on = cheatOn(id)
            var row = document.createElement('div')
            row.className = 'shop-item cheat-row' + (on ? ' equipped' : '')
            var info = document.createElement('div')
            info.className = 'shop-info'
            var name = document.createElement('div')
            name.className = 'shop-name'
            name.textContent = cheat.name
            var code = document.createElement('span')
            code.className = 'cheat-code'
            code.textContent = cheat.code
            name.append(code)
            var blurb = document.createElement('p')
            blurb.className = 'shop-blurb'
            blurb.textContent = cheat.desc + (inGame ? ' · key ' + (i + 1) : '')
            info.append(name, blurb)
            var button = document.createElement('button')
            button.type = 'button'
            button.className = 'buy' + (on ? ' equipped' : '')
            button.textContent = on ? 'ON' : 'OFF'
            button.addEventListener(
              'click',
              (function (cid) {
                return function () {
                  toggleCheat(cid)
                }
              })(id),
            )
            row.append(info, button)
            container.append(row)
          }
        }

        function refreshCheatUI() {
          if (!cheatRoot || cheatRoot.hidden) return
          renderCheatRows(cheatList, true)
        }

        function refreshCheatChip() {
          if (!cheatChip) return
          var show = game.mode === 'playing' && profile.cheats.length > 0
          cheatChip.hidden = !show
          if (!show) return
          var text = 'CHEATS · '
          for (var i = 0; i < profile.cheats.length; i++) {
            var cheat = CHEATS[profile.cheats[i]]
            if (cheat) text += cheat.code + ' '
          }
          text = text.replace(/\s+$/, '')
          if (cheatChip.textContent !== text) cheatChip.textContent = text
        }

        function openCheats() {
          if (!cheatRoot || !cheatRoot.hidden) return
          cheatPausedRun = game.mode === 'playing'
          if (cheatPausedRun) {
            game.mode = 'paused'
            held = false
            player.hold = 0
            player.diving = false
            Radio.stop()
            showPanel(null)
          }
          cheatRoot.hidden = false
          if (cheatFeedback) cheatFeedback.textContent = ''
          renderCheatRows(cheatList, true)
          refreshCheatChip()
          if (cheatInput) {
            cheatInput.value = ''
            cheatInput.focus()
          }
        }

        function closeCheats() {
          if (!cheatRoot || cheatRoot.hidden) return
          cheatRoot.hidden = true
          if (cheatFeedback) cheatFeedback.textContent = ''
          if (cheatPausedRun && game.mode === 'paused') setPaused(false)
          cheatPausedRun = false
          refreshCheatChip()
        }

        var cheatLaserAcc = 0
        var cheatRainbowAcc = 0
        var RAINBOW = [
          '#ff2f92',
          '#ff8a3c',
          '#ffe066',
          '#9dff6b',
          '#39e6ff',
          '#a759ff',
        ]

        // Cheats that keep applying every frame, plus the Black Clinic heal.
        function perkTick(dt) {
          if (cheatOn('godmode') || modFlag('god'))
            player.invuln = Math.max(player.invuln, 0.8)
          if (cheatOn('fury') || modFlag('rage')) player.rage = 100
          if (cheatOn('nopolice') || modMult('heat') === 0) game.heat = 0
          var stars = modAdd('stars')
          if (stars > 0)
            game.heat = Math.max(game.heat, stars >= 5 ? 95 : 72)
          if (cheatOn('bullet') || modFlag('slow'))
            game.slow = Math.max(game.slow, 0.25)
          if (cheatOn('gunship') || modFlag('gun'))
            player.gun = Math.max(player.gun, 4)

          var wantMax =
            currentBird().hp +
            up('armor') +
            (cheatOn('bigwings') ? 4 : 0) +
            modAdd('wings') +
            runBuff('hp', 0)
          if (cheatOn('glass')) wantMax = 1
          if (wantMax < 1) wantMax = 1
          if (player.maxHp !== wantMax) {
            player.maxHp = wantMax
            game.hp = Math.min(game.hp, wantMax)
          }

          if (cheatOn('laser') || modFlag('laser')) {
            cheatLaserAcc += dt
            if (cheatLaserAcc >= 0.45) {
              cheatLaserAcc = 0
              var target = nearestThreat(720)
              var bolt = spawnBullet(
                player.x + 26,
                player.y,
                1500,
                0,
                true,
                'laser',
                3,
                1.2,
                0,
                0,
              )
              if (target) {
                bolt.tx = target.x
                bolt.ty = target.y
              }
              Sfx.laser()
            }
          } else cheatLaserAcc = 0

          if (cheatOn('rainbow') || modFlag('rainbow')) {
            cheatRainbowAcc += dt
            if (cheatRainbowAcc >= 0.035) {
              cheatRainbowAcc = 0
              spawnSpark(
                player.x - 24,
                player.y + rand(-6, 8),
                rand(-250, -90),
                rand(-40, 40),
                0.5,
                rand(2, 4),
                RAINBOW[Math.floor(game.time * 12) % RAINBOW.length],
                'spark',
                0,
              )
            }
          } else cheatRainbowAcc = 0

          var clinic = up('clinic')
          if (clinic <= 0) return
          game.clinicCool -= dt
          if (game.clinicCool > 0 || game.hp >= player.maxHp) return
          game.hp += 1
          game.clinicCool = Math.max(9, 30 - clinic * 4)
          spawnPopup(player.x, player.y - 40, '+1 WING · CLINIC', '#9dff6b')
          Sfx.pickup()
        }
