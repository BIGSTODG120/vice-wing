        // ------------------------------------------------------------ rendering
        function drawStars(t) {
          for (var i = 0; i < stars.length; i++) {
            var s = stars[i]
            ctx.globalAlpha = Math.max(
              0.08,
              0.4 + 0.45 * Math.sin(t * 1.4 + s.phase),
            )
            ctx.fillStyle = '#ffe8ff'
            ctx.fillRect(s.x, s.y, s.r, s.r)
          }
          ctx.globalAlpha = 1
        }

        function drawSun(t) {
          var r = Math.min(view.w, view.ground) * 0.18
          var cx = view.w * 0.73
          var cy = view.ground * 0.44
          var gradient = ctx.createLinearGradient(0, cy - r, 0, cy + r)
          gradient.addColorStop(0, theme.sun[0])
          gradient.addColorStop(0.45, theme.sun[1])
          gradient.addColorStop(1, theme.sun[2])
          ctx.save()
          ctx.beginPath()
          ctx.arc(cx, cy, r, 0, TAU)
          ctx.clip()
          ctx.fillStyle = gradient
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
          ctx.fillStyle = 'rgba(12,6,28,0.78)'
          for (var i = 0; i < 7; i++) {
            var y = cy + r * 0.04 + i * r * 0.14
            ctx.fillRect(cx - r, y, r * 2, r * 0.045 + i * r * 0.012)
          }
          ctx.restore()

          ctx.save()
          ctx.globalAlpha = 0.32 + Math.sin(t * 1.2) * 0.06
          ctx.shadowColor = theme.neon
          ctx.shadowBlur = 55
          ctx.strokeStyle = theme.sun[2]
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(cx, cy, r, 0, TAU)
          ctx.stroke()
          ctx.restore()
        }

        function drawClouds(t) {
          for (var i = 0; i < clouds.length; i++) {
            var c = clouds[i]
            var span = view.w + 320
            var x = (((c.x - t * c.speed) % span) + span) % span - 160
            ctx.fillStyle = rgba(theme.fog, 0.1)
            ctx.beginPath()
            ctx.ellipse(x, c.y, 70 * c.scale, 13 * c.scale, 0, 0, TAU)
            ctx.ellipse(
              x + 36 * c.scale,
              c.y - 8 * c.scale,
              44 * c.scale,
              11 * c.scale,
              0,
              0,
              TAU,
            )
            ctx.fill()
          }
        }

        function drawCity() {
          ctx.imageSmoothingEnabled = false
          if (biomeMix < 1 && biomePrev !== biomeIndex)
            drawCitySet(cityCache[biomePrev], 1 - biomeMix)
          drawCitySet(
            cityCache[biomeIndex],
            biomeMix < 1 && biomePrev !== biomeIndex ? biomeMix : 1,
          )
          ctx.imageSmoothingEnabled = true
        }

        function drawFog() {
          if (theme.fogAlpha <= 0.002) return
          var top = view.ground * 0.5
          var gradient = ctx.createLinearGradient(0, top, 0, view.ground)
          gradient.addColorStop(0, rgba(theme.fog, 0))
          gradient.addColorStop(1, rgba(theme.fog, theme.fogAlpha))
          ctx.fillStyle = gradient
          ctx.fillRect(0, top, view.w, view.ground - top)
        }

        function drawGround() {
          var g = view.ground
          var h = view.h
          var w = view.w
          ctx.fillStyle = theme.road
          ctx.fillRect(-40, g, w + 80, h - g + 40)

          var vanishX = w * 0.73
          ctx.strokeStyle = rgba(theme.neon, 0.16)
          ctx.lineWidth = 1
          for (var i = -6; i <= 6; i++) {
            ctx.beginPath()
            ctx.moveTo(vanishX + i * 30, g)
            ctx.lineTo(vanishX + i * 210, h + 20)
            ctx.stroke()
          }

          var shift = (world.offset / 90) % 1
          for (var k = 0; k < 6; k++) {
            var p = (k + shift) / 6
            var y = g + Math.pow(p, 2.1) * (h - g)
            ctx.strokeStyle = rgba(theme.neon, 0.05 + p * 0.22)
            ctx.beginPath()
            ctx.moveTo(0, y)
            ctx.lineTo(w, y)
            ctx.stroke()
          }

          ctx.save()
          ctx.shadowColor = theme.neon
          ctx.shadowBlur = 24
          ctx.fillStyle = theme.neon
          ctx.fillRect(0, g - 2, w, 3)
          ctx.restore()

          ctx.save()
          ctx.shadowColor = theme.accent
          ctx.shadowBlur = 14
          ctx.fillStyle = rgba(theme.accent, 0.4)
          ctx.fillRect(0, g + 21, w, 1)
          ctx.restore()
        }

        function drawCars() {
          for (var i = 0; i < cars.length; i++) {
            var car = cars[i]
            var y = view.ground + car.lane
            ctx.globalAlpha = 0.85
            ctx.fillStyle = car.color
            ctx.fillRect(car.x, y, 30, 10)
            ctx.fillRect(car.x + 7, y - 4, 15, 5)
            ctx.globalAlpha = 1
            ctx.fillStyle = '#ffe6a8'
            ctx.fillRect(car.x + 27, y + 2, 4, 3)
          }
        }

        function drawCops() {
          for (var i = 0; i < cops.length; i++) {
            var cop = cops[i]
            if (!cop.alive) continue
            var y = cop.y
            ctx.fillStyle = '#1a2438'
            ctx.fillRect(cop.x - 22, y - 12, 44, 12)
            ctx.fillRect(cop.x - 14, y - 18, 24, 7)
            ctx.fillStyle = '#e8f4ff'
            ctx.fillRect(cop.x - 9, y - 10, 18, 6)
            var blink = Math.sin(game.time * 10) > 0
            ctx.fillStyle = blink ? '#ff3b4e' : '#39a8ff'
            ctx.fillRect(cop.x - 2, y - 21, 6, 4)
            ctx.fillStyle = '#39e6ff'
            ctx.fillRect(cop.x - 26, y - 5, 5, 3)
          }
        }

        function drawBuilding(o) {
          var st = theme.structure
          var body = o.type === 'tower' ? st.towerBody : st.shackBody
          var win = o.type === 'tower' ? st.towerWindow : st.shackGlow
          var cell = o.cell
          var seed = Math.floor(o.seed)
          for (var r = 0; r < o.rows; r++) {
            for (var c = 0; c < o.cols; c++) {
              if (!o.grid[r * o.cols + c]) continue
              var x = o.x + c * cell
              var y = o.y + r * cell
              if (x > view.w + 10 || x + cell < -10) continue
              ctx.fillStyle = body
              ctx.fillRect(x, y, cell - 1, cell - 1)
              if ((r * 7 + c * 13 + seed) % 5 === 0) {
                ctx.globalAlpha = 0.55
                ctx.fillStyle = win
                ctx.fillRect(x + cell * 0.24, y + cell * 0.28, cell * 0.42, cell * 0.34)
                ctx.globalAlpha = 1
              } else if (o.type === 'tower' && (r + c) % 3 === 0) {
                ctx.globalAlpha = 0.22
                ctx.fillStyle = st.towerEdge
                ctx.fillRect(x + 1, y + 1, cell - 3, 1)
                ctx.globalAlpha = 1
              }
            }
          }
          ctx.save()
          ctx.globalAlpha = 0.22
          ctx.fillStyle = o.type === 'tower' ? st.towerEdge : st.shackRoof
          ctx.fillRect(o.x, o.y, o.w, 2)
          ctx.restore()
        }

        function drawSign(o) {
          var st = theme.structure
          ctx.strokeStyle = rgba(st.signBody, 0.9)
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(o.x + o.w * 0.25, 0)
          ctx.lineTo(o.x + o.w * 0.25, o.y + 10)
          ctx.moveTo(o.x + o.w * 0.75, 0)
          ctx.lineTo(o.x + o.w * 0.75, o.y + 10)
          ctx.stroke()

          ctx.fillStyle = st.signBody
          ctx.fillRect(o.x, o.y, o.w, o.h)
          ctx.save()
          ctx.shadowColor = st.signEdge
          ctx.shadowBlur = 16
          ctx.strokeStyle = st.signEdge
          ctx.lineWidth = 2.5
          ctx.strokeRect(o.x + 3, o.y + 3, o.w - 6, o.h - 6)
          ctx.fillStyle = theme.neon
          var rows = Math.max(1, Math.floor((o.h - 26) / 26))
          for (var i = 0; i < rows; i++)
            ctx.fillRect(o.x + 14, o.y + 16 + i * 26, o.w - 28, 8)
          ctx.restore()
        }

        function drawPalm(o) {
          var baseX = o.x + o.w / 2
          var baseY = o.y + o.h
          var topX = o.x + o.w / 2 - 8
          var topY = o.y + 12
          ctx.lineCap = 'round'
          ctx.strokeStyle = '#221028'
          ctx.lineWidth = 7
          ctx.beginPath()
          ctx.moveTo(baseX, baseY)
          ctx.quadraticCurveTo(baseX + 8, baseY - o.h * 0.55, topX, topY)
          ctx.stroke()
          ctx.strokeStyle = rgba(theme.neon, 0.45)
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(baseX - 2, baseY)
          ctx.quadraticCurveTo(baseX + 6, baseY - o.h * 0.55, topX - 2, topY)
          ctx.stroke()
          ctx.strokeStyle = '#221028'
          ctx.lineWidth = 5
          for (var i = 0; i < 6; i++) {
            var angle = -Math.PI + (i / 5) * Math.PI
            ctx.beginPath()
            ctx.moveTo(topX, topY)
            ctx.quadraticCurveTo(
              topX + Math.cos(angle) * 28,
              topY + Math.sin(angle) * 22 - 6,
              topX + Math.cos(angle) * 48,
              topY + Math.sin(angle) * 34 + 8,
            )
            ctx.stroke()
          }
          ctx.fillStyle = theme.neon
          for (var c = 0; c < 3; c++) {
            ctx.beginPath()
            ctx.arc(topX + (c - 1) * 5, topY + 8, 2.6, 0, TAU)
            ctx.fill()
          }
        }

        function drawBarrel(o, t) {
          ctx.save()
          var pulse = 0.5 + 0.5 * Math.sin(t * 6 + o.x)
          ctx.shadowColor = '#ff3b2f'
          ctx.shadowBlur = 12 + pulse * 14
          var gradient = ctx.createLinearGradient(o.x, 0, o.x + o.w, 0)
          gradient.addColorStop(0, '#8d1a12')
          gradient.addColorStop(0.45, '#e0392a')
          gradient.addColorStop(1, '#7d150f')
          ctx.fillStyle = gradient
          ctx.beginPath()
          ctx.roundRect(o.x, o.y, o.w, o.h, 5)
          ctx.fill()
          ctx.restore()
          ctx.fillStyle = 'rgba(255,214,90,0.9)'
          ctx.fillRect(o.x, o.y + 7, o.w, 4)
          ctx.fillRect(o.x, o.y + o.h - 11, o.w, 4)
          ctx.save()
          ctx.fillStyle = '#ffd94a'
          ctx.font = '900 13px ' + MONO
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('!', o.x + o.w / 2, o.y + o.h / 2 + 1)
          ctx.restore()
        }

        function drawCrate(o) {
          ctx.save()
          ctx.translate(o.x + o.w / 2, o.y + o.h / 2 + Math.sin(o.phase) * 4)
          ctx.rotate(Math.sin(o.phase * 0.6) * 0.07)
          ctx.shadowColor = theme.accent
          ctx.shadowBlur = 22
          ctx.fillStyle = 'rgba(8,36,56,0.92)'
          ctx.strokeStyle = theme.accent
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.roundRect(-o.w / 2, -o.h / 2, o.w, o.h, 8)
          ctx.fill()
          ctx.stroke()
          ctx.shadowBlur = 0
          ctx.fillStyle = theme.accent
          if (o.loot === 'gun') {
            ctx.fillRect(-12, -2, 20, 5)
            ctx.fillRect(-2, -8, 5, 8)
            ctx.fillRect(6, -1, 9, 3)
          } else if (o.loot === 'screech') {
            ctx.strokeStyle = theme.accent
            ctx.lineWidth = 2
            for (var r = 1; r <= 3; r++) {
              ctx.beginPath()
              ctx.arc(-6, 0, r * 5, -0.75, 0.75)
              ctx.stroke()
            }
          } else {
            for (var e = 0; e < 3; e++) {
              ctx.beginPath()
              ctx.ellipse(-8 + e * 8, e % 2 ? -3 : 3, 4, 5, 0, 0, TAU)
              ctx.fill()
            }
          }
          ctx.restore()
        }

        function drawObstacles(t) {
          for (var i = 0; i < obstacles.length; i++) {
            var o = obstacles[i]
            if (!o.alive) continue
            if (o.x > view.w + 70 || o.x + o.w < -40) continue
            if (o.kind === 'building') drawBuilding(o)
            else if (o.kind === 'sign') drawSign(o)
            else if (o.kind === 'palm') drawPalm(o)
            else if (o.kind === 'barrel') drawBarrel(o, t)
            else if (o.kind === 'crate') drawCrate(o)
          }
        }

        function drawHelis() {
          for (var i = 0; i < helis.length; i++) {
            var h = helis[i]
            if (!h.alive) continue
            if (h.aim > 0) {
              ctx.save()
              ctx.globalAlpha = 0.35 + Math.sin(game.time * 22) * 0.2
              ctx.strokeStyle = '#ff3b4e'
              ctx.lineWidth = 1.5
              ctx.setLineDash([6, 6])
              ctx.beginPath()
              ctx.moveTo(h.x - 24, h.y + 16)
              ctx.lineTo(player.x, player.y)
              ctx.stroke()
              ctx.setLineDash([])
              ctx.restore()
            }
            ctx.save()
            ctx.translate(h.x, h.y)
            ctx.fillStyle = '#1a1030'
            ctx.fillRect(16, -4, 34, 6)
            ctx.fillStyle = '#241640'
            ctx.strokeStyle = theme.accent
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.ellipse(0, 0, 24, 14, 0, 0, TAU)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = rgba(theme.accent, 0.35)
            ctx.beginPath()
            ctx.ellipse(-9, -2, 9, 7, 0, 0, TAU)
            ctx.fill()
            ctx.strokeStyle = 'rgba(200,220,255,0.5)'
            ctx.lineWidth = 2
            var spin = Math.sin(h.rotor) * 26
            ctx.beginPath()
            ctx.moveTo(-spin, -18)
            ctx.lineTo(spin, -18)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(0, -18)
            ctx.lineTo(0, -10)
            ctx.stroke()
            ctx.strokeStyle = theme.accent
            ctx.beginPath()
            ctx.moveTo(-14, 12)
            ctx.lineTo(14, 12)
            ctx.stroke()
            ctx.restore()
          }
        }

        function drawDrones() {
          for (var i = 0; i < drones.length; i++) {
            var d = drones[i]
            if (!d.alive) continue
            if (d.charge > 0) {
              ctx.save()
              ctx.globalAlpha = 0.3 + (1.3 - d.charge) * 0.45
              ctx.strokeStyle = '#ff3b4e'
              ctx.lineWidth = 1.5
              ctx.beginPath()
              ctx.moveTo(d.x, d.y)
              ctx.lineTo(0, d.targetY)
              ctx.stroke()
              ctx.restore()
            }
            ctx.save()
            ctx.translate(d.x, d.y)
            ctx.fillStyle = '#1b2436'
            ctx.strokeStyle = '#ff5a6e'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.roundRect(-16, -10, 32, 18, 5)
            ctx.fill()
            ctx.stroke()
            ctx.strokeStyle = 'rgba(200,220,255,0.5)'
            ctx.lineWidth = 2
            for (var r = 0; r < 2; r++) {
              var sx = r === 0 ? -18 : 18
              ctx.beginPath()
              ctx.moveTo(sx, -14 + Math.sin(game.time * 30) * 3)
              ctx.lineTo(sx + 10, -14 + Math.sin(game.time * 30) * 3)
              ctx.stroke()
            }
            ctx.fillStyle = '#ff3b4e'
            ctx.beginPath()
            ctx.arc(0, 2, 3, 0, TAU)
            ctx.fill()
            ctx.restore()
          }
        }

        function drawBlimps() {
          for (var i = 0; i < blimps.length; i++) {
            var b = blimps[i]
            if (!b.alive) continue
            ctx.save()
            ctx.translate(b.x, b.y)
            ctx.fillStyle = '#2a3550'
            ctx.strokeStyle = theme.accent
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.ellipse(0, 0, b.w / 2, b.h / 2, 0, 0, TAU)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = rgba(theme.accent, 0.35)
            ctx.beginPath()
            ctx.ellipse(-30, -6, 30, 8, 0, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#1a2438'
            ctx.fillRect(-22, b.h / 2 - 4, 44, 16)
            ctx.fillStyle = theme.neon
            ctx.fillRect(-18, b.h / 2 + 4, 36, 3)
            ctx.fillStyle = '#ff3b4e'
            ctx.beginPath()
            ctx.arc(0, -b.h / 2 + 8, 3, 0, TAU)
            ctx.fill()
            ctx.restore()
          }
        }

        function drawBeams() {
          for (var i = 0; i < beams.length; i++) {
            var b = beams[i]
            var alpha = clamp(b.life / b.max, 0, 1)
            ctx.save()
            ctx.globalAlpha = alpha
            ctx.shadowColor = '#ff3b4e'
            ctx.shadowBlur = 22
            ctx.fillStyle = '#ffd6dd'
            ctx.fillRect(0, b.y - 2, b.x, 4)
            ctx.fillStyle = 'rgba(255,59,78,0.35)'
            ctx.fillRect(0, b.y - 7, b.x, 14)
            ctx.restore()
          }
        }

        function drawShots() {
          for (var i = 0; i < shots.items.length; i++) {
            var s = shots.items[i]
            if (!s.active) continue
            if (s.kind === 'bullet') {
              ctx.save()
              ctx.shadowColor = '#ffe08a'
              ctx.shadowBlur = 10
              ctx.fillStyle = '#fff3c4'
              ctx.fillRect(s.x - 10, s.y - 2, 14, 3)
              ctx.restore()
            } else if (s.kind === 'laser') {
              ctx.save()
              ctx.shadowColor = theme.accent
              ctx.shadowBlur = 12
              ctx.fillStyle = theme.accent
              ctx.fillRect(s.x - 16, s.y - 1.5, 22, 3)
              ctx.restore()
            } else if (s.kind === 'missile') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.shadowColor = '#ff5a3c'
              ctx.shadowBlur = 14
              ctx.fillStyle = '#ffd27a'
              ctx.beginPath()
              ctx.ellipse(0, 0, 9, 4, 0, 0, TAU)
              ctx.fill()
              ctx.fillStyle = '#ff2f55'
              ctx.beginPath()
              ctx.moveTo(-8, -4)
              ctx.lineTo(-16 - Math.random() * 8, 0)
              ctx.lineTo(-8, 4)
              ctx.closePath()
              ctx.fill()
              ctx.restore()
            } else if (s.kind === 'donut') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.rotate(s.rot)
              ctx.strokeStyle = '#ffb3d7'
              ctx.lineWidth = 5
              ctx.beginPath()
              ctx.arc(0, 0, 7, 0, TAU)
              ctx.stroke()
              ctx.fillStyle = '#ffe08a'
              ctx.fillRect(-5, -2, 3, 2)
              ctx.fillRect(2, 1, 3, 2)
              ctx.restore()
            } else if (s.kind === 'pigeon') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.rotate(Math.atan2(s.vy, s.vx))
              ctx.fillStyle = '#e8eefb'
              ctx.beginPath()
              ctx.ellipse(-2, 0, 8, 4.5, 0, 0, TAU)
              ctx.fill()
              ctx.fillStyle = '#a9b6cc'
              ctx.beginPath()
              ctx.ellipse(-2, -1, 5, 3, 0.4 + Math.sin(game.time * 30) * 0.3, 0, TAU)
              ctx.fill()
              ctx.fillStyle = '#ffb020'
              ctx.beginPath()
              ctx.moveTo(6, 0)
              ctx.lineTo(11, 1)
              ctx.lineTo(6, 2)
              ctx.closePath()
              ctx.fill()
              ctx.restore()
            } else if (
              s.kind === 'gold' ||
              s.kind === 'turret' ||
              s.kind === 'rocket'
            ) {
              ctx.save()
              var tint =
                s.kind === 'gold'
                  ? '#ffd27a'
                  : s.kind === 'rocket'
                    ? '#ff8a3c'
                    : '#7ef3ff'
              ctx.shadowColor = tint
              ctx.shadowBlur = 12
              ctx.fillStyle = tint
              ctx.fillRect(s.x - 8, s.y - 1.5, 12, 3)
              ctx.restore()
            } else if (s.kind === 'plasma') {
              ctx.save()
              ctx.translate(s.x, s.y)
              var pg = ctx.createRadialGradient(0, 0, 2, 0, 0, 20)
              pg.addColorStop(0, '#fff6e2')
              pg.addColorStop(0.4, '#ff5a3c')
              pg.addColorStop(1, 'rgba(255,47,146,0)')
              ctx.fillStyle = pg
              ctx.beginPath()
              ctx.arc(0, 0, 20, 0, TAU)
              ctx.fill()
              ctx.restore()
            } else if (s.kind === 'bomb') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.rotate(s.rot)
              ctx.fillStyle = '#20263c'
              ctx.strokeStyle = '#ff5a6e'
              ctx.lineWidth = 1.5
              ctx.beginPath()
              ctx.ellipse(0, 0, 7, 5, 0, 0, TAU)
              ctx.fill()
              ctx.stroke()
              ctx.fillStyle = '#ff5a6e'
              ctx.fillRect(-2, -8, 4, 4)
              ctx.restore()
            } else if (s.kind === 'cork') {
              ctx.save()
              ctx.shadowColor = '#ffd27a'
              ctx.shadowBlur = 8
              ctx.fillStyle = '#ffe6a8'
              ctx.beginPath()
              ctx.arc(s.x, s.y, 5, 0, TAU)
              ctx.fill()
              ctx.restore()
            } else if (s.kind === 'spikes') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.fillStyle = '#dce8ff'
              for (var sp = -1; sp <= 1; sp++) {
                ctx.beginPath()
                ctx.moveTo(sp * 7 - 3, 4)
                ctx.lineTo(sp * 7, -6)
                ctx.lineTo(sp * 7 + 3, 4)
                ctx.closePath()
                ctx.fill()
              }
              ctx.restore()
            } else if (s.kind === 'debrisShot') {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.rotate(s.rot)
              ctx.fillStyle = '#6a7a5a'
              ctx.fillRect(-5, -5, 10, 10)
              ctx.restore()
            } else if (s.kind === 'boss') {
              ctx.save()
              ctx.shadowColor = '#ff3b4e'
              ctx.shadowBlur = 14
              ctx.fillStyle = '#ff5a6e'
              ctx.beginPath()
              ctx.arc(s.x, s.y, s.r, 0, TAU)
              ctx.fill()
              ctx.restore()
            } else {
              ctx.save()
              ctx.translate(s.x, s.y)
              ctx.rotate(s.rot)
              ctx.shadowColor = '#ffd27a'
              ctx.shadowBlur = 12
              ctx.fillStyle = '#fff6e2'
              ctx.beginPath()
              ctx.ellipse(0, 0, 6, 8, 0, 0, TAU)
              ctx.fill()
              ctx.restore()
            }
          }
        }

        function drawCoins() {
          for (var i = 0; i < coins.items.length; i++) {
            var c = coins.items[i]
            if (!c.active) continue
            var bob = Math.sin((game.time + c.x) * 8) * 2
            ctx.save()
            ctx.shadowColor = '#ffc24b'
            ctx.shadowBlur = 14
            ctx.fillStyle = '#ffd27a'
            ctx.beginPath()
            ctx.arc(c.x, c.y + bob, 7, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#8a5a08'
            ctx.font = '900 8px ' + MONO
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillText('$', c.x, c.y + bob + 1)
            ctx.restore()
          }
        }

        function drawBoss() {
          if (!boss) return
          var b = boss
          var pulse = Math.sin(game.time * 3) * 0.5 + 0.5
          ctx.save()
          ctx.translate(b.x, b.y)
          if (b.hitFlash > 0) {
            ctx.globalAlpha = 0.5 + Math.sin(game.time * 40) * 0.3
          }

          if (b.kind === 'yacht') {
            ctx.fillStyle = '#2a0a3a'
            ctx.strokeStyle = '#ff4fa3'
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.moveTo(-96, 4)
            ctx.lineTo(84, -4)
            ctx.lineTo(64, 30)
            ctx.lineTo(-84, 32)
            ctx.closePath()
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#f7d6e8'
            ctx.fillRect(-66, -18, 104, 22)
            ctx.fillStyle = '#ff4fa3'
            ctx.fillRect(-66, -18, 104, 3)
            for (var w = 0; w < 5; w++) {
              ctx.fillStyle = w % 2 ? '#7ef3ff' : '#ffd27a'
              ctx.fillRect(-58 + w * 20, -12, 8, 6)
              ctx.beginPath()
              ctx.arc(-54 + w * 20, -24, 2.6, 0, TAU)
              ctx.fill()
            }
            ctx.strokeStyle = '#ff9ecb'
            ctx.lineWidth = 9
            ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.moveTo(-58, -18)
            ctx.quadraticCurveTo(-86, -58, -58, -74)
            ctx.stroke()
            ctx.fillStyle = '#ffd0e7'
            ctx.beginPath()
            ctx.arc(-56, -78, 12, 0, TAU)
            ctx.fill()
            ctx.strokeStyle = '#ff4fa3'
            ctx.lineWidth = 2
            ctx.stroke()
            ctx.fillStyle = '#ffb020'
            ctx.beginPath()
            ctx.moveTo(-68, -80)
            ctx.lineTo(-92, -72)
            ctx.lineTo(-66, -68)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = '#170a24'
            ctx.beginPath()
            ctx.arc(-60, -80, 2.6, 0, TAU)
            ctx.fill()
            ctx.strokeStyle = '#7ef3ff'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(-80, 18)
            ctx.lineTo(72, 10)
            ctx.stroke()
            ctx.fillStyle = 'rgba(255,63,146,0.25)'
            ctx.beginPath()
            ctx.ellipse(0, 32, 96, 8, 0, 0, TAU)
            ctx.fill()
          } else if (b.kind === 'zeppelin') {
            ctx.fillStyle = '#151b2c'
            ctx.strokeStyle = '#ff3b4e'
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.ellipse(0, 0, 88, 46, 0, 0, TAU)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = rgba(theme.accent, 0.3)
            ctx.beginPath()
            ctx.ellipse(-30, -10, 40, 8, 0, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#2a3550'
            ctx.beginPath()
            ctx.moveTo(-88, 0)
            ctx.lineTo(-122, -20)
            ctx.lineTo(-122, 18)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = '#ff3b4e'
            ctx.beginPath()
            ctx.arc(46, -4, 9, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#ffd6dd'
            ctx.beginPath()
            ctx.arc(44, -6, 4, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#1a2438'
            ctx.fillRect(-38, -20, 62, 10)
            ctx.fillStyle = theme.neon
            ctx.fillRect(-30, 16, 56, 3)
            for (var r = 0; r < 2; r++) {
              var alive = r === 0 ? b.rotorTop > 0 : b.rotorBottom > 0
              var localY = r === 0 ? -54 : 54
              ctx.strokeStyle = alive ? '#ffd27a' : '#4a3340'
              ctx.lineWidth = 3
              ctx.beginPath()
              ctx.arc(0, localY, 20, 0, TAU)
              ctx.stroke()
              if (alive) {
                var spin = Math.sin(b.spin + r) * 22
                ctx.beginPath()
                ctx.moveTo(-spin, localY)
                ctx.lineTo(spin, localY)
                ctx.stroke()
                ctx.beginPath()
                ctx.moveTo(0, localY)
                ctx.lineTo(0, localY - 12)
                ctx.stroke()
              }
            }
          } else if (b.kind === 'dredger') {
            ctx.fillStyle = '#1b2a24'
            ctx.strokeStyle = '#9dff6b'
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.moveTo(-94, 6)
            ctx.lineTo(86, 2)
            ctx.lineTo(70, 34)
            ctx.lineTo(-82, 36)
            ctx.closePath()
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#2f4a3a'
            ctx.fillRect(-70, -24, 96, 30)
            ctx.fillStyle = '#9dff6b'
            ctx.fillRect(-70, -24, 96, 3)
            ctx.fillStyle = '#5a7a4a'
            ctx.beginPath()
            ctx.moveTo(24, -20)
            ctx.lineTo(92, -30)
            ctx.lineTo(88, 6)
            ctx.lineTo(28, 2)
            ctx.closePath()
            ctx.fill()
            ctx.strokeStyle = '#c8ff9a'
            ctx.lineWidth = 2
            ctx.stroke()
            ctx.fillStyle = '#0e1a12'
            var jaw = 6 + Math.sin(game.time * 3) * 10
            ctx.beginPath()
            ctx.moveTo(40, 0)
            ctx.lineTo(96, -4 + jaw)
            ctx.lineTo(54, 12 + jaw)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = '#fff6d6'
            for (var tth = 0; tth < 5; tth++) {
              ctx.beginPath()
              ctx.moveTo(46 + tth * 10, 2)
              ctx.lineTo(50 + tth * 10, 12)
              ctx.lineTo(54 + tth * 10, 2)
              ctx.closePath()
              ctx.fill()
            }
            ctx.fillStyle = '#ff3b4e'
            ctx.shadowColor = '#ff3b4e'
            ctx.shadowBlur = 12
            ctx.beginPath()
            ctx.arc(48, -14, 5, 0, TAU)
            ctx.fill()
            ctx.shadowBlur = 0
            ctx.strokeStyle = '#9dff6b'
            ctx.lineWidth = 5
            ctx.beginPath()
            ctx.moveTo(-60, -24)
            ctx.lineTo(-88, -76)
            ctx.lineTo(-40, -70)
            ctx.stroke()
            ctx.fillStyle = '#2a3a2a'
            ctx.fillRect(-44, -84, 40, 18)
            ctx.fillStyle = '#ffd27a'
            ctx.fillRect(-40, -80, 32, 3)
          } else {
            ctx.strokeStyle = '#7a3cff'
            ctx.lineWidth = 8
            ctx.beginPath()
            ctx.moveTo(-20, 40)
            ctx.lineTo(-34, 92)
            ctx.moveTo(20, 40)
            ctx.lineTo(34, 92)
            ctx.stroke()
            ctx.fillStyle = '#1c1436'
            ctx.strokeStyle = '#c8a2ff'
            ctx.lineWidth = 2.5
            ctx.beginPath()
            ctx.roundRect(-48, -30, 96, 74, 10)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#2a1f4a'
            ctx.beginPath()
            ctx.roundRect(-34, -84, 68, 54, 8)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#ff3b4e'
            ctx.shadowColor = '#ff3b4e'
            ctx.shadowBlur = 14 + pulse * 10
            ctx.fillRect(-24, -68, 48, 7)
            ctx.shadowBlur = 0
            ctx.fillStyle = rgba('#c8a2ff', 0.5 + pulse * 0.4)
            ctx.beginPath()
            ctx.arc(0, 6, 12, 0, TAU)
            ctx.fill()
            ctx.strokeStyle = '#c8a2ff'
            ctx.lineWidth = 6
            ctx.beginPath()
            ctx.moveTo(-48, -10)
            ctx.lineTo(-80, 10)
            ctx.moveTo(48, -10)
            ctx.lineTo(80, 10)
            ctx.stroke()
            ctx.fillStyle = '#0e0a1c'
            ctx.fillRect(-92, 6, 16, 20)
            ctx.fillRect(76, 6, 16, 20)
            ctx.fillStyle = '#ffd27a'
            ctx.fillRect(-90, 10, 12, 3)
            ctx.fillRect(78, 10, 12, 3)
          }
          ctx.restore()
        }

        function drawVans() {
          for (var i = 0; i < vans.length; i++) {
            var v = vans[i]
            if (!v.alive) continue
            ctx.save()
            ctx.translate(v.x, v.y)
            ctx.fillStyle = '#1c2436'
            ctx.strokeStyle = '#39e6ff'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.roundRect(-27, -20, 54, 30, 5)
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#39e6ff'
            ctx.fillRect(-20, -13, 16, 8)
            ctx.fillStyle = '#ff3b4e'
            ctx.fillRect(20, -14, 4, 4)
            ctx.fillStyle = '#0b0f1c'
            ctx.beginPath()
            ctx.arc(-16, 10, 6, 0, TAU)
            ctx.arc(16, 10, 6, 0, TAU)
            ctx.fill()
            ctx.fillStyle = rgba('#39e6ff', 0.3)
            ctx.fillRect(-27, 2, 54, 2)
            ctx.restore()
          }
        }

        function drawJets() {
          for (var i = 0; i < jets.length; i++) {
            var j = jets[i]
            if (!j.alive) continue
            ctx.save()
            ctx.translate(j.x, j.y)
            ctx.fillStyle = '#20263c'
            ctx.strokeStyle = '#ff5a6e'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(-38, 0)
            ctx.lineTo(-12, -10)
            ctx.lineTo(34, -6)
            ctx.lineTo(44, 0)
            ctx.lineTo(34, 6)
            ctx.lineTo(-12, 10)
            ctx.closePath()
            ctx.fill()
            ctx.stroke()
            ctx.fillStyle = '#ff5a6e'
            ctx.beginPath()
            ctx.moveTo(-8, -8)
            ctx.lineTo(-24, -24)
            ctx.lineTo(2, -8)
            ctx.closePath()
            ctx.fill()
            ctx.beginPath()
            ctx.arc(26, -2, 4, 0, TAU)
            ctx.fill()
            ctx.fillStyle = '#ffd27a'
            ctx.fillRect(-40, -2, 10, 4)
            ctx.restore()
          }
        }

        function drawVbeams() {
          for (var i = 0; i < vbeams.length; i++) {
            var b = vbeams[i]
            if (b.warn > 0) {
              ctx.save()
              ctx.globalAlpha = 0.4 + Math.sin(game.time * 30) * 0.25
              ctx.strokeStyle = '#ff3b4e'
              ctx.setLineDash([8, 8])
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.moveTo(b.x, 0)
              ctx.lineTo(b.x, view.ground)
              ctx.stroke()
              ctx.setLineDash([])
              ctx.restore()
              continue
            }
            var alpha = clamp(b.life / b.max, 0, 1)
            ctx.save()
            ctx.globalAlpha = alpha
            ctx.shadowColor = '#ff3b4e'
            ctx.shadowBlur = 26
            ctx.fillStyle = '#ffe0e6'
            ctx.fillRect(b.x - 3, 0, 6, view.ground)
            ctx.fillStyle = 'rgba(255,59,78,0.35)'
            ctx.fillRect(b.x - 12, 0, 24, view.ground)
            ctx.restore()
          }
        }

        function drawUltimateFx(t) {
          if (game.ult <= 0 && game.slow <= 0) return
          if (game.ultKind === 'brenda') {
            var y1 = player.y - 18
            var y2 = player.y + 18
            ctx.save()
            ctx.globalAlpha = 0.55 + Math.sin(t * 34) * 0.2
            ctx.shadowColor = '#ff2f92'
            ctx.shadowBlur = 22
            ctx.fillStyle = '#ffd6f0'
            ctx.fillRect(player.x, y1 - 3, view.w - player.x, 6)
            ctx.fillRect(player.x, y2 - 3, view.w - player.x, 6)
            ctx.fillStyle = 'rgba(255,47,146,0.3)'
            ctx.fillRect(player.x, y1 - 10, view.w - player.x, 20)
            ctx.fillRect(player.x, y2 - 10, view.w - player.x, 20)
            ctx.restore()
          } else if (game.ultKind === 'zippy') {
            ctx.save()
            ctx.translate(player.x, player.y)
            ctx.strokeStyle = '#9dff6b'
            ctx.shadowColor = '#9dff6b'
            ctx.shadowBlur = 18
            ctx.lineWidth = 2
            for (var i = 0; i < 5; i++) {
              var a = t * 6 + i * 1.25
              ctx.beginPath()
              ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 22)
              ctx.lineTo(Math.cos(a + 0.5) * 44, Math.sin(a + 0.5) * 38)
              ctx.stroke()
            }
            ctx.restore()
          } else if (game.ultKind === 'corvus') {
            ctx.save()
            ctx.globalAlpha = 0.5
            ctx.shadowColor = '#ffc24b'
            ctx.shadowBlur = 20
            ctx.strokeStyle = '#ffd27a'
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(player.x, player.y, 34 + Math.sin(t * 8) * 4, 0, TAU)
            ctx.stroke()
            ctx.restore()
          }
        }

        // Palette-driven bird used by the 15 new roster members, so each one
        // reads as its own species without 15 hand-drawn art blocks.
        function drawSpecBird(g, t, spec, dive) {
          var bob = Math.sin(t * 2.6) * 1.6
          var flap = dive ? -1.05 : Math.sin(t * 9) * 0.55 - 0.15

          g.fillStyle = spec.wing
          g.beginPath()
          if (spec.tail === 'long') {
            g.moveTo(-18, -2)
            g.lineTo(-48, 8)
            g.lineTo(-44, 14)
            g.lineTo(-16, 6)
          } else if (spec.tail === 'fan') {
            g.moveTo(-18, -2)
            g.lineTo(-42, -14)
            g.lineTo(-36, 2)
            g.lineTo(-42, 16)
            g.lineTo(-18, 6)
          } else {
            g.moveTo(-18, -1)
            g.lineTo(-33, 5)
            g.lineTo(-18, 9)
          }
          g.closePath()
          g.fill()

          var bodyGrad = g.createLinearGradient(0, bob - 18, 0, bob + 18)
          bodyGrad.addColorStop(0, spec.body)
          bodyGrad.addColorStop(1, spec.belly)
          g.fillStyle = bodyGrad
          g.beginPath()
          g.ellipse(0, bob, 25, 16, 0, 0, TAU)
          g.fill()
          g.strokeStyle = spec.accent
          g.lineWidth = 1.4
          g.stroke()

          g.save()
          g.rotate(flap)
          g.fillStyle = spec.wing
          g.beginPath()
          g.moveTo(-10, -2)
          g.lineTo(-8, -28)
          g.lineTo(16, -7)
          g.closePath()
          g.fill()
          g.strokeStyle = spec.accent
          g.lineWidth = 1
          g.stroke()
          g.restore()

          g.fillStyle = spec.body
          g.beginPath()
          g.arc(21, bob - 9, 10.5, 0, TAU)
          g.fill()
          g.strokeStyle = spec.accent
          g.lineWidth = 1.2
          g.stroke()

          if (spec.crest) {
            g.fillStyle = spec.accent
            g.beginPath()
            g.moveTo(19, bob - 19)
            g.lineTo(25, bob - 31)
            g.lineTo(30, bob - 18)
            g.closePath()
            g.fill()
          }

          g.fillStyle = spec.beak
          g.beginPath()
          if (spec.beakType === 'long') {
            g.moveTo(30, bob - 12)
            g.lineTo(49, bob - 8)
            g.lineTo(30, bob - 4)
          } else if (spec.beakType === 'hook') {
            g.moveTo(30, bob - 13)
            g.lineTo(43, bob - 9)
            g.lineTo(36, bob - 1)
            g.lineTo(30, bob - 5)
          } else {
            g.moveTo(30, bob - 12)
            g.lineTo(41, bob - 8)
            g.lineTo(30, bob - 3)
          }
          g.closePath()
          g.fill()

          g.fillStyle = '#0b0418'
          g.beginPath()
          g.arc(24, bob - 11, 2.3, 0, TAU)
          g.fill()
          g.fillStyle = '#fff'
          g.beginPath()
          g.arc(24.8, bob - 11.8, 0.9, 0, TAU)
          g.fill()

          if (spec.shades) {
            g.fillStyle = 'rgba(10,6,20,0.85)'
            g.fillRect(18, bob - 15, 13, 3.8)
            g.fillStyle = spec.accent
            g.fillRect(18, bob - 15, 13, 1)
          }

          if (spec.accessory === 'chain') {
            g.strokeStyle = '#ffd166'
            g.lineWidth = 1.6
            g.beginPath()
            g.arc(2, bob + 12, 8, 0.2, Math.PI - 0.2)
            g.stroke()
          } else if (spec.accessory === 'crown') {
            g.fillStyle = '#ffd166'
            g.beginPath()
            g.moveTo(13, bob - 19)
            g.lineTo(17, bob - 28)
            g.lineTo(21, bob - 21)
            g.lineTo(26, bob - 29)
            g.lineTo(29, bob - 18)
            g.closePath()
            g.fill()
          } else if (spec.accessory === 'scarf') {
            g.fillStyle = spec.accent
            g.fillRect(11, bob + 3, 15, 4)
            g.beginPath()
            g.moveTo(12, bob + 5)
            g.lineTo(1, bob + 15)
            g.lineTo(6, bob + 17)
            g.lineTo(16, bob + 7)
            g.closePath()
            g.fill()
          } else if (spec.accessory === 'monocle') {
            g.strokeStyle = '#ffd166'
            g.lineWidth = 1.4
            g.beginPath()
            g.arc(24, bob - 11, 4.6, 0, TAU)
            g.stroke()
          } else if (spec.accessory === 'headband') {
            g.fillStyle = spec.accent
            g.fillRect(14, bob - 19, 15, 3)
          }
        }

        function drawBirdShape(g, t, opts) {
          var bird = opts.bird || 'rico'
          var dive = !!opts.dive
          var glow = BIRDS[bird].glow
          var wing = dive ? -1.05 : Math.sin(t * 9) * 0.55 - 0.15
          var art = (BIRDS[bird] && BIRDS[bird].art) || 'pelican'

          if (art === 'generic' && BIRDS[bird].spec) {
            drawSpecBird(g, t, BIRDS[bird].spec, dive)
            return
          }

          if (art === 'pigeon') {
            g.fillStyle = '#7d8aa3'
            g.beginPath()
            g.moveTo(-20, -2)
            g.lineTo(-44, -12)
            g.lineTo(-36, 2)
            g.lineTo(-44, 14)
            g.closePath()
            g.fill()

            g.save()
            g.shadowColor = glow
            g.shadowBlur = dive ? 26 : 16
            var pbg = g.createLinearGradient(0, -22, 0, 22)
            pbg.addColorStop(0, '#f2f6ff')
            pbg.addColorStop(0.55, '#c9d4e8')
            pbg.addColorStop(1, '#7e8aa3')
            g.fillStyle = pbg
            g.beginPath()
            g.ellipse(0, 0, 27, 20, 0, 0, TAU)
            g.fill()
            g.restore()
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.ellipse(0, 0, 27, 20, 0, 0, TAU)
            g.stroke()

            g.save()
            g.globalAlpha = 0.75
            g.fillStyle = '#7effc9'
            g.beginPath()
            g.ellipse(13, -11, 9, 8, 0, 0, TAU)
            g.fill()
            g.restore()
            g.fillStyle = '#dbe4f4'
            g.beginPath()
            g.arc(19, -16, 11, 0, TAU)
            g.fill()
            g.strokeStyle = glow
            g.lineWidth = 2
            g.stroke()

            g.strokeStyle = '#3a2430'
            g.lineWidth = 3
            g.lineCap = 'round'
            g.beginPath()
            g.moveTo(11, -23)
            g.lineTo(25, -18)
            g.stroke()
            g.fillStyle = '#fff'
            g.beginPath()
            g.arc(23, -17, 3.4, 0, TAU)
            g.fill()
            g.fillStyle = '#170a24'
            g.beginPath()
            g.arc(24, -17, 1.9, 0, TAU)
            g.fill()
            g.fillStyle = '#ffb020'
            g.beginPath()
            g.moveTo(28, -18)
            g.lineTo(42, -13)
            g.lineTo(28, -9)
            g.closePath()
            g.fill()
            g.strokeStyle = '#b06a10'
            g.lineWidth = 1.2
            g.stroke()

            g.strokeStyle = '#ffd27a'
            g.lineWidth = 2
            g.beginPath()
            g.moveTo(-6, 10)
            g.quadraticCurveTo(2, 18, 12, 13)
            g.stroke()
            g.fillStyle = '#ffd27a'
            g.beginPath()
            g.arc(3, 17, 2.6, 0, TAU)
            g.fill()

            g.save()
            g.translate(-2, -7)
            g.rotate(wing)
            g.fillStyle = '#a9b6cc'
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.beginPath()
            g.ellipse(-4, 0, 19, 9, 0, 0, TAU)
            g.fill()
            g.stroke()
            g.restore()

            g.strokeStyle = '#ff8a3c'
            g.lineWidth = 2
            g.beginPath()
            g.moveTo(-4, 19)
            g.lineTo(-12, 26)
            g.moveTo(4, 20)
            g.lineTo(0, 27)
            g.stroke()
          } else if (art === 'flamingo') {
            g.strokeStyle = '#ff8fc4'
            g.lineWidth = 2.5
            g.lineCap = 'round'
            g.beginPath()
            g.moveTo(-6, 10)
            g.lineTo(-38, 24)
            g.moveTo(3, 10)
            g.lineTo(-28, 29)
            g.stroke()

            g.save()
            g.shadowColor = glow
            g.shadowBlur = dive ? 26 : 16
            var fb = g.createLinearGradient(0, -18, 0, 16)
            fb.addColorStop(0, '#ffd1e8')
            fb.addColorStop(1, '#ff6cb5')
            g.fillStyle = fb
            g.beginPath()
            g.ellipse(0, 0, 23, 14, 0, 0, TAU)
            g.fill()
            g.restore()
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.ellipse(0, 0, 23, 14, 0, 0, TAU)
            g.stroke()

            g.strokeStyle = '#ff8fc4'
            g.lineWidth = 7
            g.beginPath()
            g.moveTo(13, -4)
            g.quadraticCurveTo(30, -18, 22, -34)
            g.stroke()
            g.fillStyle = '#ffd1e8'
            g.beginPath()
            g.arc(23, -37, 8, 0, TAU)
            g.fill()
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.stroke()
            g.fillStyle = '#ffb020'
            g.beginPath()
            g.moveTo(29, -40)
            g.lineTo(40, -33)
            g.lineTo(28, -30)
            g.closePath()
            g.fill()
            g.fillStyle = '#170a24'
            g.beginPath()
            g.arc(26, -39, 2.2, 0, TAU)
            g.fill()
            g.save()
            g.translate(-2, -5)
            g.rotate(wing * 0.8)
            g.fillStyle = '#ff9ecb'
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.beginPath()
            g.ellipse(-4, 0, 18, 8, 0, 0, TAU)
            g.fill()
            g.stroke()
            g.restore()
          } else if (art === 'hummingbird') {
            g.strokeStyle = '#4f9c84'
            g.lineWidth = 2.5
            g.beginPath()
            g.moveTo(-4, 9)
            g.lineTo(-30, 24)
            g.moveTo(6, 9)
            g.lineTo(-16, 27)
            g.stroke()

            g.save()
            g.shadowColor = glow
            g.shadowBlur = dive ? 26 : 16
            var hb = g.createLinearGradient(0, -20, 0, 18)
            hb.addColorStop(0, '#b8f2df')
            hb.addColorStop(1, '#4fbf9a')
            g.fillStyle = hb
            g.beginPath()
            g.ellipse(0, 0, 25, 17, 0, 0, TAU)
            g.fill()
            g.restore()
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.ellipse(0, 0, 25, 17, 0, 0, TAU)
            g.stroke()

            g.strokeStyle = '#7fd7c0'
            g.lineWidth = 7
            g.beginPath()
            g.moveTo(16, -6)
            g.quadraticCurveTo(34, -14, 26, -32)
            g.stroke()
            g.fillStyle = '#b8f2df'
            g.beginPath()
            g.arc(26, -35, 8, 0, TAU)
            g.fill()
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.stroke()
            g.fillStyle = '#d8ff9a'
            g.beginPath()
            g.moveTo(32, -36)
            g.lineTo(58, -28)
            g.lineTo(31, -28)
            g.closePath()
            g.fill()
            g.fillStyle = '#170a24'
            g.beginPath()
            g.arc(29, -37, 2.2, 0, TAU)
            g.fill()
            g.strokeStyle = '#d8ff9a'
            g.lineWidth = 2
            g.beginPath()
            g.moveTo(20, -42)
            g.lineTo(12, -50)
            g.moveTo(24, -43)
            g.lineTo(22, -53)
            g.stroke()
            g.save()
            g.translate(-2, -5)
            g.rotate(wing)
            g.fillStyle = '#6fcbb0'
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.beginPath()
            g.ellipse(-4, 0, 19, 9, 0, 0, TAU)
            g.fill()
            g.stroke()
            g.restore()
          } else if (art === 'raven') {
            g.fillStyle = '#161b2e'
            g.beginPath()
            g.moveTo(-20, -2)
            g.lineTo(-42, -16)
            g.lineTo(-38, -2)
            g.lineTo(-44, 12)
            g.closePath()
            g.fill()

            g.save()
            g.shadowColor = glow
            g.shadowBlur = dive ? 26 : 16
            var tb = g.createLinearGradient(0, -20, 0, 20)
            tb.addColorStop(0, '#3a2f52')
            tb.addColorStop(1, '#161026')
            g.fillStyle = tb
            g.beginPath()
            g.ellipse(0, 0, 26, 19, 0, 0, TAU)
            g.fill()
            g.restore()
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.ellipse(0, 0, 26, 19, 0, 0, TAU)
            g.stroke()

            g.fillStyle = '#3a3350'
            g.beginPath()
            g.ellipse(2, 5, 14, 10, 0, 0, TAU)
            g.fill()

            g.fillStyle = '#1b1626'
            g.beginPath()
            g.arc(17, -14, 13, 0, TAU)
            g.fill()
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.stroke()

            var beak = g.createLinearGradient(30, -26, 20, 4)
            beak.addColorStop(0, '#e0c070')
            beak.addColorStop(0.55, '#b08a3c')
            beak.addColorStop(1, '#5a3a10')
            g.fillStyle = beak
            g.beginPath()
            g.moveTo(26, -22)
            g.quadraticCurveTo(54, -18, 50, -2)
            g.quadraticCurveTo(40, 2, 27, -4)
            g.closePath()
            g.fill()
            g.strokeStyle = '#5a3a10'
            g.lineWidth = 1.4
            g.stroke()

            g.fillStyle = '#ffd27a'
            g.fillRect(16, -19, 12, 4)
            g.fillStyle = '#170a24'
            g.beginPath()
            g.arc(23, -17, 1.8, 0, TAU)
            g.fill()

            g.fillStyle = '#120e1c'
            g.beginPath()
            g.ellipse(17, -27, 20, 4.5, 0, 0, TAU)
            g.fill()
            g.fillRect(7, -40, 21, 13)
            g.fillStyle = '#c8a2ff'
            g.fillRect(7, -29, 21, 2)

            g.strokeStyle = '#ffd27a'
            g.lineWidth = 1.6
            g.beginPath()
            g.arc(23, -17, 4.6, 0, TAU)
            g.stroke()

            g.save()
            g.translate(-2, -7)
            g.rotate(wing)
            g.fillStyle = '#2f3a63'
            g.strokeStyle = glow
            g.lineWidth = 1.8
            g.beginPath()
            g.ellipse(-4, 0, 20, 10, 0, 0, TAU)
            g.fill()
            g.stroke()
            g.restore()
          } else {
            g.fillStyle = '#e8407f'
            g.beginPath()
            g.moveTo(-22, -2)
            g.lineTo(-42, -14)
            g.lineTo(-36, 0)
            g.lineTo(-42, 12)
            g.closePath()
            g.fill()

            g.save()
            g.shadowColor = glow
            g.shadowBlur = dive ? 26 : 16
            var pb = g.createLinearGradient(0, -22, 0, 22)
            pb.addColorStop(0, '#fff6fb')
            pb.addColorStop(0.55, '#ffd0e7')
            pb.addColorStop(1, '#ff9ecb')
            g.fillStyle = pb
            g.beginPath()
            g.ellipse(0, 0, 27, 20, 0, 0, TAU)
            g.fill()
            g.restore()
            g.strokeStyle = glow
            g.lineWidth = 2.4
            g.beginPath()
            g.ellipse(0, 0, 27, 20, 0, 0, TAU)
            g.stroke()

            g.save()
            g.translate(-4, -7)
            g.rotate(wing)
            g.fillStyle = '#ffb3d7'
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.ellipse(-2, 0, 20, 10, 0, 0, TAU)
            g.fill()
            g.stroke()
            g.restore()

            g.fillStyle = '#fff1f8'
            g.strokeStyle = glow
            g.lineWidth = 2
            g.beginPath()
            g.arc(17, -13, 12, 0, TAU)
            g.fill()
            g.stroke()

            g.beginPath()
            g.moveTo(26, -17)
            g.lineTo(56, -10)
            g.lineTo(26, -3)
            g.closePath()
            g.fillStyle = '#ffb020'
            g.fill()
            g.strokeStyle = '#d98205'
            g.lineWidth = 1.6
            g.stroke()
            g.beginPath()
            g.moveTo(27, -4)
            g.quadraticCurveTo(46, -3, 53, -9)
            g.stroke()

            g.beginPath()
            g.arc(20, -17, 4.2, 0, TAU)
            g.fillStyle = '#fff'
            g.fill()
            g.beginPath()
            g.arc(21.6, -17, 2.2, 0, TAU)
            g.fillStyle = '#170a24'
            g.fill()

            g.strokeStyle = glow
            g.lineWidth = 2.6
            g.lineCap = 'round'
            g.beginPath()
            g.moveTo(12, -24)
            g.quadraticCurveTo(4, -34, 16, -32)
            g.stroke()

            g.strokeStyle = '#ffb020'
            g.lineWidth = 3
            g.beginPath()
            g.moveTo(-4, 18)
            g.lineTo(-12, 26)
            g.moveTo(5, 19)
            g.lineTo(1, 27)
            g.stroke()
          }

          if (opts.gun > 0) {
            g.save()
            g.translate(30, -4)
            g.fillStyle = '#2b2440'
            g.strokeStyle = '#7ef3ff'
            g.lineWidth = 1.6
            g.beginPath()
            g.roundRect(-6, -5, 20, 10, 3)
            g.fill()
            g.stroke()
            g.fillStyle = '#7ef3ff'
            g.fillRect(14, -1.5, 18, 3)
            g.restore()
          }
        }

        function drawPlayer(t) {
          if (
            game.mode === 'playing' &&
            player.invuln > 0 &&
            Math.floor(t * 20) % 2 === 0
          )
            return
          var dive = player.diving
          ctx.save()
          ctx.translate(player.x, player.y)
          ctx.rotate(player.tilt)
          if (dive) {
            ctx.save()
            ctx.globalAlpha = 0.55
            ctx.fillStyle = 'rgba(255,138,60,0.55)'
            ctx.beginPath()
            ctx.ellipse(-26, 0, 26, 16, 0, 0, TAU)
            ctx.fill()
            ctx.restore()
          }
          var size = modMult('size') * (cheatOn('tiny') ? 0.72 : 1)
          if (size !== 1) ctx.scale(size, size)
          drawBirdShape(ctx, t, {
            bird: profile.bird,
            dive: dive,
            gun: player.gun,
          })
          ctx.restore()
        }

        function drawCrew(t) {
          for (var i = 0; i < crew.length; i++) {
            var c = crew[i]
            if (c.downT > 0) continue
            var def = CREW[c.id]
            ctx.save()
            ctx.translate(c.x, c.y)
            ctx.rotate(Math.sin(c.bob) * 0.14)
            ctx.globalAlpha = 0.92
            ctx.shadowColor = def.accent
            ctx.shadowBlur = 12
            ctx.fillStyle = def.color
            ctx.beginPath()
            ctx.ellipse(0, 0, 17, 11, 0, 0, TAU)
            ctx.fill()
            ctx.save()
            ctx.rotate(Math.sin(t * 9 + i) * 0.5 - 0.12)
            ctx.fillStyle = def.accent
            ctx.beginPath()
            ctx.moveTo(-4, -2)
            ctx.lineTo(-23, -17)
            ctx.lineTo(3, -4)
            ctx.closePath()
            ctx.fill()
            ctx.restore()
            ctx.shadowBlur = 0
            ctx.fillStyle = '#ffb020'
            ctx.beginPath()
            ctx.moveTo(15, -1)
            ctx.lineTo(24, 2)
            ctx.lineTo(15, 5)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = '#0b0418'
            ctx.beginPath()
            ctx.arc(6, -3, 2.2, 0, TAU)
            ctx.fill()
            ctx.restore()
          }
        }

        function drawWeather(t) {
          var weather = modText('weather') || game.weather
          if (!weather || weather === 'clear') return
          var w = view.w
          var ground = view.ground
          if (weather === 'rain' || weather === 'storm') {
            var drops = weather === 'storm' ? 96 : 64
            ctx.save()
            ctx.strokeStyle =
              weather === 'storm'
                ? 'rgba(186,222,255,0.42)'
                : 'rgba(164,214,255,0.3)'
            ctx.lineWidth = 1
            for (var i = 0; i < drops; i++) {
              var seed = i * 97.13
              var x = ((seed * 53 + t * 720) % (w + 140)) - 70
              var y = ((seed * 31 + t * 1180) % (ground + 90)) - 45
              ctx.beginPath()
              ctx.moveTo(x, y)
              ctx.lineTo(x - 9, y + 24)
              ctx.stroke()
            }
            ctx.restore()
          } else if (weather === 'ash') {
            ctx.save()
            for (var e = 0; e < 44; e++) {
              var es = e * 61.7
              var ex = (es * 47 + t * 150) % (w + 80) - 40
              var ey = ((es * 29 + t * 90) % (ground + 60)) - 30
              ctx.globalAlpha = 0.25 + ((e % 5) * 0.1)
              ctx.fillStyle = e % 3 ? '#ff8a3c' : '#ffd27a'
              ctx.fillRect(ex, ground - ey, 2.2, 2.2)
            }
            ctx.restore()
          }
          if (weather === 'fog') {
            ctx.save()
            ctx.fillStyle = 'rgba(190,214,226,0.12)'
            for (var f = 0; f < 5; f++) {
              var fy = ground * (0.18 + f * 0.16)
              var drift = Math.sin(t * 0.4 + f) * 60
              ctx.fillRect(-60 + drift, fy, w + 120, 46 + f * 10)
            }
            ctx.restore()
          }
          ctx.save()
          ctx.globalAlpha =
            weather === 'storm'
              ? 0.18
              : weather === 'rain'
                ? 0.1
                : weather === 'fog'
                  ? 0.24
                  : 0.08
          ctx.fillStyle =
            weather === 'ash'
              ? '#ff8a3c'
              : weather === 'fog'
                ? '#9fb6c8'
                : '#2f8cff'
          ctx.fillRect(0, 0, w, ground)
          ctx.restore()
          if (weather === 'storm') {
            var flicker = Math.sin(t * 2.3) * Math.sin(t * 5.7)
            if (flicker > 0.968) {
              ctx.save()
              ctx.globalAlpha = 0.14 + (flicker - 0.968) * 1.4
              ctx.fillStyle = '#e6efff'
              ctx.fillRect(0, 0, w, ground)
              ctx.restore()
            }
          }
        }

        function drawDebris() {
          for (var i = 0; i < debris.items.length; i++) {
            var d = debris.items[i]
            if (!d.active) continue
            var alpha = clamp(d.life / d.life0, 0, 1)
            ctx.save()
            ctx.globalAlpha = alpha
            ctx.translate(d.x, d.y)
            ctx.rotate(d.rot)
            ctx.fillStyle = d.color
            ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size)
            ctx.restore()
          }
          ctx.globalAlpha = 1
        }

        function drawParticles() {
          for (var i = 0; i < particles.items.length; i++) {
            var p = particles.items[i]
            if (!p.active) continue
            var alpha = clamp(p.life / p.life0, 0, 1)
            if (p.kind === 'smoke') {
              ctx.globalAlpha = alpha * 0.32
              ctx.fillStyle = p.color
              ctx.beginPath()
              ctx.arc(p.x, p.y, p.size * 2.2 * (1.7 - alpha * 0.6), 0, TAU)
              ctx.fill()
            } else {
              ctx.globalAlpha = alpha
              ctx.fillStyle = p.color
              ctx.beginPath()
              ctx.arc(p.x, p.y, p.size, 0, TAU)
              ctx.fill()
            }
          }
          ctx.globalAlpha = 1
        }

        function drawPopups() {
          ctx.save()
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.font = '800 15px ' + MONO
          for (var i = 0; i < popups.items.length; i++) {
            var p = popups.items[i]
            if (!p.active) continue
            ctx.globalAlpha = clamp(p.life / p.life0, 0, 1)
            ctx.fillStyle = p.color
            ctx.shadowColor = 'rgba(255,47,146,0.8)'
            ctx.shadowBlur = 12
            ctx.fillText(p.text, p.x, p.y)
          }
          ctx.restore()
        }

        function heartPath(cx, cy, size) {
          ctx.beginPath()
          ctx.moveTo(cx, cy + size * 0.72)
          ctx.bezierCurveTo(
            cx - size * 1.4,
            cy - size * 0.28,
            cx - size * 0.62,
            cy - size * 1.1,
            cx,
            cy - size * 0.34,
          )
          ctx.bezierCurveTo(
            cx + size * 0.62,
            cy - size * 1.1,
            cx + size * 1.4,
            cy - size * 0.28,
            cx,
            cy + size * 0.72,
          )
          ctx.closePath()
        }

        function starPath(x, y, radius) {
          ctx.beginPath()
          for (var i = 0; i < 10; i++) {
            var r = i % 2 === 0 ? radius : radius * 0.46
            var angle = -Math.PI / 2 + (i * Math.PI) / 5
            var px = x + Math.cos(angle) * r
            var py = y + Math.sin(angle) * r
            if (i === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
        }

        function drawHud() {
          if (game.mode === 'menu') return
          var w = view.w
          var small = w < 560
          var pad = small ? 14 : 22
          ctx.save()
          ctx.textAlign = 'left'
          ctx.textBaseline = 'top'

          ctx.font = '700 ' + (small ? 9 : 10) + 'px ' + MONO
          ctx.fillStyle = 'rgba(122,231,255,0.85)'
          ctx.fillText('PROPERTY DAMAGE', pad, pad)

          var scoreSize = small ? 24 : 34
          ctx.font = '900 ' + scoreSize + 'px ' + MONO
          ctx.fillStyle = '#fff'
          ctx.shadowColor = 'rgba(255,47,146,0.85)'
          ctx.shadowBlur = 18
          ctx.fillText(money(game.score), pad, pad + (small ? 9 : 13))
          ctx.shadowBlur = 0

          ctx.font = '600 ' + (small ? 9 : 11) + 'px ' + MONO
          ctx.fillStyle = 'rgba(255,214,236,0.6)'
          ctx.fillText(
            'BEST ' + money(profile.best),
            pad,
            pad + scoreSize + (small ? 20 : 24),
          )

          var starR = small ? 7.5 : 9.5
          var gap = small ? 19 : 23
          var stars = wantedStars()
          var rowY = pad + starR + (small ? 5 : 6)
          var labelY = rowY + starR + (small ? 5 : 7)
          for (var i = 0; i < 5; i++) {
            var x = w - pad - starR - (4 - i) * gap
            starPath(x, rowY, starR)
            if (4 - i < stars) {
              ctx.fillStyle = '#ffc24b'
              ctx.shadowColor = '#ff8a3c'
              ctx.shadowBlur = 12
              ctx.fill()
              ctx.shadowBlur = 0
            } else {
              ctx.fillStyle = 'rgba(255,194,75,0.08)'
              ctx.fill()
              ctx.strokeStyle = 'rgba(255,180,220,0.28)'
              ctx.lineWidth = 1
              ctx.stroke()
            }
          }
          ctx.textAlign = 'right'
          ctx.font = '700 ' + (small ? 8 : 9) + 'px ' + MONO
          ctx.fillStyle = 'rgba(255,214,236,0.55)'
          ctx.fillText('WANTED', w - pad, labelY + 2)

          ctx.textAlign = 'center'
          ctx.font = '800 ' + (small ? 8 : 9) + 'px ' + MONO
          ctx.fillStyle = 'rgba(126,231,255,0.78)'
          ctx.fillText(
            'ZONE ' +
              (Math.floor(game.meters / 1000) + 1) +
              ' · ' +
              BIOMES[biomeIndex].name,
            w / 2,
            pad,
          )
          ctx.font = '900 ' + (small ? 16 : 20) + 'px ' + MONO
          ctx.fillStyle = '#fff'
          ctx.shadowColor = 'rgba(57,230,255,0.7)'
          ctx.shadowBlur = 14
          ctx.fillText(
            Math.round(game.meters).toLocaleString('en-US') + ' M',
            w / 2,
            pad + (small ? 12 : 14),
          )
          ctx.shadowBlur = 0
          var pw = Math.min(210, w * 0.42)
          var px = (w - pw) / 2
          var py = pad + (small ? 32 : 38)
          ctx.fillStyle = 'rgba(255,255,255,0.12)'
          ctx.fillRect(px, py, pw, 3)
          if (boss) {
            ctx.fillStyle = '#ff3b4e'
            ctx.fillRect(px, py, pw * clamp(boss.hp / boss.maxHp, 0, 1), 3)
          } else {
            ctx.fillStyle = theme.accent
            ctx.fillRect(px, py, pw * ((game.meters % 1000) / 1000), 3)
          }
          var chaosDef = game.chaos ? CHAOS_BY_ID[game.chaos] : null
          if (chaosDef) {
            ctx.textAlign = 'center'
            ctx.font = '900 ' + (small ? 8 : 10) + 'px ' + MONO
            ctx.fillStyle = chaosDef.color
            ctx.fillText(
              'CHAOS · ' +
                chaosDef.name +
                ' · ' +
                Math.ceil(Math.max(0, game.chaosT)) +
                'S',
              w / 2,
              py + (small ? 14 : 16),
            )
          }
          ctx.textAlign = 'left'

          var hearts = Math.min(8, player.maxHp)
          for (var h = 0; h < hearts; h++) {
            var hx = w - pad - 8 - h * (small ? 18 : 21)
            var hy = labelY + (small ? 22 : 26)
            ctx.save()
            ctx.translate(hx, hy)
            heartPath(0, 0, small ? 6 : 7)
            if (h < game.hp) {
              ctx.fillStyle = '#ff2f92'
              ctx.shadowColor = '#ff2f92'
              ctx.shadowBlur = 10
              ctx.fill()
            } else {
              ctx.strokeStyle = 'rgba(255,180,215,0.32)'
              ctx.lineWidth = 1.5
              ctx.stroke()
            }
            ctx.restore()
          }
          if (player.maxHp > hearts) {
            ctx.textAlign = 'right'
            ctx.font = '700 ' + (small ? 8 : 9) + 'px ' + MONO
            ctx.fillStyle = 'rgba(255,214,236,0.7)'
            ctx.fillText(
              game.hp + ' / ' + player.maxHp + ' WINGS',
              w - pad,
              labelY + (small ? 38 : 44),
            )
            ctx.textAlign = 'left'
          }

          if (game.combo > 1) {
            var mult = comboMult()
            ctx.textAlign = 'center'
            ctx.font = '900 ' + (small ? 20 : 28) + 'px ' + MONO
            ctx.fillStyle = '#ffd27a'
            ctx.shadowColor = 'rgba(255,154,60,0.9)'
            ctx.shadowBlur = 20
            var comboY = small ? pad + scoreSize + 56 : pad + 92
            ctx.fillText('x' + Math.round(mult * 100) / 100, w / 2, comboY)
            ctx.shadowBlur = 0
            ctx.font = '700 ' + (small ? 8 : 9) + 'px ' + MONO
            ctx.fillStyle = 'rgba(255,255,255,0.58)'
            ctx.fillText(
              'COMBO ' + game.combo,
              w / 2,
              comboY + (small ? 24 : 32),
            )
          }

          if (player.gun > 0) {
            var barW = small ? 86 : 120
            var barY = pad + scoreSize + (small ? 36 : 42)
            ctx.textAlign = 'left'
            ctx.fillStyle = 'rgba(255,255,255,0.16)'
            ctx.fillRect(pad, barY, barW, 4)
            ctx.fillStyle = '#7ef3ff'
            ctx.fillRect(pad, barY, barW * (player.gun / 6), 4)
            ctx.font = '700 8px ' + MONO
            ctx.fillText('MINIGUN ' + player.gun.toFixed(1) + 's', pad, barY + 7)
          }

          if (boss) {
            var bw = Math.min(420, w - (small ? 120 : 200))
            var bx = (w - bw) / 2
            var by = view.h - (small ? 96 : 104)
            ctx.textAlign = 'center'
            ctx.font = '800 ' + (small ? 9 : 10) + 'px ' + MONO
            ctx.fillStyle = '#ff8a9a'
            ctx.fillText(boss.name || 'THE COMMISSIONER', w / 2, by - 16)
            ctx.fillStyle = 'rgba(255,255,255,0.14)'
            ctx.fillRect(bx, by, bw, 8)
            ctx.fillStyle = '#ff3b4e'
            ctx.fillRect(bx, by, bw * clamp(boss.hp / boss.maxHp, 0, 1), 8)
            ctx.strokeStyle = 'rgba(255,255,255,0.3)'
            ctx.lineWidth = 1
            ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 7)
            ctx.textAlign = 'left'
            ctx.fillStyle = 'rgba(255,214,236,0.55)'
            ctx.font = '700 8px ' + MONO
            ctx.fillText('ROTOR A', bx, by + 13)
            ctx.textAlign = 'right'
            ctx.fillText('ROTOR B', bx + bw, by + 13)
          }

          var rw = Math.min(230, w * (small ? 0.58 : 0.34))
          var rx = (w - rw) / 2
          var ry = view.h - (small ? 42 : 40)
          var full = player.rage >= 100
          ctx.textAlign = 'center'
          ctx.font = '800 ' + (small ? 7 : 8) + 'px ' + MONO
          ctx.fillStyle = full ? '#ffd27a' : 'rgba(255,214,236,0.55)'
          ctx.fillText(
            full ? 'ULTIMATE READY · E' : 'RAGE ' + Math.round(player.rage) + '%',
            w / 2,
            ry - 11,
          )
          ctx.fillStyle = 'rgba(255,255,255,0.12)'
          ctx.fillRect(rx, ry, rw, 6)
          var rageGrad = ctx.createLinearGradient(rx, 0, rx + rw, 0)
          rageGrad.addColorStop(0, '#ff2f92')
          rageGrad.addColorStop(0.6, '#ff8a3c')
          rageGrad.addColorStop(1, '#ffd27a')
          ctx.fillStyle = rageGrad
          ctx.shadowColor = full ? '#ffd27a' : '#ff2f92'
          ctx.shadowBlur = full ? 20 : 10
          ctx.fillRect(rx, ry, rw * clamp(player.rage / 100, 0, 1), 6)
          ctx.shadowBlur = 0
          if (game.ult > 0) {
            ctx.font = '800 8px ' + MONO
            ctx.fillStyle = '#7ef3ff'
            ctx.fillText(
              currentBird().ult + ' · ' + game.ult.toFixed(1) + 's',
              w / 2,
              ry + 18,
            )
          }
          if (ultButton) {
            var ultLabel =
              player.rage >= 100
                ? 'ULTIMATE · E'
                : 'RAGE ' + Math.round(player.rage) + '%'
            if (ultButton.textContent !== ultLabel) {
              ultButton.textContent = ultLabel
              ultButton.classList.toggle('ready', player.rage >= 100)
            }
          }

          if (game.banner > 0) {
            var alpha = clamp(game.banner / 0.6, 0, 1)
            ctx.globalAlpha = alpha
            ctx.textAlign = 'center'
            ctx.font = '900 ' + (small ? 16 : 22) + 'px ' + MONO
            ctx.fillStyle = theme.accent
            ctx.shadowColor = theme.neon
            ctx.shadowBlur = 22
            ctx.fillText(game.bannerText, w / 2, view.h * 0.2)
            ctx.shadowBlur = 0
            ctx.globalAlpha = 1
          }

          ctx.restore()
        }

        function drawFlash() {
          if (game.flash <= 0.01) return
          ctx.save()
          ctx.globalAlpha = Math.min(0.5, game.flash * 0.45)
          ctx.fillStyle = '#ff2f55'
          ctx.fillRect(0, 0, view.w, view.h)
          ctx.restore()
        }

        function draw(t) {
          buildTheme()
          ensureSky()
          refreshCheatChip()
          ctx.save()
          if (game.shake > 0.2) {
            var s = reduced ? game.shake * 0.22 : game.shake
            ctx.translate(rand(-s, s), rand(-s, s))
          }
          ctx.fillStyle = skyGradient || '#170426'
          ctx.fillRect(-40, -40, view.w + 80, view.ground + 40)
          drawStars(t)
          drawSun(t)
          drawClouds(t)
          drawCity()
          drawFog()
          drawGround()
          drawCars()
          drawCops()
          drawVans()
          drawObstacles(t)
          drawCoins()
          drawBlimps()
          drawHelis()
          drawDrones()
          drawJets()
          drawBoss()
          drawShots()
          drawBeams()
          drawVbeams()
          drawUltimateFx(t)
          drawCrew(t)
          drawPlayer(t)
          drawWeather(t)
          drawChaos(t)
          drawDebris()
          drawParticles()
          drawPopups()
          ctx.restore()
          drawFlash()
          drawHud()
        }

        // ------------------------------------------------------------- main loop
        var lastFrame = 0
        function idle(dt, t) {
          if (game.mode === 'paused') return
          if (game.mode === 'menu') {
            world.offset += 46 * dt
            player.y = view.h * 0.44 + Math.sin(t * 1.6) * 12
            player.tilt = Math.sin(t * 1.6) * 0.06
            player.vy = 0
            if (biomeMix < 1) biomeMix = Math.min(1, biomeMix + dt / 2.6)
          } else if (game.mode === 'over') game.overT += dt
        }

        function frame(now) {
          var dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016
          lastFrame = now
          var t = now / 1000
          if (game.mode === 'playing') {
            if (game.hitStop > 0) game.hitStop = Math.max(0, game.hitStop - dt)
            else {
              update(dt, t)
              stepEffects(dt)
            }
          } else {
            idle(dt, t)
            stepEffects(dt)
          }
          draw(t)
          window.requestAnimationFrame(frame)
        }

        // ---------------------------------------------------------------- wiring
        window.addEventListener('keydown', function (event) {
          var tag = event.target && event.target.tagName
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
          if (event.code === 'KeyX') {
            event.preventDefault()
            if (!shopEl.hidden) return
            if (!cheatRoot.hidden) closeCheats()
            else openCheats()
            return
          }
          if (/^Digit[1-8]$/.test(event.code || '')) {
            if (cheatRoot.hidden && game.mode !== 'playing') return
            event.preventDefault()
            toggleCheatAt(Number(event.code.slice(5)) - 1)
            return
          }
          if (event.code === 'Space' || event.code === 'ArrowUp') {
            event.preventDefault()
            if (!event.repeat) press()
            return
          }
          if (event.code === 'KeyP' || event.code === 'Escape') {
            event.preventDefault()
            if (!cheatRoot.hidden) closeCheats()
            else if (!shopEl.hidden) closeShop()
            else if (game.mode === 'playing') setPaused(true)
            else if (game.mode === 'paused') setPaused(false)
            return
          }
          if (event.code === 'KeyM') {
            event.preventDefault()
            if (!shopEl.hidden) return
            Sfx.ensure()
            if (!Radio.playing && profile.sound) Radio.start()
            Radio.cycle()
            return
          }
          if (event.code === 'KeyC') {
            event.preventDefault()
            toggleCrt()
          }
          if (event.code === 'KeyE' || event.code === 'ShiftLeft') {
            event.preventDefault()
            if (!shopEl.hidden) return
            activateUltimate()
          }
        })

        window.addEventListener('keyup', function (event) {
          if (event.code === 'Space' || event.code === 'ArrowUp') {
            event.preventDefault()
            release()
          }
        })

        var lastTap = 0
        window.addEventListener(
          'pointerdown',
          function (event) {
            if (
              event.target &&
              event.target.closest &&
              event.target.closest('button, a, #shop, #cheats, #cheat-chip')
            )
              return
            if (event.pointerType === 'mouse' && event.button === 2) {
              event.preventDefault()
              activateUltimate()
              return
            }
            if (event.pointerType === 'mouse' && event.button !== 0) return
            event.preventDefault()
            var now = window.performance.now()
            if (now - lastTap < 320) activateUltimate()
            lastTap = now
            press()
          },
          { passive: false },
        )
        window.addEventListener('pointerup', release)
        window.addEventListener('pointercancel', release)
        window.addEventListener('blur', function () {
          release()
          if (game.mode === 'playing') setPaused(true)
        })
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden) return
          release()
          if (game.mode === 'playing') setPaused(true)
        })
        window.addEventListener('resize', resize)

        startButton.addEventListener('click', function () {
          if (game.mode !== 'playing') startRun()
        })
        againButton.addEventListener('click', function () {
          if (game.mode !== 'playing') startRun()
        })
        resumeButton.addEventListener('click', function () {
          setPaused(false)
        })
        if (ultButton)
          ultButton.addEventListener('click', function () {
            activateUltimate()
          })
        shopOpenButton.addEventListener('click', openShop)
        shopOpenOverButton.addEventListener('click', openShop)
        shopCloseButton.addEventListener('click', closeShop)
        shopEl.addEventListener('click', function (event) {
          if (event.target === shopEl) closeShop()
        })
        sfxButton.addEventListener('click', toggleSound)
        radioButton.addEventListener('click', function () {
          Sfx.ensure()
          if (!Radio.playing && profile.sound) Radio.start()
          Radio.cycle()
        })
        crtButton.addEventListener('click', toggleCrt)

        var tabBirds = document.getElementById('tab-birds')
        var tabUpgrades = document.getElementById('tab-upgrades')
        var tabCheats = document.getElementById('tab-cheats')
        tabBirds.addEventListener('click', function () {
          setShopTab('birds')
        })
        tabUpgrades.addEventListener('click', function () {
          setShopTab('parts')
        })
        tabCheats.addEventListener('click', function () {
          setShopTab('cheats')
        })
        var tabCrew = document.getElementById('tab-crew')
        var tabMedals = document.getElementById('tab-medals')
        tabCrew.addEventListener('click', function () {
          setShopTab('crew')
        })
        tabMedals.addEventListener('click', function () {
          setShopTab('medals')
        })
        var tabContraband = document.getElementById('tab-contraband')
        if (tabContraband)
          tabContraband.addEventListener('click', function () {
            setShopTab('contraband')
          })

        cheatButton.addEventListener('click', openCheats)
        cheatCloseButton.addEventListener('click', closeCheats)
        cheatRunButton.addEventListener('click', function () {
          enterCheat(cheatInput.value)
        })
        cheatInput.addEventListener('keydown', function (event) {
          if (event.key !== 'Enter') return
          event.preventDefault()
          enterCheat(cheatInput.value)
        })
        shopCheatButton.addEventListener('click', function () {
          enterCheat(shopCheatInput.value, shopCheatFeedback)
        })
        shopCheatInput.addEventListener('keydown', function (event) {
          if (event.key !== 'Enter') return
          event.preventDefault()
          enterCheat(shopCheatInput.value, shopCheatFeedback)
        })

        resize()
        refreshUI()
        updateAudioUI()
        showPanel('menu')
        mugshotImg.hidden = true
        downloadShot.hidden = false
        announce(
          'Vice Wing. Press Space or click to flap, hold to dive-bomb, E or a double-tap fires your ultimate at full rage. M switches radio, C toggles CRT.',
        )
        // Paint the menu scene immediately: browsers suspend rAF for hidden
        // tabs, which otherwise leaves the canvas black until it is shown.
        draw(window.performance.now() / 1000)
        window.requestAnimationFrame(frame)
      })()
