        // =================================================================
        // CONTRABAND: one-shot run modifiers bought in the Black Market. Each
        // purchase is armed immediately and spent the moment the next run
        // starts, so several can be stacked into one absurd launch.
        // =================================================================

        var shopContraband = document.getElementById('shop-contraband')

        var CONTRABAND = {
          cage: {
            name: 'Rigged Cage',
            code: 'CAGE',
            cost: 365000,
            desc: 'The cage was welded badly on purpose. +2 wings at launch.',
            hp: 2,
          },
          briefcase: {
            name: 'Briefcase of Bribes',
            code: 'BRIBE',
            cost: 650000,
            desc: 'Launch with a cold meter and half the usual heat gain.',
            heatScale: 0.5,
          },
          hitlist: {
            name: 'The Hit List',
            code: 'HITLIST',
            cost: 1050000,
            desc: 'Start at three stars. Every wreck pays 80% more.',
            stars: 3,
            pay: 1.8,
          },
          parachute: {
            name: 'Golden Parachute',
            code: 'CHUTE',
            cost: 825000,
            desc: 'Executive severance package: 35% more pay for one run.',
            pay: 1.35,
          },
          nitro: {
            name: 'Nitro Drum',
            code: 'NITRO',
            cost: 525000,
            desc: 'A drum of racing fuel bolted to the tail. 30% faster city.',
            speed: 1.3,
          },
          smoke: {
            name: 'Smoke Machine',
            code: 'SMOKE',
            cost: 240000,
            desc: 'Docks fog rolls in for the whole run. Cheap cover.',
            weather: 'fog',
          },
          stormcell: {
            name: 'Storm Cell',
            code: 'CELL',
            cost: 300000,
            desc: 'A stolen weather drone follows you. Electric storm all run.',
            weather: 'storm',
          },
          drop: {
            name: 'Supply Drop',
            code: 'DROP',
            cost: 450000,
            desc: 'Three loot crates are already falling when you launch.',
            crates: 3,
          },
          clinic2: {
            name: 'Back-Alley Clinic',
            code: 'CLINIC',
            cost: 1600000,
            desc: 'A vet on standby refuses one fatal hit this run.',
            revive: 1,
          },
          riot: {
            name: 'Riot Kit',
            code: 'RIOT',
            cost: 750000,
            desc: 'Chaos events arrive three times as often.',
            chaos: 3,
          },
          plate: {
            name: 'Plate Carrier',
            code: 'PLATE',
            cost: 1300000,
            desc: 'Four extra wings and a heavier, slower airframe.',
            hp: 4,
            speed: 0.9,
          },
          vaultkey: {
            name: 'Vault Key',
            code: 'VAULT',
            cost: 1950000,
            desc: 'Double pay for the run. One wing comes off to pay for it.',
            pay: 2,
            hp: -1,
          },
          atlas: {
            name: 'Atlas of Leonida',
            code: 'ATLAS',
            cost: 2250000,
            desc: 'Launch three zones deep, straight into the bad airspace.',
            startMeters: 3000,
          },
          titanium: {
            name: 'Titanium Spine',
            code: 'SPINE',
            cost: 620000,
            desc: 'Two extra wings and a much hotter police file.',
            hp: 2,
            heatScale: 1.25,
          },
          surge: {
            name: 'Power Surge',
            code: 'SURGE',
            cost: 510000,
            desc: 'The grid behaves for one night. No chaos, 60% more pay.',
            chaos: 0,
            pay: 1.6,
          },
          grid: {
            name: 'Grid Down',
            code: 'GRID',
            cost: 430000,
            desc: 'Sabotage the substation: the run opens in a city blackout.',
            chaosStart: 'blackout',
          },
          goldplate: {
            name: 'Gold Plating',
            code: 'GOLD',
            cost: 760000,
            desc: 'Rolling gold leaf. Half again the pay, marginally slower.',
            pay: 1.5,
            speed: 0.95,
          },
          deepatlas: {
            name: 'Deep Atlas',
            code: 'DEEP',
            cost: 1450000,
            desc: 'Launch five zones deep, past Prison Island.',
            startMeters: 5000,
          },
          armada: {
            name: 'Armada Beacon',
            code: 'ARMADA',
            cost: 980000,
            desc: 'Chaos twice as often, with 30% more pay to match.',
            chaos: 2,
            pay: 1.3,
          },
          gala: {
            name: 'Black Gala Invite',
            code: 'GALA',
            cost: 1125000,
            desc: 'The city behaves for one night. No chaos, 25% more pay.',
            chaos: 0,
            pay: 1.25,
          },
        }

        var CONTRABAND_ORDER = [
          'cage',
          'smoke',
          'stormcell',
          'drop',
          'nitro',
          'briefcase',
          'riot',
          'parachute',
          'hitlist',
          'plate',
          'clinic2',
          'vaultkey',
          'atlas',
          'gala',
          'titanium',
          'surge',
          'grid',
          'goldplate',
          'deepatlas',
          'armada',
        ]

        function blankBuffs() {
          return {
            hp: 0,
            pay: 1,
            speed: 1,
            heatScale: 1,
            stars: 0,
            crates: 0,
            revive: 0,
            chaos: 1,
            startMeters: 0,
            weather: '',
            chaosStart: '',
            armed: 0,
          }
        }

        function armedCount(id) {
          var stock = profile.contraband || []
          var n = 0
          for (var i = 0; i < stock.length; i++) if (stock[i] === id) n++
          return n
        }

        // Reads every armed item, folds it into one buff package, then empties
        // the shelf. Called once per launch from startRun().
        function applyContraband() {
          var buffs = blankBuffs()
          var stock = profile.contraband || []
          var armed = []
          for (var i = 0; i < stock.length; i++) {
            var id = stock[i]
            var def = CONTRABAND[id]
            if (!def) continue
            armed.push(def.name)
            if (def.hp) buffs.hp += def.hp
            if (def.pay) buffs.pay *= def.pay
            if (def.speed) buffs.speed *= def.speed
            if (def.heatScale != null) buffs.heatScale *= def.heatScale
            if (def.stars) buffs.stars = Math.max(buffs.stars, def.stars)
            if (def.crates) buffs.crates += def.crates
            if (def.revive) buffs.revive += def.revive
            if (def.chaos != null) buffs.chaos *= def.chaos
            if (def.startMeters) buffs.startMeters = Math.max(buffs.startMeters, def.startMeters)
            if (def.weather) buffs.weather = def.weather
            if (def.chaosStart) buffs.chaosStart = def.chaosStart
          }
          buffs.armed = armed.length
          profile.contraband = []
          if (armed.length) {
            saveProfile()
            announce('Contraband spent: ' + armed.join(', ') + '.')
          }
          return buffs
        }

        function runBuff(key, fallback) {
          if (!game.buffs) return fallback
          var value = game.buffs[key]
          return value == null ? fallback : value
        }

        function buyContraband(id) {
          var def = CONTRABAND[id]
          if (!def) return
          if (profile.cash < def.cost) return
          profile.cash -= def.cost
          if (!profile.contraband) profile.contraband = []
          profile.contraband.push(id)
          saveProfile()
          refreshUI()
          renderShop()
          Sfx.pickup()
          announce(
            def.name + ' armed. It burns on your next launch — ' +
              profile.contraband.length +
              ' item(s) loaded.',
          )
        }

        function renderContrabandRows(container) {
          if (!container) return
          container.replaceChildren()
          for (var i = 0; i < CONTRABAND_ORDER.length; i++) {
            var id = CONTRABAND_ORDER[i]
            var def = CONTRABAND[id]
            var armed = armedCount(id)
            var row = document.createElement('div')
            row.className = 'shop-item' + (armed ? ' equipped' : '')
            var info = document.createElement('div')
            info.className = 'shop-info'
            var name = document.createElement('div')
            name.className = 'shop-name'
            name.textContent = def.name
            var tag = document.createElement('span')
            tag.className = 'shop-tag'
            tag.textContent = armed ? 'ARMED ×' + armed : 'ONE RUN'
            name.append(tag)
            var blurb = document.createElement('p')
            blurb.className = 'shop-blurb'
            blurb.textContent = def.desc
            info.append(name, blurb)
            var button = document.createElement('button')
            button.type = 'button'
            button.className = 'buy' + (armed ? ' equipped' : '')
            button.textContent = money(def.cost)
            button.disabled = profile.cash < def.cost
            button.addEventListener(
              'click',
              (function (cid) {
                return function () {
                  buyContraband(cid)
                }
              })(id),
            )
            row.append(info, button)
            container.append(row)
          }
        }
