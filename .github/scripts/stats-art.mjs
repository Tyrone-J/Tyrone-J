/* ============================================================
   STATS ART — the scoreboard and the snake, drawn from the data
   that profile-data.mjs saves. Same pieces as readme-art.mjs, so
   changing kit.mjs or glyphs.mjs changes everything at once.

   Usage:  node .github/scripts/stats-art.mjs [data.json] [out dir]
   To try a new look on your computer run it with no arguments: it
   uses the copy in .github/data and writes into preview/.
   ============================================================ */

import { readFileSync } from 'node:fs'
import { lettering, unitsOf, C } from './glyphs.mjs'
import { PIXELS } from './pixels.mjs'
import { solve } from './snake.mjs'
import { rng, f, range, ink, fit, svg, save } from './kit.mjs'

const [dataPath = '.github/data/profile.json', outDir = 'preview'] = process.argv.slice(2)
const data = JSON.parse(readFileSync(dataPath, 'utf8'))

/* ---------- text ---------- */

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const num = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',')
const day = (iso, year = iso.slice(0, 4) !== data.updated.slice(0, 4)) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8)}${year ? `, ${iso.slice(0, 4)}` : ''}`
const span = ({ start, end, length }) => (length ? (start === end ? day(start) : `${day(start)} - ${day(end)}`) : 'STARTS WITH THE NEXT COMMIT')
const days = (n) => (n === 1 ? 'DAY' : 'DAYS')
const safe = (name) => name.toUpperCase().replace(/[^A-Z0-9 >/\-.:,+#&?@]/g, '') // a language with odd characters must not break the drawing

/* ---------- 04 scoreboard ---------- */

function scoreboard() {
  const W = 1200, H = 430, css = [], b = []
  const slab = `M-10 -10H442L352 ${H + 10}H-10Z`
  b.push(`<rect width="${W}" height="${H}" fill="url(#metal)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
    <path d="${slab}" transform="translate(26 0)" fill="${C.naranja}"/><path d="${slab}" transform="translate(18 0)" fill="${C.negro}"/><path d="${slab}" fill="url(#slab)"/>`)

  /* the streak: a flame that flickers behind the number */
  const PX = 19, FX = 150, FY = 70, R = rng(21), waves = ['', '', '']
  PIXELS.FLAME.forEach((row, y) => [...row].forEach((v, x) => { if (v === '#') waves[y < 7 ? R() * 3 | 0 : 0] += `M${FX + x * PX + 2} ${FY + y * PX + 2}h${PX - 4}v${PX - 4}h-${PX - 4}z` }))
  b.push(`<g clip-path="url(#slabClip)"><rect width="460" height="${H}" fill="url(#halftone)" mask="url(#corner)"/><g fill="${C.negro}" fill-opacity=".22">${waves.map((d, i) => `<path class="w${i}" d="${d}"/>`).join('')}</g></g>`)
  css.push('@keyframes flick{0%,100%{opacity:1}45%{opacity:.25}70%{opacity:.8}}.w1{animation:flick 1.7s ease-in-out infinite}.w2{animation:flick 1.1s ease-in-out -.4s infinite}')
  const big = String(data.current.length), bh = fit(big, 170, 290)
  b.push(ink('CURRENT STREAK', { x: 44, y: 44, h: 21 }, C.negro))
  b.push(`<path class="rise" d="${lettering(big, { x: 42, y: 100 + (170 - bh) / 2, h: bh }).d}" fill="${C.negro}"/>`)
  b.push(ink(days(data.current.length), { x: 44, y: 298, h: 40 }, C.negro), ink(span(data.current), { x: 44, y: 364, h: fit(span(data.current), 17, 300) }, C.negro))
  css.push('@keyframes rise{from{opacity:0;transform:translateY(26px)}}.rise{animation:rise .8s cubic-bezier(.16,1,.3,1) both}.d1{animation-delay:.12s}.d2{animation-delay:.24s}')

  /* total and best streak */
  const plate = (label, x, y) => {
    const w = unitsOf(label) * .14 + 34
    return `<path d="M${x + 9} ${y}H${f(x + w)}L${f(x + w - 9)} ${y + 30}H${x}Z" fill="url(#hot)"/>${ink(label, { x: x + 18, y: y + 8, h: 14 }, C.negro)}`
  }
  const X = 482, MW = 296
  const block = (label, value, unit, note, y, delay) => {
    const room = MW - (unit ? unitsOf(unit) * .24 + 14 : 0), h = fit(value, 78, room), w = unitsOf(value) * h / 100
    b.push(plate(label, X, y), `<g class="rise ${delay}">${ink(value, { x: X, y: y + 50 + (78 - h), h }, C.hueso)}${unit ? ink(unit, { x: X + w + 14, y: y + 104, h: 24 }, C.hueso) : ''}</g>`, ink(note, { x: X, y: y + 146, h: fit(note, 14, MW) }, C.ceniza))
  }
  block('CONTRIBUTIONS', num(data.total), '', data.first ? `SINCE ${day(data.first, true)}` : 'NONE YET', 36, 'd1')
  b.push(`<rect x="${X}" y="${H / 2 + 2}" width="${MW}" height="1.5" fill="${C.plomo}"/>`)
  block('BEST STREAK', num(data.longest.length), days(data.longest.length), data.longest.length ? span(data.longest) : 'NONE YET', 236, 'd2')

  /* languages: one bar each, all on the same scale */
  const LX = 822, LY = 34, LW = 342, LH = H - 2 * LY, top = data.languages.slice(0, 6), max = top[0]?.[1] ?? 1, pitch = (LH - 62 - 14) / 6
  b.push(`<rect x="${LX}" y="${LY}" width="${LW}" height="${LH}" rx="12" fill="${C.negro}" stroke="${C.plomo}" stroke-width="2"/><path d="M${LX} ${LY + 50}V${LY + 12}A12 12 0 0 1 ${LX + 12} ${LY}H${LX + LW - 12}A12 12 0 0 1 ${LX + LW} ${LY + 12}V${LY + 50}Z" fill="url(#tape)"/>${ink('LANGUAGES', { x: LX + 22, y: LY + 16, h: 19 }, C.negro)}${ink('PUBLIC REPOS', { x: LX + LW - 22, y: LY + 20, h: 11, anchor: 'end' }, C.negro)}`)
  top.forEach(([name, pct], i) => {
    const y = LY + 64 + i * pitch, w = Math.max(5, pct / max * (LW - 52)), value = `${pct < .1 ? '0.1' : pct.toFixed(1)}%`
    b.push(ink(safe(name) || 'OTHER', { x: LX + 22, y, h: fit(safe(name) || 'OTHER', 15, 200) }, C.hueso), ink(value, { x: LX + LW - 22, y, h: 15, anchor: 'end' }, C.hueso),
      `<path class="bar" style="animation-delay:${f(.2 + i * .09)}s" d="M${LX + 22} ${f(y + 24)}h${f(w + 6)}l-6 11h-${f(w)}z" fill="${C.naranja}"/>`)
  })
  css.push('@keyframes bar{from{transform:scaleX(0)}}.bar{transform-box:fill-box;transform-origin:0 0;animation:bar 1s cubic-bezier(.16,1,.3,1) both}')

  const label = `Scoreboard. Current streak: ${data.current.length} ${days(data.current.length).toLowerCase()}. Contributions: ${num(data.total)}. Best streak: ${data.longest.length} days. Languages: ${top.map(([n, p]) => `${n} ${p}%`).join(', ')}.`
  return svg(W, H, label.replace(/&/g, '&amp;').replace(/</g, '&lt;'), {
    css: css.join('\n'),
    defs: `<clipPath id="slabClip"><path d="${slab}"/></clipPath><linearGradient id="cornerG" x1="0" y1="1" x2=".8" y2=".2"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="corner"><rect width="460" height="${H}" fill="url(#cornerG)"/></mask>
      <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    body: `<g clip-path="url(#frame)">${b.join('\n')}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

/* ---------- 05 contribution grid: the wall of screens and the snake ---------- */

const LEVEL = ['#26262C', '#6B2A0E', '#B5410C', '#FC7A24', '#FFC063'] // one hue, brighter means more
const STEP = .075 // seconds per cell
const size = (eaten, all) => 5 + Math.floor(eaten / all * 9) // the snake grows from 5 to 14 pieces

function grid() {
  const W = 1200, P = 21, S = P - 4, cols = data.grid.length, X = Math.round((W - cols * P) / 2), Y = 4 * P + 6, H = 15 * P + 12
  const css = [], b = []
  const at = (c, r) => [X + c * P, Y + r * P]
  const cells = new Map()
  data.grid.forEach((week, c) => week.forEach(([date, count, level]) => cells.set(`${c},${new Date(`${date}T00:00:00Z`).getUTCDay()}`, { date, count, level })))
  const food = [...cells].filter(([, v]) => v.level).map(([k]) => k), all = food.length || 1
  const { path, eaten } = solve(new Set(food), { cols, rows: 7 }, (n) => size(n, all))

  const REST = 2.6, T = path.length * STEP + REST, pc = (i) => +(i * STEP / T * 100).toFixed(3), back = +(100 - REST * .55 / T * 100).toFixed(2)
  const time = new Map(eaten)

  /* the wall and the days; each day goes dark when the head reaches it and lights up again at the end */
  b.push(`<rect width="${W}" height="${H}" fill="${C.negro}"/><rect width="${W}" height="${H}" fill="url(#wall)"/><rect width="${W}" height="${3 * P}" fill="url(#shadeT)"/><rect y="${H - 3 * P}" width="${W}" height="${3 * P}" fill="url(#shadeB)"/>`)
  let empty = '', n = 0
  for (const [k, v] of cells) {
    const [x, y] = at(...k.split(',').map(Number)), box = `x="${x + 2}" y="${y + 2}" width="${S}" height="${S}" rx="4"`
    if (!v.level) { empty += `<rect ${box}/>`; continue }
    const t = pc(time.get(k)), id = `e${n++}`
    b.push(`<rect class="${id}" ${box} fill="${LEVEL[v.level]}"/>`)
    css.push(`@keyframes ${id}{0%,${t}%{fill:${LEVEL[v.level]}}${+(t + .02).toFixed(3)}%{fill:#fff}${+(t + .5).toFixed(3)}%,${back}%{fill:${LEVEL[0]}}}.${id}{animation:${id} ${f(T)}s linear infinite}`)
  }
  b.splice(1, 0, `<g fill="${LEVEL[0]}">${empty}</g>`)

  /* the body: every piece follows the same road a little later */
  const road = [], isTurn = (i) => i === 0 || i === path.length - 1 || path[i + 1][0] - path[i][0] !== path[i][0] - path[i - 1][0] || path[i + 1][1] - path[i][1] !== path[i][1] - path[i - 1][1]
  const px = (c, r) => { const [x, y] = at(c, r); return `${f(x + P / 2)}px,${f(y + P / 2)}px` }
  path.forEach((p, i) => { if (isTurn(i)) road.push(`${pc(i)}%{transform:translate(${px(...p)})}`) })
  css.push(`@keyframes road{${road.join('')}100%{transform:translate(${px(...path.at(-1))})}}`)
  const longest = size(all, all), pieces = []
  for (let k = longest - 1; k >= 1; k--) {
    const s = f(17 - k / longest * 8), born = eaten.find((_, i) => size(i + 1, all) > k), first = size(0, all) > k
    let show = ''
    if (!first && born) { css.push(`@keyframes g${k}{0%,${pc(born[1])}%{opacity:0}${+(pc(born[1]) + .02).toFixed(3)}%,100%{opacity:1}}`); show = `,g${k} ${f(T)}s linear infinite` }
    css.push(`.b${k}{animation:road ${f(T)}s linear ${+(k * STEP).toFixed(3)}s infinite backwards${show}}`)
    pieces.push(`<rect class="b b${k}" x="${-s / 2}" y="${-s / 2}" width="${s}" height="${s}" rx="${f(s * .26)}" fill="${k % 2 ? C.hueso : '#D5D2D8'}"/>`)
  }
  /* the head is an arrow that turns with the road */
  const turn = [], angle = ([dc, dr]) => (dc ? (dc > 0 ? 0 : 180) : dr > 0 ? 90 : -90)
  let rot = 0
  path.forEach((p, i) => {
    if (!isTurn(i)) return
    const next = path[i + 1]
    turn.push(`${pc(i)}%{transform:translate(${px(...p)}) rotate(${rot}deg)}`)
    if (!next || !i) return
    let to = angle([next[0] - p[0], next[1] - p[1]])
    to += Math.round((rot - to) / 360) * 360
    if (to === rot) return
    rot = to
    turn.push(`${pc(i + .4)}%{transform:translate(${px(p[0] + (next[0] - p[0]) * .4, p[1] + (next[1] - p[1]) * .4)}) rotate(${rot}deg)}`)
  })
  css.push(`@keyframes head{${turn.join('')}100%{transform:translate(${px(...path.at(-1))}) rotate(${rot}deg)}}.head{animation:head ${f(T)}s linear infinite}.b,.head{transform:translate(-60px,-60px)}`)
  b.push(`<g>${pieces.join('')}<g class="head"><rect x="-10.5" y="-10.5" width="21" height="21" rx="6" fill="${C.hueso}"/><path d="${lettering('>', { x: -2.6, y: -6, h: 12 }).d}" fill="${C.brasa}"/></g></g>`)

  /* months, total and color key */
  const starts = data.grid.map((week, c) => [week[0][0].slice(5, 7), c]).filter(([m], c, list) => m !== list[c - 1]?.[0])
  starts.forEach(([m, c], i) => { if ((starts[i + 1]?.[1] ?? cols) - c > 2) b.push(ink(MONTHS[+m - 1], { x: at(c, 0)[0] + 2, y: Y - P - 14, h: 12 }, C.ceniza)) })
  const year = [...cells.values()].reduce((s, v) => s + v.count, 0), RX = X + cols * P - 2
  b.push(ink(`${num(year)} CONTRIBUTIONS IN THE LAST YEAR`, { x: X + 2, y: 22, h: 17 }, C.hueso))
  const more = lettering('MORE', { x: RX, y: 24, h: 13, anchor: 'end' }), kx = RX - more.w - 12 - 5 * P
  b.push(`<path d="${more.d}" fill="${C.ceniza}"/>`, ink('LESS', { x: kx - 10, y: 24, h: 13, anchor: 'end' }, C.ceniza), ...LEVEL.map((c, i) => `<rect x="${kx + i * P}" y="22" width="${S}" height="${S}" rx="4" fill="${c}"/>`))

  /* bar of what has been eaten */
  const BY = Y + 8 * P + 17, tag = lettering('EATEN', { x: X + 2, y: BY + 1, h: 15 }), bx = X + tag.w + 22, count = 44, bw = (RX - bx) / count
  b.push(`<path d="${tag.d}" fill="${C.hueso}"/>`)
  range(count).forEach((i) => {
    const d = `M${f(bx + i * bw + 5)} ${BY}h${f(bw - 6)}l-5 17h-${f(bw - 6)}z`, hit = eaten[Math.ceil((i + 1) / count * eaten.length) - 1]
    b.push(`<path d="${d}" fill="${LEVEL[0]}"/>`)
    if (!hit) return
    css.push(`@keyframes m${i}{0%,${pc(hit[1])}%{opacity:0}${+(pc(hit[1]) + .1).toFixed(3)}%,${back}%{opacity:1}}.m${i}{opacity:0;animation:m${i} ${f(T)}s linear infinite}`)
    b.push(`<path class="m${i}" d="${d}" fill="${C.naranja}"/>`)
  })

  console.log(`snake: ${food.length} days, ${path.length} steps, ${f(T)}s per lap`)
  return svg(W, H, `A snake eats the ${num(year)} contributions of the last year`, {
    css: css.join('\n'),
    defs: `<pattern id="wall" width="${P}" height="${P}" x="${X}" y="${Y}" patternUnits="userSpaceOnUse"><rect x="2" y="2" width="${S}" height="${S}" rx="4" fill="#151518"/></pattern>
      <linearGradient id="shadeT" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="${C.negro}" stop-opacity=".92"/><stop offset="1" stop-color="${C.negro}" stop-opacity="0"/></linearGradient><linearGradient id="shadeB" x1="0" y1="1" x2="0" y2="0"><stop offset=".5" stop-color="${C.negro}" stop-opacity=".92"/><stop offset="1" stop-color="${C.negro}" stop-opacity="0"/></linearGradient>
      <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    body: `<g clip-path="url(#frame)">${b.join('\n')}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

save(`${outDir}/scoreboard.svg`, scoreboard())
save(`${outDir}/grid.svg`, grid())
