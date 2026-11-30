        // --------------------------------------------------------------- state
        var player = {
          x: 0,
          y: 0,
          vy: 0,
          tilt: 0,
          invuln: 0,
          gun: 0,
          hold: 0,
          diving: false,
          maxHp: 4,
          alive: true,
          rage: 0,
        }

        var game = {
          mode: 'menu',
          time: 0,
          score: 0,
          heat: 0,
          maxStars: 0,
          hp: 4,
          combo: 0,
          comboTimer: 0,
          maxCombo: 1,
          shake: 0,
          flash: 0,
          hitStop: 0,
          spawn: 0,
          speed: 300,
          overT: 0,
          gunTick: 0,
          laserTick: 0,
          crateCool: 9,
          copCool: 4,
          heliCool: 4,
          droneCool: 5,
          blimpCool: 6,
          bossCool: 0,
          fiveStar: 0,
          bossAlarm: 0,
          banner: 0,
          bannerText: '',
          meters: 0,
          zone: 0,
          nextBoss: 1000,
          ult: 0,
          ultKind: '',
          ultTick: 0,
          slow: 0,
          gold: 0,
          smashCount: 0,
          vanCool: 5,
          jetCool: 7,
          orbit: 8,
          turretTick: 0,
          nukeFlash: 0,
          clinicCool: 8,
          revived: false,
          weather: 'clear',
          chaos: '',
          chaosT: 0,
          chaosTick: 0,
          chaosCool: 18,
          buffs: null,
          counts: blankCounts(),
        }

        function blankCounts() {
          return {
            towers: 0,
            shacks: 0,
            signs: 0,
            palms: 0,
            barrels: 0,
            cops: 0,
            helis: 0,
            drones: 0,
            vans: 0,
            jets: 0,
            blimps: 0,
            bosses: 0,
          }
        }

        var biomeIndex = 0
        var biomePrev = 0
        var biomeMix = 1
        var biomeTimer = 0

        var obstacles = []
        var helis = []
        var drones = []
        var blimps = []
        var cops = []
        var vans = []
        var jets = []
        var beams = []
        var vbeams = []
        var blasts = []
        var boss = null
        var empActive = false
        var held = false
        var trailTick = 0
        var hintTimer = 0

        function wantedStars() {
          var steps = [10, 30, 50, 70, 90]
          var count = 0
          for (var i = 0; i < steps.length; i++)
            if (game.heat >= steps[i]) count++
          return count
        }

        function comboMult() {
          return Math.min(
            5 + up('combo') * 0.6,
            1 + Math.max(0, game.combo - 1) * 0.35,
          )
        }

        function playerBox() {
          var art = currentBird().art
          var slim = art === 'flamingo' || art === 'hummingbird' ? 0.74 : 1
          var size = modMult('size') * (cheatOn('tiny') ? 0.65 : 1)
          var w = 34 * slim * size
          var h = 26 * size
          return { x: player.x - w / 2, y: player.y - h / 2, w: w, h: h }
        }

        function overlap(a, b, pad) {
          pad = pad || 0
          return (
            a.x < b.x + b.w + pad &&
            a.x + a.w + pad > b.x &&
            a.y < b.y + b.h + pad &&
            a.y + a.h + pad > b.y
          )
        }

        function craterRadius() {
          var r =
            (24 + up('payload') * 5 + (currentBird().art === 'pelican' ? 3 : 0)) *
            modMult('crater')
          return cheatOn('bigbird') ? r * 2 : r
        }

        // ------------------------------------------------------------ panels/ui
        function showPanel(name) {
          var visible = false
          for (var key in panels) {
            var active = key === name
            panels[key].hidden = !active
            if (active) visible = true
          }
          overlay.hidden = !visible
        }

        function refreshUI() {
          menuBird.textContent = currentBird().name
          menuCash.textContent = money(profile.cash)
          for (var i = 0; i < bestLabels.length; i++)
            bestLabels[i].textContent = money(profile.best)
          document.body.classList.toggle('no-crt', !profile.crt)
          updateAudioUI()
        }

        function updateAudioUI() {
          sfxButton.textContent = profile.sound ? 'SFX ON' : 'SFX OFF'
          sfxButton.setAttribute('aria-pressed', String(profile.sound))
          radioButton.textContent =
            'RADIO · ' + STATIONS[Radio.index % STATIONS.length].short
          crtButton.textContent = profile.crt ? 'CRT ON' : 'CRT OFF'
          crtButton.setAttribute('aria-pressed', String(profile.crt))
        }

        function showHint(show) {
          window.clearTimeout(hintTimer)
          if (!show) {
            playHint.classList.remove('show')
            return
          }
          playHint.classList.add('show')
          hintTimer = window.setTimeout(function () {
            playHint.classList.remove('show')
          }, 5000)
        }

        // --------------------------------------------------------------- shop
        function openShop() {
          renderShop()
          shopEl.hidden = false
          shopCloseButton.focus()
        }

        function closeShop() {
          shopEl.hidden = true
        }

        var reportEl = document.getElementById('report')
        var shopTab = 'birds'
        var shopTabs = {
          contraband: document.getElementById('tab-contraband'),
          birds: document.getElementById('tab-birds'),
          parts: document.getElementById('tab-upgrades'),
          crew: document.getElementById('tab-crew'),
          cheats: document.getElementById('tab-cheats'),
          medals: document.getElementById('tab-medals'),
        }
        var shopPanels = {
          contraband: document.getElementById('shop-panel-contraband'),
          birds: document.getElementById('shop-panel-birds'),
          parts: document.getElementById('shop-panel-upgrades'),
          crew: document.getElementById('shop-panel-crew'),
          cheats: document.getElementById('shop-panel-cheats'),
          medals: document.getElementById('shop-panel-medals'),
        }

        function setShopTab(name) {
          if (!shopPanels[name]) name = 'birds'
          shopTab = name
          if (shopEl) shopEl.setAttribute('data-tab', name)
          for (var key in shopPanels) {
            if (shopPanels[key]) shopPanels[key].hidden = key !== name
            if (shopTabs[key]) {
              shopTabs[key].classList.toggle('on', key === name)
              shopTabs[key].setAttribute('aria-selected', key === name ? 'true' : 'false')
            }
          }
        }

        function renderShop() {
          shopCash.textContent = money(profile.cash)
          shopBirds.replaceChildren()
          for (var key in BIRDS) {
            var bird = BIRDS[key]
            var owned = profile.birds.indexOf(key) >= 0
            var row = document.createElement('div')
            row.className =
              'shop-item' + (profile.bird === key ? ' equipped' : '')
            var info = document.createElement('div')
            info.className = 'shop-info'
            var name = document.createElement('div')
            name.className = 'shop-name'
            name.textContent = bird.name
            var genderTag = document.createElement('span')
            genderTag.className = 'shop-tag gender'
            genderTag.textContent = bird.gender === 'F' ? 'FEMALE' : 'MALE'
            var tag = document.createElement('span')
            tag.className = 'shop-tag'
            tag.textContent = bird.tag
            name.append(genderTag, tag)
            var blurb = document.createElement('p')
            blurb.className = 'shop-blurb'
            blurb.textContent = bird.blurb + ' Ultimate: ' + bird.ult + '.'
            info.append(name, blurb)
            var button = document.createElement('button')
            button.type = 'button'
            button.className = 'buy'
            if (profile.bird === key) {
              button.textContent = 'Equipped'
              button.disabled = true
              button.className = 'buy equipped'
            } else if (owned) {
              button.textContent = 'Equip'
              button.addEventListener(
                'click',
                (function (id) {
                  return function () {
                    equipBird(id)
                  }
                })(key),
              )
            } else {
              button.textContent = money(bird.cost)
              button.disabled = profile.cash < bird.cost
              button.addEventListener(
                'click',
                (function (id) {
                  return function () {
                    buyBird(id)
                  }
                })(key),
              )
            }
            row.append(info, button)
            shopBirds.append(row)
          }

          shopUpgrades.replaceChildren()
          var lastGroup = ''
          for (var id in UPGRADES) {
            var upgrade = UPGRADES[id]
            var level = up(id)
            var max = upgrade.costs.length
            if (upgrade.group !== lastGroup) {
              lastGroup = upgrade.group
              var heading = document.createElement('div')
              heading.className = 'shop-group'
              heading.textContent = upgrade.group
              shopUpgrades.append(heading)
            }
            var rowU = document.createElement('div')
            rowU.className = 'shop-item'
            var infoU = document.createElement('div')
            infoU.className = 'shop-info'
            var nameU = document.createElement('div')
            nameU.className = 'shop-name'
            nameU.textContent = upgrade.name
            var pips = document.createElement('span')
            pips.className = 'pips'
            for (var p = 0; p < max; p++) {
              var pip = document.createElement('i')
              if (p < level) pip.className = 'on'
              pips.append(pip)
            }
            nameU.append(pips)
            var blurbU = document.createElement('p')
            blurbU.className = 'shop-blurb'
            blurbU.textContent =
              (level < max ? 'Next: ' + upgrade.tiers[level] + '. ' : '') +
              upgrade.blurb
            infoU.append(nameU, blurbU)
            var buttonU = document.createElement('button')
            buttonU.type = 'button'
            buttonU.className = 'buy'
            if (level >= max) {
              buttonU.textContent = 'Maxed'
              buttonU.disabled = true
            } else {
              var cost = upgrade.costs[level]
              buttonU.textContent = money(cost)
              buttonU.disabled = profile.cash < cost
              buttonU.addEventListener(
                'click',
                (function (uid) {
                  return function () {
                    buyUpgrade(uid)
                  }
                })(id),
              )
            }
            rowU.append(infoU, buttonU)
            shopUpgrades.append(rowU)
          }

          renderCrewRows(shopCrew)
          renderCheatRows(shopCheats, false)
          renderMedalRows(shopMedals)
          renderContrabandRows(shopContraband)
          setShopTab(shopTab)
        }

        function buyBird(key) {
          var bird = BIRDS[key]
          if (!bird || profile.birds.indexOf(key) >= 0) return
          if (profile.cash < bird.cost) return
          profile.cash -= bird.cost
          profile.birds.push(key)
          profile.bird = key
          saveProfile()
          refreshUI()
          renderShop()
          Sfx.pickup()
          announce('Bought and equipped ' + bird.name + '.')
        }

        function equipBird(key) {
          if (profile.birds.indexOf(key) < 0) return
          profile.bird = key
          saveProfile()
          refreshUI()
          renderShop()
          announce('Now flying the ' + BIRDS[key].name + '.')
        }

        function buyUpgrade(key) {
          var upgrade = UPGRADES[key]
          if (!upgrade) return
          var level = profile.shop[key] || 0
          if (level >= upgrade.costs.length) return
          var cost = upgrade.costs[level]
          if (profile.cash < cost) return
          profile.cash -= cost
          profile.shop[key] = level + 1
          recomputeBoosts()
          saveProfile()
          refreshUI()
          renderShop()
          Sfx.pickup()
          announce(upgrade.name + ' upgraded.')
        }

        // -------------------------------------------------------------- input
        function flap() {
          player.vy = -560 - up('aero') * 20
          player.diving = false
          Sfx.ensure()
          Sfx.flap()
          for (var i = 0; i < 3; i++)
            spawnSpark(
              player.x - 20,
              player.y + rand(-6, 6),
              rand(-100, -30),
              rand(-40, 40),
              0.5,
              rand(2, 4),
              currentBird().body,
              'spark',
              0,
            )
        }

        function press() {
          Sfx.ensure()
          if (!shopEl.hidden || !cheatRoot.hidden) return
          if (game.mode === 'menu') {
            startRun()
            return
          }
          if (game.mode === 'over') {
            if (game.overT > 0.55) startRun()
            return
          }
          if (game.mode === 'paused') {
            setPaused(false)
            return
          }
          if (game.mode !== 'playing') return
          held = true
          player.hold = 0
          flap()
        }

        function release() {
          held = false
          player.hold = 0
          if (player.diving) {
            player.diving = false
            player.vy = Math.min(player.vy, -150)
          }
        }

        function setPaused(on) {
          if (on && game.mode === 'playing') {
            game.mode = 'paused'
            held = false
            player.hold = 0
            player.diving = false
            Radio.stop()
            showPanel('pause')
            announce('Paused.')
          } else if (!on && game.mode === 'paused') {
            game.mode = 'playing'
            showPanel(null)
            if (profile.sound) Radio.start()
            announce('Back in the air.')
          }
        }

        function toggleSound() {
          profile.sound = !profile.sound
          Sfx.enabled = profile.sound
          saveProfile()
          updateAudioUI()
          if (profile.sound) {
            Sfx.ensure()
            if (game.mode === 'playing') Radio.start()
          } else {
            Radio.stop()
          }
        }

        function toggleCrt() {
          profile.crt = !profile.crt
          saveProfile()
          updateAudioUI()
        }

        // ----------------------------------------------------------- game flow
        function startRun() {
          var bird = currentBird()
          game.buffs = applyContraband()
          var maxHp = Math.max(1, bird.hp + up('armor') + game.buffs.hp)
          game.mode = 'playing'
          game.time = 0
          game.score = 0
          game.heat = 0
          game.maxStars = 0
          game.combo = 0
          game.comboTimer = 0
          game.maxCombo = 1
          game.shake = 0
          game.flash = 0
          game.hitStop = 0
          game.spawn = 520
          game.speed = 300
          game.overT = 0
          game.gunTick = 0
          game.laserTick = 0
          game.crateCool = 8
          game.copCool = 3
          game.heliCool = 4
          game.droneCool = 6
          game.blimpCool = 8
          game.bossCool = 8
          game.fiveStar = 0
          game.bossAlarm = 0
          game.banner = 2.6
          game.bannerText = BIOMES[biomeIndex].name
          game.meters = 0
          game.zone = 0
          game.nextBoss = 1000
          game.ult = 0
          game.ultKind = ''
          game.ultTick = 0
          game.slow = 0
          game.gold = 0
          game.smashCount = 0
          game.vanCool = 5
          game.jetCool = 7
          game.orbit = 8
          game.turretTick = 0
          game.nukeFlash = 0
          game.clinicCool = 8
          game.revived = false
          game.chaos = ''
          game.chaosT = 0
          game.chaosTick = 0
          game.chaosCool = 18
          game.weather = game.buffs.weather || 'clear'
          if (game.buffs.stars > 0) game.heat = game.buffs.stars * 20
          if (game.buffs.startMeters > 0) game.meters = game.buffs.startMeters
          game.nextBoss = (Math.floor(game.meters / 1000) + 1) * 1000
          game.counts = blankCounts()
          game.hp = maxHp
          player.maxHp = maxHp
          player.y = view.h * 0.42
          player.vy = -120
          player.tilt = 0
          player.invuln = 1.2
          player.gun = 0
          player.diving = false
          player.hold = 0
          player.alive = true
          player.rage = up('rage') >= 4 ? 50 : 0
          spawnCrew()
          held = false
          trailTick = 0
          obstacles.length = 0
          helis.length = 0
          drones.length = 0
          blimps.length = 0
          cops.length = 0
          vans.length = 0
          jets.length = 0
          beams.length = 0
          vbeams.length = 0
          blasts.length = 0
          boss = null
          particles.clear()
          debris.clear()
          coins.clear()
          popups.clear()
          shots.clear()
          biomeIndex = 0
          biomePrev = 0
          biomeMix = 1
          biomeTimer = 0
          ensureCity(0)
          for (var cr = 0; cr < game.buffs.crates; cr++)
            obstacles.push({
              kind: 'crate',
              x: view.w * 0.5 + cr * 110,
              y: rand(90, Math.max(150, view.ground - 200)),
              w: 44,
              h: 38,
              phase: 0,
              loot: pick(['gun', 'eggs', 'screech']),
              alive: true,
            })
          mugshotImg.hidden = true
          downloadShot.hidden = false
          showPanel(null)
          showHint(true)
          if (profile.sound) {
            Sfx.ensure()
            Radio.start()
          }
          if (game.buffs.chaosStart) fireChaos(game.buffs.chaosStart)
          if (document.activeElement && document.activeElement.blur)
            document.activeElement.blur()
          announce(
            'Rampage started with the ' +
              bird.name +
              '. Property damage zero dollars.',
          )
        }

        function hurt(reason) {
          if (game.mode !== 'playing' || player.invuln > 0) return
          if (cheatOn('godmode')) {
            player.invuln = Math.max(player.invuln, 0.8)
            return
          }
          if (
            reason !== 'ground' &&
            Math.random() < (up('armor') >= 3 ? 0.35 : 0) + up('shield') * 0.05
          ) {
            player.invuln = Math.max(player.invuln, 0.7)
            spawnPopup(player.x, player.y - 34, 'DEFLECT', '#7ef3ff')
            Sfx.emp()
            return
          }
          game.hp -= 1
          player.invuln = 1.6 + up('shield') * 0.12
          game.combo = 0
          game.comboTimer = 0
          game.shake = Math.max(game.shake, 18)
          game.flash = 0.6
          game.hitStop = Math.max(game.hitStop, 0.03)
          Sfx.hurt()
          for (var i = 0; i < 12; i++)
            spawnSpark(
              player.x,
              player.y,
              rand(-220, 220),
              rand(-220, 220),
              rand(0.3, 0.7),
              rand(2, 4),
              pick(['#ff2f92', '#fff3fa', '#ff7a3c']),
              'spark',
              300,
            )
          if (game.hp <= 0) bust(reason)
          else announce(game.hp + ' wings left.')
        }

        function bust() {
          if ((up('revive') > 0 || runBuff('revive', 0) > 0) && !game.revived) {
            game.revived = true
            game.hp = player.maxHp
            player.invuln = Math.max(player.invuln, 2.5)
            game.flash = 0.4
            game.banner = 2
            game.bannerText = 'SECOND WIND'
            spawnPopup(player.x, player.y - 42, 'SECOND WIND', '#9dff6b')
            Sfx.pickup()
            announce('Second wind. The clinic pulls you back.')
            return
          }
          game.mode = 'over'
          game.overT = 0
          held = false
          player.diving = false
          player.vy = 0
          Radio.stop()
          Sfx.busted()
          game.shake = 24
          game.flash = 0.85
          for (var i = 0; i < 30; i++)
            spawnSpark(
              player.x,
              player.y,
              rand(-320, 320),
              rand(-320, 320),
              0.9,
              rand(2, 5),
              pick(['#ff2f92', '#ffd27a', '#fff3fa', '#ff8a3c']),
              'spark',
              320,
            )
          var earned = Math.round(
            game.score * (1 + up('interest') * 0.06),
          )
          profile.cash += earned
          bumpStat('runs')
          bumpStat('cash', earned)
          noteBest('bestRunCash', earned)
          noteBest('bestCombo', game.maxCombo)
          noteBest('bestDistance', game.meters)
          noteBest('bestStars', game.maxStars)
          if (earned > profile.best) profile.best = earned
          profile.scores.unshift({
            score: earned,
            stars: game.maxStars,
            bird: profile.bird,
            date: new Date().toLocaleDateString('en-US'),
          })
          profile.scores = profile.scores.slice(0, 5)
          saveProfile()
          refreshUI()
          showHint(false)
          finalScore.textContent = money(earned)
          finalNote.textContent =
            'property damage · ' +
            (game.maxStars === 0
              ? 'no stars'
              : game.maxStars + '-star wanted level') +
            ' · ' +
            Math.round(game.meters).toLocaleString('en-US') +
            'm flown'
          overEyebrow.textContent =
            game.maxStars >= 5
              ? 'Five stars · Vice City lockdown'
              : 'Busted · ' + game.maxStars + ' star heat'
          renderReport()
          mugshotImg.src = buildMugshot()
          mugshotImg.hidden = false
          downloadShot.href = mugshotImg.src
          downloadShot.hidden = false
          announce(
            'Busted. Final property damage ' +
              money(earned) +
              '. Cash banked.',
          )
          window.setTimeout(function () {
            if (game.mode === 'over') showPanel('over')
          }, 720)
        }

        function renderReport() {
          if (!reportEl) return
          reportEl.replaceChildren()
          var counts = game.counts || blankCounts()
          var rows = [
            ['Skyscrapers flattened', counts.towers],
            ['Shacks, signs & palms', counts.shacks + counts.signs + counts.palms],
            ['Barrels chained', counts.barrels],
            [
              'Pursuit units downed',
              counts.cops +
                counts.helis +
                counts.drones +
                counts.vans +
                counts.jets +
                counts.blimps,
            ],
            ['Zone bosses destroyed', counts.bosses],
            ['Best chain', game.maxCombo],
          ]
          for (var i = 0; i < rows.length; i++) {
            if (!rows[i][1]) continue
            var row = document.createElement('div')
            row.className = 'report-row'
            var label = document.createElement('span')
            label.textContent = rows[i][0]
            var value = document.createElement('b')
            value.textContent = String(rows[i][1])
            row.append(label, value)
            reportEl.append(row)
          }
        }

        function buildMugshot() {
          var cw = 620
          var ch = 760
          var c = document.createElement('canvas')
          c.width = cw
          c.height = ch
          var g = c.getContext('2d')
          var bg = g.createLinearGradient(0, 0, 0, ch)
          bg.addColorStop(0, '#1b2536')
          bg.addColorStop(1, '#090d16')
          g.fillStyle = bg
          g.fillRect(0, 0, cw, ch)

          g.strokeStyle = 'rgba(180,210,240,0.12)'
          g.lineWidth = 1
          for (var i = 0; i < 18; i++) {
            var y = 96 + i * 34
            g.beginPath()
            g.moveTo(24, y)
            g.lineTo(cw - 24, y)
            g.stroke()
            if (i % 2 === 0) {
              g.fillStyle = 'rgba(180,210,240,0.35)'
              g.font = '600 11px ' + MONO
              g.fillText(String(6 - Math.floor(i / 2)) + "'", 8, y - 4)
            }
          }

          g.fillStyle = 'rgba(10,16,26,0.92)'
          g.fillRect(0, 0, cw, 92)
          g.fillStyle = '#dcecff'
          g.font = '800 21px ' + MONO
          g.fillText('VICE CITY POLICE DEPARTMENT', 32, 40)
          g.fillStyle = 'rgba(126,243,255,0.8)'
          g.font = '700 12px ' + MONO
          g.fillText('MUGSHOT · LEONIDA COUNTY · CASE #' + (1000 + Math.floor(Math.random() * 8999)), 32, 66)

          g.save()
          g.translate(cw * 0.5, 330)
          g.rotate(-0.02)
          g.scale(3.1, 3.1)
          drawBirdShape(g, 0.7, { bird: profile.bird, dive: false, gun: 0 })
          g.restore()

          g.save()
          g.translate(430, 210)
          g.rotate(-0.18)
          g.strokeStyle = '#ff3b4e'
          g.lineWidth = 7
          g.strokeRect(-104, -30, 208, 60)
          g.fillStyle = 'rgba(255,59,78,0.16)'
          g.fillRect(-104, -30, 208, 60)
          g.fillStyle = '#ff3b4e'
          g.font = '900 40px ' + MONO
          g.textAlign = 'center'
          g.fillText('BUSTED', 0, 13)
          g.restore()
          g.textAlign = 'left'

          g.fillStyle = '#ffe08a'
          g.font = '900 46px ' + MONO
          g.fillText(money(game.score), 32, 512)
          g.fillStyle = 'rgba(220,236,255,0.6)'
          g.font = '700 12px ' + MONO
          g.fillText('TOTAL PROPERTY DAMAGE', 32, 534)

          var starsText = ''
          for (var s = 0; s < 5; s++)
            starsText += s < game.maxStars ? '★' : '☆'
          g.fillStyle = '#ffc24b'
          g.font = '700 22px ' + MONO
          g.fillText(starsText + '  WANTED', 32, 572)

          g.fillStyle = 'rgba(220,236,255,0.75)'
          g.font = '700 12px ' + MONO
          g.fillText('SUBJECT: ' + currentBird().name.toUpperCase(), 32, 608)
          g.fillText('DATE: ' + new Date().toLocaleDateString('en-US'), 32, 630)

          g.strokeStyle = 'rgba(180,210,240,0.2)'
          g.beginPath()
          g.moveTo(32, 650)
          g.lineTo(cw - 32, 650)
          g.stroke()

          g.fillStyle = 'rgba(126,243,255,0.85)'
          g.font = '800 11px ' + MONO
          g.fillText('VCPD MOST WANTED · LOCAL BOARD', 32, 674)
          g.font = '700 11px ' + MONO
          var rows = profile.scores.slice(0, 5)
          if (!rows.length)
            rows = [
              { score: game.score, stars: game.maxStars, bird: profile.bird },
            ]
          for (var r = 0; r < rows.length; r++) {
            var ry = 696 + r * 17
            g.fillStyle = 'rgba(220,236,255,0.5)'
            g.fillText(String(r + 1).padStart(2, '0'), 32, ry)
            g.fillStyle = '#dcecff'
            g.fillText(BIRDS[rows[r].bird].name, 62, ry)
            g.fillStyle = '#ffd27a'
            g.textAlign = 'right'
            g.fillText(money(rows[r].score), cw - 32, ry)
            g.textAlign = 'left'
          }

          g.fillStyle = 'rgba(220,236,255,0.3)'
          g.font = '700 10px ' + MONO
          g.fillText('VICE WING · LEONIDA DEPARTMENT OF WILDLIFE VIOLATIONS', 32, ch - 14)
          return c.toDataURL('image/png')
        }

        // ------------------------------------------------------------ spawning
        function spawnWave(dt, scroll) {
          game.crateCool -= dt
          if (game.crateCool <= 0) {
            game.crateCool =
              (rand(11, 17) / (1 + up('luck') * 0.18)) /
              (1 + up('crate') * 0.2) *
              modMult('crate')
            obstacles.push({
              kind: 'crate',
              x: view.w + 60,
              y: rand(80, Math.max(120, view.ground - 170)),
              w: 44,
              h: 38,
              phase: 0,
              loot:
                (up('luck') >= 3 || up('crate') >= 3) && Math.random() < 0.4
                  ? 'gun'
                  : pick(['gun', 'eggs', 'screech']),
              alive: true,
            })
          }

          game.spawn -= scroll * dt
          if (game.spawn > 0 || obstacles.length > 34) return

          var mix = BIOMES[biomeIndex].mix
          var total = mix.tower + mix.sign + mix.shack + mix.palm + mix.barrel
          var roll = Math.random() * total
          var type = 'barrel'
          if (roll < mix.tower) type = 'tower'
          else if (roll < mix.tower + mix.sign) type = 'sign'
          else if (roll < mix.tower + mix.sign + mix.shack) type = 'shack'
          else if (roll < mix.tower + mix.sign + mix.shack + mix.palm)
            type = 'palm'

          var x = view.w + 100
          var ground = view.ground
          if (type === 'tower' || type === 'shack') makeBuilding(type)
          else if (type === 'sign')
            obstacles.push({
              kind: 'sign',
              x: x,
              y: -6,
              w: rand(78, 124),
              h: rand(80, Math.min(200, ground * 0.4)),
              alive: true,
            })
          else if (type === 'palm') {
            var ph = Math.min(226, ground - 70)
            obstacles.push({
              kind: 'palm',
              x: x,
              y: ground - ph,
              w: 46,
              h: ph,
              alive: true,
            })
          } else
            obstacles.push({
              kind: 'barrel',
              x: x,
              y: rand(80, Math.max(120, ground - 160)),
              w: 32,
              h: 42,
              alive: true,
              burn: 0,
            })

          var stars = wantedStars()
          game.spawn = clamp(
            rand(250, 360) - stars * 12 - Math.min(60, game.time * 0.7),
            160,
            420,
          )
        }

        function makeBuilding(type) {
          var cell = type === 'tower' ? 16 : 12
          var cols = type === 'tower' ? irand(5, 8) : irand(6, 9)
          var maxRows = Math.max(4, Math.floor((view.ground - 150) / cell))
          var rows =
            type === 'tower'
              ? clamp(irand(8, 18), 5, maxRows)
              : clamp(irand(4, 8), 3, maxRows)
          var grid = new Uint8Array(cols * rows)
          grid.fill(1)
          var h = rows * cell
          var o = {
            kind: 'building',
            type: type,
            x: view.w + 100,
            y: view.ground - h,
            w: cols * cell,
            h: h,
            cell: cell,
            cols: cols,
            rows: rows,
            grid: grid,
            blocks: cols * rows,
            seed: Math.random() * 1000,
            alive: true,
            burn: 0,
          }
          obstacles.push(o)
          if (type === 'tower' && Math.random() < 0.45) {
            var count = Math.random() < 0.35 ? 2 : 1
            for (var i = 0; i < count; i++)
              obstacles.push({
                kind: 'barrel',
                x: o.x + rand(-20, o.w) + i * 42,
                y: o.y - rand(64, 110),
                w: 32,
                h: 42,
                alive: true,
                burn: 0,
              })
          }
        }

        function spawnCop() {
          cops.push({
            x: view.w + 70,
            y: view.ground + 12,
            throwT: rand(1.2, 2.2),
            alive: true,
          })
        }

        function spawnHeli() {
          helis.push({
            x: view.w + 80,
            y: clamp(player.y, 80, view.ground - 150),
            rotor: 0,
            cool: rand(1.2, 2.2),
            aim: 0,
            alive: true,
          })
          Sfx.missile()
        }

        function spawnDrone() {
          drones.push({
            x: view.w + 80,
            y: clamp(player.y, 80, view.ground - 150),
            charge: 1.3,
            targetY: player.y,
            alive: true,
          })
        }

        function spawnBlimp() {
          blimps.push({
            x: view.w + 180,
            y: rand(110, Math.max(140, view.ground - 220)),
            w: 240,
            h: 60,
            hp: 8,
            alive: true,
          })
        }

        function spawnBoss() {
          boss = {
            x: view.w + 240,
            y: view.h * 0.4,
            hp: 150,
            maxHp: 150,
            rotorTop: 52,
            rotorBottom: 52,
            spin: 0,
            cool: 2.4,
            entering: true,
            hitFlash: 0,
          }
          game.banner = 3
          game.bannerText = 'THE COMMISSIONER'
          game.bossAlarm = 3
          Sfx.siren()
          announce('The Commissioner gunship has entered the airspace.')
        }

        // ---------------------------------------------------------- destruction
        function awardDamage(unit, blocks, x, y) {
          game.combo += 1
          game.comboTimer = 2.5 + up('rage') * 0.8 + up('combo') * 0.6
          if (game.combo > game.maxCombo) game.maxCombo = game.combo
          var mult =
            comboMult() *
            (game.gold > 0 ? 3 : 1) *
            (1 + up('magnet') * 0.1) *
            payoutMult()
          var total = Math.round(unit * blocks * mult)
          game.score += total
          if (typeof addRage === 'function') addRage(0.45 + blocks * 0.06)
          game.heat = Math.min(
            100,
                          game.heat +
              (total / 1600) *
                (1 - up('heat') * 0.06) *
                modMult('heat') *
                runBuff('heatScale', 1),
          )
          spawnPopup(
            x,
            y,
            '+' + money(total),
            game.combo > 3 ? '#ffd27a' : '#fff3fa',
          )
          if (total > 800) spawnCoin(x, y, Math.min(900, Math.round(total * 0.08)))
          return total
        }

        function buildingHit(o, box) {
          if (
            box.x + box.w <= o.x ||
            box.x >= o.x + o.w ||
            box.y + box.h <= o.y ||
            box.y >= o.y + o.h
          )
            return false
          var cell = o.cell
          var c0 = Math.max(0, Math.floor((box.x - o.x) / cell))
          var c1 = Math.min(
            o.cols - 1,
            Math.floor((box.x + box.w - 1 - o.x) / cell),
          )
          var r0 = Math.max(0, Math.floor((box.y - o.y) / cell))
          var r1 = Math.min(
            o.rows - 1,
            Math.floor((box.y + box.h - 1 - o.y) / cell),
          )
          for (var r = r0; r <= r1; r++)
            for (var c = c0; c <= c1; c++)
              if (o.grid[r * o.cols + c]) return true
          return false
        }

        function carve(o, cx, cy, radius) {
          if (!o.alive || !o.grid) return 0
          var cell = o.cell
          var removed = 0
          var c0 = Math.max(0, Math.floor((cx - radius - o.x) / cell))
          var c1 = Math.min(o.cols - 1, Math.floor((cx + radius - o.x) / cell))
          var r0 = Math.max(0, Math.floor((cy - radius - o.y) / cell))
          var r1 = Math.min(o.rows - 1, Math.floor((cy + radius - o.y) / cell))
          var structure = theme ? theme.structure : BIOMES[biomeIndex].structure
          for (var r = r0; r <= r1; r++) {
            for (var c = c0; c <= c1; c++) {
              var index = r * o.cols + c
              if (!o.grid[index]) continue
              var px = o.x + c * cell + cell / 2
              var py = o.y + r * cell + cell / 2
              var dx = px - cx
              var dy = py - cy
              if (dx * dx + dy * dy > radius * radius) continue
              o.grid[index] = 0
              o.blocks -= 1
              removed += 1
              spawnDebris(
                px,
                py,
                cell,
                o.type === 'tower' ? structure.towerWindow : structure.shackBody,
                true,
              )
              if (removed % 3 === 0)
                spawnSpark(
                  px,
                  py,
                  rand(-140, 60),
                  rand(-180, 40),
                  0.45,
                  rand(2, 4),
                  structure.towerEdge,
                  'spark',
                  500,
                )
            }
          }
          if (!removed) return 0
          awardDamage(o.type === 'tower' ? 540 : 300, removed, cx, cy)
          if (o.type === 'tower' && Radio.cooldown <= 0) {
            Radio.cooldown = 4
            Radio.cycle(true)
          }
          game.shake = Math.max(
            game.shake,
            o.type === 'tower' ? 13 : 8,
          )
          game.flash = Math.min(0.7, game.flash + 0.16)
          if (profile.bird === 'zippy' && !empActive) empPulse(cx, cy)
          if (o.blocks <= 0) {
            o.alive = false
            if (o.type === 'tower') {
              game.counts.towers += 1
              bumpStat('towers')
            } else game.counts.shacks += 1
            awardDamage(7000, 1, o.x + o.w / 2, o.y + o.h / 2)
            Sfx.bigBoom()
            for (var i = 0; i < 16; i++)
              spawnDebris(
                o.x + Math.random() * o.w,
                o.y + Math.random() * o.h,
                16,
                structure.towerEdge,
                false,
              )
          }
          return removed
        }

        function explodeAt(x, y, radius, depth) {
          game.flash = Math.min(1, game.flash + 0.3)
          game.shake = Math.max(game.shake, 18)
          Sfx.boom()
          for (var i = 0; i < 18; i++)
            spawnSpark(
              x,
              y,
              rand(-340, 340),
              rand(-340, 340),
              rand(0.35, 0.85),
              rand(2, 5),
              pick(['#fff3a8', '#ffb020', '#ff5a3c', '#ff2f92']),
              'spark',
              350,
            )
          for (var k = 0; k < 6; k++)
            spawnSpark(
              x,
              y,
              rand(-90, 90),
              rand(-140, 20),
              rand(0.6, 1.1),
              rand(10, 20),
              'rgba(255,190,140,0.5)',
              'smoke',
              -40,
            )

          var list = obstacles.slice()
          for (var o = 0; o < list.length; o++) {
            var item = list[o]
            if (!item.alive) continue
            var ix = item.x + item.w / 2
            var iy = item.y + item.h / 2
            if (Math.hypot(ix - x, iy - y) > radius + Math.max(item.w, item.h) * 0.4)
              continue
            if (item.kind === 'barrel') destroyBarrel(item, depth + 1)
            else if (item.kind === 'building') carve(item, x, y, radius * 0.75)
            else if (item.kind === 'sign' || item.kind === 'palm')
              destroySimple(item)
          }
          for (var s = 0; s < shots.items.length; s++) {
            var shot = shots.items[s]
            if (shot.active && !shot.friendly)
              if (Math.hypot(shot.x - x, shot.y - y) < radius) shot.active = false
          }
          for (var c = 0; c < cops.length; c++) {
            var cop = cops[c]
            if (cop.alive && Math.hypot(cop.x - x, cop.y - y) < radius) {
              cop.alive = false
              game.counts.cops += 1
              awardDamage(2500, 1, cop.x, cop.y)
              for (var b = 0; b < 6; b++)
                spawnDebris(cop.x, cop.y, 10, '#39e6ff', true)
            }
          }
          for (var h = 0; h < helis.length; h++) {
            var heli = helis[h]
            if (heli.alive && Math.hypot(heli.x - x, heli.y - y) < radius + 20) {
              heli.alive = false
              game.counts.helis += 1
              awardDamage(6000, 1, heli.x, heli.y)
            }
          }
          for (var d = 0; d < drones.length; d++) {
            var drone = drones[d]
            if (drone.alive && Math.hypot(drone.x - x, drone.y - y) < radius + 16) {
              drone.alive = false
              game.counts.drones += 1
              awardDamage(3500, 1, drone.x, drone.y)
            }
          }
          for (var bl = 0; bl < blimps.length; bl++) {
            var blimp = blimps[bl]
            if (blimp.alive && Math.hypot(blimp.x - x, blimp.y - y) < radius + 60)
              damageBlimp(blimp, 3)
          }
        }

        function destroyBarrel(o, depth) {
          if (!o || !o.alive) return
          o.alive = false
          game.counts.barrels += 1
          bumpStat('barrels')
          var cx = o.x + o.w / 2
          var cy = o.y + o.h / 2
          awardDamage(9000, 1, cx, cy)
          if (up('salvage')) game.score += up('salvage') * 1500
          game.hitStop = Math.max(game.hitStop, 0.05)
          Sfx.boom()
          for (var i = 0; i < 14; i++)
            spawnSpark(
              cx,
              cy,
              rand(-300, 300),
              rand(-300, 300),
              rand(0.4, 0.8),
              rand(3, 6),
              pick(['#fff3a8', '#ffb020', '#ff2f92']),
              'spark',
              250,
            )
          if (depth < 3) explodeAt(cx, cy, 215 + up('boom') * 26, depth)
        }

        function destroySimple(o) {
          if (!o || !o.alive) return
          o.alive = false
          if (o.kind === 'sign') game.counts.signs += 1
          else game.counts.palms += 1
          var cx = o.x + o.w / 2
          var cy = o.y + o.h / 2
          awardDamage(o.kind === 'sign' ? 2800 : 1200, 1, cx, cy)
          Sfx.glass()
          for (var i = 0; i < 14; i++)
            spawnDebris(
              o.x + Math.random() * o.w,
              o.y + Math.random() * o.h,
              9,
              o.kind === 'palm' ? '#2f7a4a' : '#a8ecff',
              false,
            )
        }

        function empPulse(x, y) {
          if (empActive) return
          empActive = true
          Sfx.emp()
          game.shake = Math.max(game.shake, 10)
          var list = obstacles.slice()
          for (var i = 0; i < list.length; i++) {
            var o = list[i]
            if (!o.alive) continue
            var dist = Math.hypot(o.x + o.w / 2 - x, o.y + o.h / 2 - y)
            if (dist < 130) {
              if (o.kind === 'building') carve(o, x, y, 70)
              else if (o.kind === 'barrel') destroyBarrel(o, 3)
              else if (o.kind === 'sign' || o.kind === 'palm')
                destroySimple(o)
            }
          }
          for (var s = 0; s < shots.items.length; s++) {
            var shot = shots.items[s]
            if (
              shot.active &&
              !shot.friendly &&
              Math.hypot(shot.x - x, shot.y - y) < 150
            )
              shot.active = false
          }
          for (var k = 0; k < 10; k++)
            spawnSpark(x, y, rand(-260, 260), rand(-260, 260), 0.5, 3, '#9dff6b', 'spark', 120)
          empActive = false
        }

        function grantCrate(crate) {
          crate.alive = false
          Sfx.pickup()
          var label = 'MINIGUN'
          if (crate.loot === 'gun') {
            player.gun = 6 + up('ammo') * 1.2
            game.gunTick = 0
          } else if (crate.loot === 'screech') {
            label = 'SONIC SCREECH'
            screechPower()
          } else {
            label = 'CLUSTER EGGS'
            dropEggs()
          }
          spawnPopup(crate.x + crate.w / 2, crate.y - 8, label, '#7ef3ff')
          announce(label + ' online.')
        }

        function screechPower() {
          Sfx.screech()
          game.shake = 20
          game.flash = 0.45
          var list = obstacles.slice()
          for (var i = 0; i < list.length; i++) {
            var o = list[i]
            if (!o.alive) continue
            if (o.kind === 'building' && o.x < view.w + 40)
              carve(o, o.x + o.w / 2, o.y + o.h * 0.5, 92)
            else if (o.kind === 'sign' && o.x < view.w + 40) destroySimple(o)
          }
          for (var s = 0; s < shots.items.length; s++) {
            var shot = shots.items[s]
            if (shot.active && !shot.friendly) shot.active = false
          }
          for (var k = 0; k < 18; k++)
            spawnSpark(
              player.x,
              player.y,
              rand(-420, 420),
              rand(-420, 420),
              0.6,
              rand(2, 4),
              '#7ef3ff',
              'spark',
              0,
            )
        }

        function dropEggs() {
          for (var i = 0; i < 5; i++)
            spawnBullet(
              player.x + 20,
              player.y,
              rand(280, 640),
              rand(-460, -160),
              true,
              'egg',
              8,
              3,
              900,
              0,
            )
        }

        // --------------------------------------------------------------- update
        function updateBiome(dt) {
          biomeTimer += dt
          if (biomeMix < 1) biomeMix = Math.min(1, biomeMix + dt / 2.6)
          var zone = Math.floor(game.meters / 1000) % BIOMES.length
          if (zone === biomeIndex) return
          biomePrev = biomeIndex
          biomeIndex = zone
          biomeMix = 0
          biomeTimer = 0
          ensureCity(biomeIndex)
          game.zone = zone
          noteBest('bestZone', zone + 1)
          game.banner = 2.6
          game.weather = WEATHERS[zone % WEATHERS.length]
          game.bannerText =
            'ZONE ' +
            (Math.floor(game.meters / 1000) + 1) +
            ' · ' +
            BIOMES[biomeIndex].name +
            ' · ' +
            WEATHER_LABELS[game.weather]
          announce(BIOMES[biomeIndex].name + ' airspace. ' + Math.round(game.meters) + ' meters.')
        }

        function update(dt, t) {
          game.time += dt
          var stars = wantedStars()
          game.speed =
            (300 + Math.min(240, game.time * 2.6) + stars * 14) *
            currentBird().speed *
            (cheatOn('speed') ? 1.4 : 1) *
            modMult('speed') *
            runBuff('speed', 1) *
            (1 + up('afterburner') * 0.05)

          tickUltimate(dt)
          perkTick(dt)
          updateChaos(dt)

          if (held) {
            player.hold += dt
            if (player.hold > DIVE_HOLD && !player.diving) {
              player.diving = true
              player.vy = Math.max(player.vy, 240)
              game.shake = Math.max(game.shake, 5)
              Sfx.dive()
            }
          } else player.hold = 0

          var scroll = game.speed * (player.diving ? 1.55 : 1)
          var wdt = game.slow > 0 ? dt * 0.3 : dt
          world.offset += scroll * wdt
          game.meters +=
            scroll * wdt * 0.06 * modMult('advance') * (1 + up('zone') * 0.05)
          updateBiome(dt)

          player.invuln = Math.max(0, player.invuln - dt)
          player.gun = Math.max(0, player.gun - dt)
          var passive = birdPassive()
          var gravity =
            (player.diving
              ? 2300 + up('thrusters') * 120 + up('dive') * 140
              : 1500) *
            (cheatOn('moon') ? 0.32 : 1) *
            modMult('gravity') *
            (passive === 'lowg'
              ? 0.85
              : passive === 'highg'
                ? 1.12
                : passive === 'glide'
                  ? 0.92
                  : 1) *
            (passive === 'dive' && player.diving ? 1.18 : 1)
          player.vy = Math.min(
            player.diving ? 1180 + up('thrusters') * 40 : 830,
            player.vy + gravity * dt,
          )
          player.y += player.vy * dt
          if (player.y < 38) {
            player.y = 38
            player.vy = Math.max(player.vy, 50)
          }
          var floor = view.ground - 20
          if (player.y > floor) {
            player.y = floor
            player.vy = -470
            player.diving = false
            hurt('ground')
          }
          var tilt = player.diving ? 1.05 : clamp(player.vy / 1650, -0.48, 0.55)
          player.tilt += (tilt - player.tilt) * Math.min(1, dt * 9)

          trailTick -= dt
          if (player.diving && trailTick <= 0) {
            trailTick = 0.022
            spawnSpark(
              player.x - 22,
              player.y + rand(-4, 8),
              rand(-320, -140),
              rand(-60, 40),
              rand(0.25, 0.5),
              rand(3, 8),
              pick(['#ffd27a', '#ff8a3c', '#ff2f92']),
              'fire',
              -60,
            )
          }
          if (player.diving && (up('payload') >= 2 || up('thrusters') >= 3))
            napalmSweep()
          if (game.ultKind === 'slow' && game.ult > 0) lightningAura(dt)
          updateTurrets(dt)
          updateCrew(dt)

          if (player.gun > 0) {
            game.gunTick -= dt
            if (game.gunTick <= 0) {
              game.gunTick = 0.1
              spawnBullet(player.x + 42, player.y - 3, 1250, 0, true, 'bullet', 3, 1.6)
            }
          }

          if (!modFlag('nothreats')) {
          if (stars >= 1 && game.copCool <= 0 && cops.length < 2) {
            spawnCop()
            game.copCool = Math.max(3, 7 - stars)
          }
          if (stars >= 2 && !boss && game.vanCool <= 0 && vans.length < 2) {
            spawnVan()
            game.vanCool = Math.max(3.2, 8 - stars * 0.6)
          }
          if (
            stars >= 3 &&
            !boss &&
            game.heliCool <= 0 &&
            helis.length < (stars >= 4 ? 2 : 1)
          ) {
            spawnHeli()
            game.heliCool = Math.max(2.6, 6 - stars * 0.6)
          }
          if (stars >= 4 && !boss && game.droneCool <= 0 && drones.length < 2) {
            spawnDrone()
            game.droneCool = Math.max(2.8, 7 - stars * 0.7)
          }
          if (stars >= 4 && !boss && game.blimpCool <= 0 && blimps.length < 2) {
            spawnBlimp()
            game.blimpCool = rand(7, 11)
          }
          if (stars >= 5 && !boss && game.jetCool <= 0 && jets.length < 2) {
            spawnJet()
            game.jetCool = rand(4, 7)
          }
          if (stars >= 5 && !boss) updateOrbital(wdt)
          }
          if (!boss && game.meters >= game.nextBoss) {
            spawnZoneBoss(game.zone)
            game.nextBoss += 1000
          }
          game.copCool -= wdt
          game.heliCool -= wdt
          game.droneCool -= wdt
          game.blimpCool -= wdt
          game.vanCool -= wdt
          game.jetCool -= wdt
          game.bossCool -= wdt
          game.bossAlarm = Math.max(0, game.bossAlarm - dt)

          spawnWave(wdt, scroll)
          for (var i = 0; i < obstacles.length; i++)
            obstacles[i].x -= scroll * wdt
          obstacles = obstacles.filter(function (o) {
            return o.alive && o.x + o.w > -170
          })
          for (var c = 0; c < obstacles.length; c++)
            if (obstacles[c].kind === 'crate') obstacles[c].phase += dt * 3

          var box = playerBox()
          collideObstacles(box)
          updateHelis(wdt)
          updateDrones(wdt)
          updateBlimps(wdt)
          updateCops(wdt)
          updateVans(wdt)
          updateJets(wdt)
          updateShots(wdt)
          updateCoins(wdt)
          updateBeams(wdt)
          updateVbeams(wdt)
          updateBurning(wdt)
          updateBoss(wdt)
          updateBlasts(wdt)

          if (game.comboTimer > 0) {
            game.comboTimer -= dt
            if (game.comboTimer <= 0) game.combo = 0
          }
          game.heat = Math.max(0, game.heat - dt * (1.5 + up('heat') * 0.35))
          var nowStars = wantedStars()
          if (nowStars > game.maxStars) {
            game.maxStars = nowStars
            if (up('rage') >= 5) addRage(35)
          }
          Radio.intensity = clamp(nowStars + 1, 1, 4)

          Radio.cooldown = Math.max(0, Radio.cooldown - dt)
        }

        function bounce() {
          var boost = -540 - up('thrusters') * 30
          player.vy = Math.min(player.vy, boost)
          player.invuln = Math.max(player.invuln, 0.35 + up('thrusters') * 0.05)
          game.hitStop = Math.max(game.hitStop, 0.04)
        }

        function collideObstacles(box) {
          var smashed = false
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.alive) continue
            if (o.kind === 'building') {
              if (!buildingHit(o, box)) continue
              if (player.diving) {
                carve(o, player.x, player.y, craterRadius())
                bounce()
                smashed = true
              } else if (player.invuln <= 0) {
                hurt('building')
                player.y = o.y - 22
                player.vy = -420
              }
            } else if (o.kind === 'barrel') {
              if (!overlap(box, o)) continue
              destroyBarrel(o, 0)
              if (player.diving) bounce()
              else hurt('barrel')
            } else if (o.kind === 'sign') {
              if (!overlap(box, o)) continue
              if (player.diving) {
                destroySimple(o)
                bounce()
                smashed = true
              } else if (player.invuln <= 0) {
                hurt('sign')
                player.y = o.y + o.h + 24
                player.vy = 240
              }
            } else if (o.kind === 'palm') {
              if (!overlap(box, o)) continue
              if (player.invuln <= 0) {
                hurt('palm')
                player.y = o.y - 22
                player.vy = -420
              }
            } else if (o.kind === 'crate') {
              if (overlap(box, o, 6)) grantCrate(o)
            }
          }
          if (smashed && player.diving) onDiveSmash()
        }

        function napalmSweep() {
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.alive) continue
            if (o.x + o.w > player.x - 170 && o.x < player.x - 18)
              if (o.kind !== 'crate') o.burn = Math.max(o.burn || 0, 0.45)
          }
        }

        function updateBurning(dt) {
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.burn) continue
            o.burn -= dt
            if (Math.random() < 0.4)
              spawnSpark(
                o.x + Math.random() * o.w,
                o.y + Math.random() * o.h,
                rand(-40, 40),
                rand(-120, -40),
                0.4,
                rand(2, 5),
                pick(['#ffd27a', '#ff5a3c']),
                'fire',
                -40,
              )
            if (o.burn <= 0) {
              if (o.kind === 'barrel') destroyBarrel(o, 2)
              else if (o.kind === 'building') {
                carve(o, o.x + o.w / 2, o.y + o.h * 0.65, 34)
                o.burn = 0.5
                if (!o.alive) o.burn = 0
              } else if (o.kind === 'sign' || o.kind === 'palm')
                destroySimple(o)
              else o.burn = 0
            }
          }
        }

        function updateHelis(dt) {
          var stars = wantedStars()
          for (var i = 0; i < helis.length; i++) {
            var h = helis[i]
            if (!h.alive) continue
            h.rotor += dt * 26
            h.x -= game.speed * 0.7 * dt
            h.y += clamp(player.y - h.y, -80, 80) * dt * 0.8
            h.y = clamp(h.y, 70, view.ground - 120)
            if (h.aim > 0) {
              h.aim -= dt
              if (h.aim <= 0) {
                spawnBullet(
                  h.x - 24,
                  h.y + 16,
                  -(300 + stars * 30),
                  (player.y - h.y) * 0.2,
                  false,
                  'missile',
                  6,
                  7,
                  0,
                  1,
                )
                Sfx.missile()
                h.cool = Math.max(1.6, 3.2 - stars * 0.2)
              }
            } else {
              h.cool -= dt
              if (h.cool <= 0 && h.x < view.w - 20 && h.x > player.x + 120)
                h.aim = 0.55
            }
            if (h.x < -130) h.alive = false
          }
          helis = helis.filter(function (h) {
            return h.alive
          })
        }

        function updateDrones(dt) {
          for (var i = 0; i < drones.length; i++) {
            var d = drones[i]
            if (!d.alive) continue
            d.x -= game.speed * 0.45 * dt
            if (d.charge > 0) {
              d.targetY += (player.y - d.targetY) * Math.min(1, dt * 1.5)
              d.charge -= dt
              if (d.charge <= 0) {
                beams.push({ y: d.targetY, x: d.x, life: 0.34, max: 0.34 })
                Sfx.laser()
                if (
                  Math.abs(player.y - d.targetY) < 26 &&
                  player.x < d.x
                )
                  hurt('sniper')
              }
            } else {
              d.charge -= dt
            }
            if (d.x < -100 || d.charge < -1.2) d.alive = false
          }
          drones = drones.filter(function (d) {
            return d.alive
          })
        }

        function updateBlimps(dt) {
          for (var i = 0; i < blimps.length; i++) {
            var b = blimps[i]
            if (!b.alive) continue
            b.x -= game.speed * 0.28 * dt
            if (b.x < -320) b.alive = false
            var box = { x: b.x - b.w / 2, y: b.y - b.h / 2, w: b.w, h: b.h }
            if (overlap(playerBox(), box) && player.invuln <= 0) {
              hurt('blimp')
              player.y = b.y + b.h / 2 + 26
              player.vy = 260
            }
          }
          blimps = blimps.filter(function (b) {
            return b.alive
          })
        }

        function damageBlimp(b, amount) {
          if (!b || !b.alive) return
          b.hp -= amount
          b.alive = b.hp > 0
          game.flash = Math.min(0.9, game.flash + 0.15)
          for (var i = 0; i < 8; i++)
            spawnSpark(
              b.x + rand(-60, 60),
              b.y + rand(-20, 20),
              rand(-180, 180),
              rand(-180, 180),
              0.5,
              rand(2, 5),
              pick(['#ffd27a', '#ff8a3c']),
              'spark',
              200,
            )
          if (b.alive) return
          game.counts.blimps += 1
          awardDamage(15000, 1, b.x, b.y)
          Sfx.bigBoom()
          game.shake = Math.max(game.shake, 26)
          game.hitStop = Math.max(game.hitStop, 0.06)
          for (var k = 0; k < 18; k++)
            spawnDebris(b.x, b.y, 16, '#dce8ff', true)
        }

        function updateCops(dt) {
          for (var i = 0; i < cops.length; i++) {
            var c = cops[i]
            if (!c.alive) continue
            c.x -= game.speed * 0.6 * dt
            c.throwT -= dt
            if (c.throwT <= 0 && c.x < view.w - 60 && c.x > player.x) {
              c.throwT = rand(1.5, 2.6)
              var flight = 0.9
              spawnBullet(
                c.x,
                c.y - 12,
                (player.x - c.x) / flight,
                (player.y - (c.y - 12) - 0.5 * 700 * flight * flight) / flight,
                false,
                'donut',
                9,
                3,
                700,
                0,
              )
              Sfx.donut()
            }
            if (c.x < -100) c.alive = false
          }
          cops = cops.filter(function (c) {
            return c.alive
          })
        }

        function updateShots(dt) {
          for (var i = 0; i < shots.items.length; i++) {
            var s = shots.items[i]
            if (!s.active) continue
            s.life -= dt
            if (s.tx !== undefined) {
              var pdx = s.tx - s.x
              var pdy = s.ty - s.y
              var pd = Math.hypot(pdx, pdy) || 1
              s.vx += ((pdx / pd) * 640 - s.vx) * Math.min(1, dt * 7)
              s.vy += ((pdy / pd) * 640 - s.vy) * Math.min(1, dt * 7)
              s.x += s.vx * dt
              s.y += s.vy * dt
              if (pd < 26) {
                s.active = false
                explodeAt(s.x, s.y, 78, 0)
                Sfx.crash()
                continue
              }
            } else {
              if (s.gravity) s.vy += s.gravity * dt
              if (s.homing) {
                s.vy += clamp((player.y - s.y) * 2.2, -150, 150) * dt * 1.4
              }
              s.x += s.vx * dt
              s.y += s.vy * dt
            }
            s.rot += dt * 8
            if (
              s.life <= 0 ||
              s.x < -80 ||
              s.x > view.w + 120 ||
              s.y > view.ground + 60 ||
              s.y < -60
            ) {
              if (s.friendly && s.kind === 'plasma') explodeAt(s.x, s.y, 180, 0)
              else if (s.friendly && s.kind === 'egg') eggBlast(s.x, s.y)
              s.active = false
              continue
            }
            if (s.friendly) {
              shotHit(s)
            } else if (
              Math.hypot(s.x - player.x, s.y - player.y) < s.r + 15 &&
              player.invuln <= 0
            ) {
              s.active = false
              if (up('armor') >= 3 && Math.random() < 0.35) {
                spawnPopup(player.x, player.y - 34, 'DEFLECT', '#7ef3ff')
                Sfx.emp()
                continue
              }
              for (var k = 0; k < 8; k++)
                spawnSpark(
                  s.x,
                  s.y,
                  rand(-160, 160),
                  rand(-160, 160),
                  0.4,
                  3,
                  '#ffd27a',
                  'spark',
                  200,
                )
              hurt('shot')
            }
          }
        }

        function shotHit(s) {
          var box = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 }
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.alive) continue
            if (o.kind === 'building') {
              if (!overlap(box, o)) continue
              var hit = false
              var cell = o.cell
              var c0 = Math.max(0, Math.floor((s.x - o.x) / cell))
              var c1 = Math.min(o.cols - 1, Math.floor((s.x - o.x) / cell))
              var r0 = Math.max(0, Math.floor((s.y - o.y) / cell))
              var r1 = Math.min(o.rows - 1, Math.floor((s.y - o.y) / cell))
              for (var r = r0; r <= r1; r++)
                for (var c = c0; c <= c1; c++)
                  if (o.grid[r * o.cols + c]) hit = true
              if (!hit) continue
              if (s.kind === 'plasma') {
                s.active = false
                explodeAt(s.x, s.y, 190, 0)
                Sfx.bigBoom()
              } else if (s.kind === 'egg') {
                s.active = false
                eggBlast(s.x, s.y)
              } else {
                s.active = false
                carve(
                  o,
                  s.x,
                  s.y,
                  (s.kind === 'laser' ? 22 : 16) * (1 + up('guns') * 0.15),
                )
              }
              return
            }
            if (o.kind === 'barrel' && overlap(box, o, 2)) {
              s.active = false
              if (s.kind === 'egg') eggBlast(s.x, s.y)
              destroyBarrel(o, 0)
              return
            }
            if ((o.kind === 'sign' || o.kind === 'palm') && overlap(box, o)) {
              s.active = false
              destroySimple(o)
              return
            }
          }
          for (var b = 0; b < blimps.length; b++) {
            var blimp = blimps[b]
            if (!blimp.alive) continue
            var bb = {
              x: blimp.x - blimp.w / 2,
              y: blimp.y - blimp.h / 2,
              w: blimp.w,
              h: blimp.h,
            }
            if (overlap(box, bb)) {
              s.active = false
              damageBlimp(blimp, 1)
              return
            }
          }
          for (var hv = 0; hv < helis.length; hv++) {
            var hvHit = helis[hv]
            if (!hvHit.alive) continue
            if (Math.hypot(s.x - hvHit.x, s.y - hvHit.y) > 26) continue
            s.active = false
            hvHit.alive = false
            game.counts.helis += 1
            awardDamage(6000, 1, hvHit.x, hvHit.y)
            explodeAt(hvHit.x, hvHit.y, 80, 0)
            return
          }
          for (var dv = 0; dv < drones.length; dv++) {
            var dvHit = drones[dv]
            if (!dvHit.alive) continue
            if (Math.hypot(s.x - dvHit.x, s.y - dvHit.y) > 22) continue
            s.active = false
            dvHit.alive = false
            game.counts.drones += 1
            awardDamage(3500, 1, dvHit.x, dvHit.y)
            explodeAt(dvHit.x, dvHit.y, 60, 0)
            return
          }
          for (var vv = 0; vv < vans.length; vv++) {
            var vanHit = vans[vv]
            if (!vanHit.alive) continue
            if (Math.hypot(s.x - vanHit.x, s.y - vanHit.y) > 34) continue
            s.active = false
            vanHit.hp -= 1
            if (vanHit.hp <= 0) {
              vanHit.alive = false
              game.counts.vans += 1
              awardDamage(4200, 1, vanHit.x, vanHit.y)
              explodeAt(vanHit.x, vanHit.y, 90, 0)
            }
            return
          }
          for (var jv = 0; jv < jets.length; jv++) {
            var jetHit = jets[jv]
            if (!jetHit.alive) continue
            if (Math.hypot(s.x - jetHit.x, s.y - jetHit.y) > 30) continue
            s.active = false
            jetHit.hp -= 1
            if (jetHit.hp <= 0) {
              jetHit.alive = false
              game.counts.jets += 1
              awardDamage(11000, 1, jetHit.x, jetHit.y)
              explodeAt(jetHit.x, jetHit.y, 120, 0)
            }
            return
          }
          if (boss) {
            var hitY = boss.y - (boss.kind === 'mech' ? 46 : 6)
            var hitR = boss.hitR || 64
            if (Math.hypot(s.x - boss.x, s.y - hitY) < hitR) {
              s.active = false
              boss.hp -=
                (s.kind === 'plasma' ? 22 : 1.6) *
                (1 + up('boss') * 0.2 + up('guns') * 0.08)
              boss.hitFlash = 0.3
              if (s.kind === 'plasma') explodeAt(s.x, s.y, 160, 0)
              damageBossFx(s.x, s.y)
              return
            }
            if (
              boss.rotorTop > 0 &&
              Math.hypot(s.x - boss.x, s.y - (boss.y - 54)) < 26
            ) {
              s.active = false
              boss.rotorTop = Math.max(0, boss.rotorTop - 3)
              boss.hp -= 2
              damageBossFx(s.x, s.y)
              return
            }
            if (
              boss.rotorBottom > 0 &&
              Math.hypot(s.x - boss.x, s.y - (boss.y + 54)) < 26
            ) {
              s.active = false
              boss.rotorBottom = Math.max(0, boss.rotorBottom - 3)
              boss.hp -= 2
              damageBossFx(s.x, s.y)
              return
            }
          }
          for (var e = 0; e < shots.items.length; e++) {
            var other = shots.items[e]
            if (other === s || !other.active || other.friendly) continue
            if (Math.hypot(other.x - s.x, other.y - s.y) < other.r + s.r + 2) {
              s.active = false
              other.active = false
              for (var k = 0; k < 5; k++)
                spawnSpark(
                  s.x,
                  s.y,
                  rand(-120, 120),
                  rand(-120, 120),
                  0.3,
                  2,
                  '#ffd27a',
                  'spark',
                  100,
                )
              return
            }
          }
        }

        function eggBlast(x, y) {
          explodeAt(x, y, 135, 0)
          game.hitStop = Math.max(game.hitStop, 0.03)
        }

        function onDiveSmash() {
          game.smashCount += 1
          addRage(2.6)
          if (up('payload') >= 3) dropEggs()
          if (up('payload') >= 5 && game.smashCount % 10 === 0) miniNuke()
        }

        function damageBossFx(x, y) {
          for (var i = 0; i < 4; i++)
            spawnSpark(
              x,
              y,
              rand(-120, 120),
              rand(-120, 120),
              0.3,
              3,
              pick(['#ffd27a', '#ff5a3c', '#fff']),
              'spark',
              80,
            )
        }

        function updateCoins(dt) {
          for (var i = 0; i < coins.items.length; i++) {
            var c = coins.items[i]
            if (!c.active) continue
            c.life -= dt
            var vacuum = cheatOn('vacuum') || modFlag('magnet')
            var pull =
              140 +
              up('magnet') * 80 +
              (birdPassive() === 'magnet' ? 70 : 0)
            if (vacuum) pull = 100000
            if (vacuum || up('magnet') > 0) {
              var dx = player.x - c.x
              var dy = player.y - c.y
              var dist = Math.hypot(dx, dy) || 1
              if (dist < pull) {
                c.vx += (dx / dist) * (500 + up('magnet') * 120) * dt
                c.vy += (dy / dist) * (500 + up('magnet') * 120) * dt
              }
            }
            c.vy += 180 * dt
            c.vx *= 1 - Math.min(0.9, dt * 0.8)
            c.x += c.vx * dt
            c.y += c.vy * dt
            if (c.y > view.ground - 6) {
              c.y = view.ground - 6
              c.vy *= -0.4
            }
            if (Math.hypot(c.x - player.x, c.y - player.y) < 28) {
              c.active = false
              var worth = Math.round(
                c.value *
                  (1 + up('magnet') * 0.2) *
                  (1 + up('coin') * 0.25) *
                  modMult('coin'),
              )
              game.score += worth
              addRage(1.2)
              Sfx.coin()
              spawnPopup(c.x, c.y - 10, '+' + money(worth), '#ffd27a')
            } else if (c.life <= 0) c.active = false
          }
        }

        function updateBeams(dt) {
          for (var i = 0; i < beams.length; i++) {
            var b = beams[i]
            b.life -= dt
            if (
              b.life > 0 &&
              Math.abs(player.y - b.y) < 22 &&
              player.x < b.x &&
              player.invuln <= 0
            )
              hurt('beam')
          }
          beams = beams.filter(function (b) {
            return b.life > 0
          })
        }

        function updateBoss(dt) {
          if (!boss) return
          var b = boss
          b.spin += dt * 22
          b.hitFlash = Math.max(0, b.hitFlash - dt)
          b.x += (view.w - 170 - b.x) * Math.min(1, dt * 1.8)
          if (Math.abs(b.x - (view.w - 170)) < 10) b.entering = false
          b.y = view.h * 0.4 + Math.sin(game.time * 0.9) * 44

          if (b.hp <= 0) {
            killBoss()
            return
          }

          b.cool -= dt
          if (!b.entering && b.cool <= 0) {
            b.cool = Math.max(1.3, 2.2 - game.maxStars * 0.1)
            var base = Math.atan2(player.y - b.y, player.x - b.x)
            for (var i = -3; i <= 3; i++) {
              var angle = base + i * 0.12
              spawnBullet(
                b.x - 30,
                b.y,
                Math.cos(angle) * 300,
                Math.sin(angle) * 300,
                false,
                'boss',
                7,
                4,
                0,
                0,
              )
            }
            Sfx.missile()
          }

          var bodyDist = Math.hypot(player.x - b.x, player.y - b.y)
          if (bodyDist < 54 && player.invuln <= 0) hurt('boss')
          var rotors = [b.y - 54, b.y + 54]
          if (player.diving) {
            for (var r = 0; r < 2; r++) {
              if (Math.hypot(player.x - b.x, player.y - rotors[r]) < 30) {
                if (r === 0) b.rotorTop = Math.max(0, b.rotorTop - 20)
                else b.rotorBottom = Math.max(0, b.rotorBottom - 20)
                b.hp -= 12
                b.hitFlash = 0.3
                bounce()
                Sfx.crash()
                break
              }
            }
          }
        }

        function killBoss() {
          var bx = boss.x
          var by = boss.y
          boss = null
          Sfx.bigBoom()
          game.flash = 1
          game.shake = 30
          game.hitStop = 0.09
          explodeAt(bx, by, 240, 0)
          game.score += 120000
          spawnPopup(bx, by - 40, '+' + money(120000), '#ffd27a')
          game.heat = Math.max(0, game.heat - 60)
          game.bossCool = 40
          game.banner = 3
          game.bannerText = 'COMMISSIONER DOWN'
          announce('The Commissioner is down. One hundred twenty thousand banked.')
        }

        // --------------------------------------------------------------- effects
        function stepEffects(dt) {
          for (var i = 0; i < particles.items.length; i++) {
            var p = particles.items[i]
            if (!p.active) continue
            p.life -= dt
            p.vx *= 1 - Math.min(0.9, dt * 1.1)
            p.vy += p.gravity * dt
            p.x += p.vx * dt
            p.y += p.vy * dt
            if (p.life <= 0) p.active = false
          }
          for (var d = 0; d < debris.items.length; d++) {
            var b = debris.items[d]
            if (!b.active) continue
            b.life -= dt
            b.vy += b.gravity * dt
            b.x += b.vx * dt
            b.y += b.vy * dt
            b.rot += b.rotSpeed * dt
            if (b.y > view.ground) {
              b.y = view.ground
              b.vy *= -0.35
              b.vx *= 0.6
            }
            if (b.life <= 0) b.active = false
          }
          for (var u = 0; u < popups.items.length; u++) {
            var pop = popups.items[u]
            if (!pop.active) continue
            pop.life -= dt
            pop.y -= 38 * dt
            if (pop.life <= 0) pop.active = false
          }
          for (var c = 0; c < cars.length; c++) {
            var car = cars[c]
            car.x -=
              (game.mode === 'playing' ? game.speed * 1.15 : 120) * car.speed * dt
            if (car.x < -60) car.x = view.w + rand(20, 220)
          }
          game.shake *= Math.exp(-dt * 5)
          if (game.shake < 0.15) game.shake = 0
          game.flash = Math.max(0, game.flash - dt * 2.4)
          game.banner = Math.max(0, game.banner - dt)
        }
