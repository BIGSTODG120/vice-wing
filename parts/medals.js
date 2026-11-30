        // =================================================================
        // MEDALS: lifetime counters, a market board, and pop-up unlock toasts.
        // =================================================================

        var shopMedals = document.getElementById('shop-medals')
        var medalToast = document.getElementById('medal-toast')
        var medalToastTimer = 0
        var medalQueue = []

        function medalValue(stat) {
          if (stat === 'crew') return profile.crew.length
          return profile.lifetime[stat] || 0
        }

        function medalOwned(id) {
          return profile.medals.indexOf(id) >= 0
        }

        function medalProgress(medal) {
          return Math.min(medal.goal, medalValue(medal.stat))
        }

        function bumpStat(key, amount) {
          profile.lifetime[key] = (profile.lifetime[key] || 0) + (amount || 1)
          checkMedals()
        }

        function noteBest(key, value) {
          if (!isFinite(value)) return
          if (value <= (profile.lifetime[key] || 0)) return
          profile.lifetime[key] = Math.round(value)
          checkMedals()
        }

        function checkMedals() {
          var unlocked = false
          for (var i = 0; i < MEDALS.length; i++) {
            var medal = MEDALS[i]
            if (medalOwned(medal.id)) continue
            if (medalValue(medal.stat) < medal.goal) continue
            profile.medals.push(medal.id)
            unlocked = true
            showMedalToast(medal)
            Sfx.medal()
          }
          if (!unlocked) return
          saveProfile()
          if (!shopEl.hidden) renderShop()
        }

        function showMedalToast(medal) {
          medalQueue.push(medal)
          if (medalToastTimer) return
          nextMedalToast()
        }

        function nextMedalToast() {
          var medal = medalQueue.shift()
          if (!medal || !medalToast) {
            medalToastTimer = 0
            return
          }
          medalToast.textContent =
            'MEDAL · ' + medal.name + ' — ' + medal.desc
          medalToast.hidden = false
          medalToast.classList.add('show')
          medalToastTimer = window.setTimeout(function () {
            medalToast.classList.remove('show')
            medalToast.hidden = true
            nextMedalToast()
          }, 2800)
        }

        function renderMedalRows(container) {
          if (!container) return
          container.replaceChildren()
          for (var i = 0; i < MEDALS.length; i++) {
            var medal = MEDALS[i]
            var owned = medalOwned(medal.id)
            var row = document.createElement('div')
            row.className = 'shop-item' + (owned ? ' equipped' : '')
            var info = document.createElement('div')
            info.className = 'shop-info'
            var name = document.createElement('div')
            name.className = 'shop-name'
            name.textContent = medal.name
            var tag = document.createElement('span')
            tag.className = 'shop-tag'
            tag.textContent = owned
              ? 'EARNED'
              : medalProgress(medal) + ' / ' + medal.goal
            name.append(tag)
            var blurb = document.createElement('p')
            blurb.className = 'shop-blurb'
            blurb.textContent = medal.desc
            info.append(name, blurb)
            var mark = document.createElement('button')
            mark.type = 'button'
            mark.className = 'buy' + (owned ? ' equipped' : '')
            mark.textContent = owned ? '★' : '☆'
            mark.disabled = true
            row.append(info, mark)
            container.append(row)
          }
        }
