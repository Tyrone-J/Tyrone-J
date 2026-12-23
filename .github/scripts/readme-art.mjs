/* ============================================================
   README ART — the portfolio's own pieces as self-contained SVGs:
   3D city render, die-cut sticker, webbing strap, tapes, the wall
   of screens with its pixel icons, player file, hang tags and
   contact card.
   SVG + CSS keyframes only (no JS, no external files or fonts), so
   GitHub shows them as-is inside <img>.

   Usage:  node .github/scripts/readme-art.mjs
   Reads:  .github/scripts/img/*.webp
   Writes: assets/header.svg, profile.svg, stack.svg, contact.svg,
           footer.svg, assets/titles/*.svg, assets/ui/*.svg
   ============================================================ */

import { lettering, glyphAt, unitsOf, C } from './glyphs.mjs'
import { ICONS } from './icons.mjs'
import { PIXELS } from './pixels.mjs'
import { rng, f, range, img, ink, fit, icon, svg, save, tape, greyTape, heading } from './kit.mjs'

/* ---------- header: the hero ---------- */

const BOLT = ['....##.', '...##..', '..##...', '.######', '######.', '...##..', '..##...', '.##....']

function header() {
  const W = 1280, H = 500
  const css = [], b = []

  b.push('<use class="city" href="#cityImg"/>')
  css.push('@keyframes city{from{transform:translate(0,0)}to{transform:translate(-34px,-8px)}}.city{animation:city 26s ease-in-out infinite alternate}')
  b.push(`<rect width="${W}" height="${H}" fill="url(#low)"/><rect width="${W}" height="${H}" fill="url(#shade)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>`)

  /* orange slab, with its black and orange edges */
  const slab = 'M930 -20H1300V520H766Z'
  b.push(`<path d="${slab}" transform="translate(-28 0)" fill="${C.naranja}"/><path d="${slab}" transform="translate(-20 0)" fill="${C.negro}"/><path d="${slab}" fill="url(#slab)"/>
    <g clip-path="url(#slabClip)">
      <g class="drift" fill="${C.negro}" fill-opacity=".12">${range(5).map((i) => `<path d="${lettering('JHINTA >>> JHINTA >>>', { x: 620, y: -40 + i * 132, h: 104 }).d}" transform="rotate(-14 1020 250)"/>`).join('')}</g>
      <rect x="700" width="600" height="${H}" fill="url(#halftone)" mask="url(#fadeUp)"/>
    </g>`)
  css.push('@keyframes drift{to{transform:translateX(-300px)}}.drift{animation:drift 44s linear infinite alternate}')

  /* JH monogram: a die-cut sticker with a hard shadow and the city inside the letters */
  const jh = lettering('JH', { x: 1034, y: 116, h: 202, anchor: 'middle' }).d
  b.push(`<g class="float"><g transform="rotate(-6 1034 217)">
    <path d="${jh}" transform="translate(-18 16)" fill="${C.negro}" fill-opacity=".85" stroke="${C.negro}" stroke-opacity=".85" stroke-width="34" stroke-linejoin="round"/>
    <path d="${jh}" fill="${C.hueso}" stroke="${C.hueso}" stroke-width="34" stroke-linejoin="round"/>
    <g clip-path="url(#jh)"><rect x="800" y="60" width="500" height="300" fill="${C.negro}"/><use class="inner" href="#cityImg"/><rect x="800" y="60" width="500" height="300" fill="${C.negro}" fill-opacity=".2"/><rect x="800" y="60" width="500" height="300" fill="url(#dots)"/></g>
  </g></g><rect x="700" y="430" width="600" height="70" fill="url(#floor)"/>`)
  css.push('@keyframes float{from{transform:translateY(0)}to{transform:translateY(9px)}}.float{animation:float 5s ease-in-out infinite alternate}@keyframes inner{from{transform:translate(300px,-30px)}to{transform:translate(190px,-80px)}}.inner{animation:inner 22s ease-in-out infinite alternate}')

  /* round sticker: text around a ring, slowly turning, with a pixel bolt */
  const SX = 836, SY = 374, SR = 66, phrase = 'AI > AUTOMATION > WEB > '
  const total = [...phrase].reduce((a, c) => a + glyphAt(c, 13).adv, 0), circ = 2 * Math.PI * (SR - 16), k = circ / total
  let along = 0, ring = ''
  for (const c of phrase) {
    const g = glyphAt(c, 13)
    if (c !== ' ') ring += `<path transform="rotate(${f((along + g.w * k / 2) / circ * 360)} ${SX} ${SY}) translate(${SX} ${SY - SR + 16})" d="${g.d}"/>`
    along += g.adv * k
  }
  css.push(`@keyframes spin{to{transform:rotate(360deg)}}.spin{transform-origin:${SX}px ${SY}px;animation:spin 34s linear infinite}`)
  b.push(`<circle cx="${SX}" cy="${SY + 7}" r="${SR}" fill="#000" fill-opacity=".4"/><circle cx="${SX}" cy="${SY}" r="${SR}" fill="${C.naranja}"/><circle cx="${SX}" cy="${SY}" r="${SR - 29}" fill="${C.negro}"/>
    <g class="spin" fill="${C.negro}">${ring}</g>${BOLT.flatMap((row, y) => [...row].map((v, x) => v === '#' ? `<rect x="${f(SX + (x - 3.5) * 6.5 + .4)}" y="${f(SY + (y - 4) * 6.5 + .4)}" width="5.7" height="5.7" rx="1.2" fill="${[C.ambar, C.naranja, C.brasa][y / 3 | 0]}"/>` : '')).join('')}`)

  /* name, role and focus */
  const name = lettering('JHINTA', { x: 108, y: 112, h: 122 }).d
  b.push(`<path d="${name}" transform="translate(8 10)" fill="#000" fill-opacity=".55"/><path class="rise" d="${name}" fill="${C.hueso}"/>`)
  css.push('@keyframes rise{from{opacity:0;transform:translateX(-60px)}}.rise{animation:rise .9s cubic-bezier(.16,1,.3,1) both}')
  b.push(ink('FRONTEND // AI ENGINEER', { x: 110, y: 262, h: 27 }, 'url(#hot)'))
  b.push(ink('AUTOMATION + DATA + SELF-HOSTED INFRA', { x: 110, y: 310, h: 15 }, C.hueso))

  /* webbing strap with its buckle */
  b.push(`<rect x="38" y="-10" width="30" height="520" fill="url(#web)" stroke="${C.negro}" stroke-width="2"/><path d="M53 -10V510" stroke="${C.naranja}" stroke-width="2" stroke-dasharray="9 7"/>
    <g class="buckle"><rect x="24" y="84" width="58" height="68" rx="8" fill="#000" fill-opacity=".5" transform="translate(0 7)"/><rect x="24" y="84" width="58" height="68" rx="8" fill="#26262B" stroke="#000" stroke-width="2"/><path d="M28 87H78" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>
    <rect x="33" y="95" width="40" height="46" rx="5" fill="url(#tape)"/>${ink('JH', { x: 53, y: 110, h: 16, anchor: 'middle' }, C.negro)}</g>`)
  css.push('@keyframes buckle{0%,12%{transform:translateY(0)}50%,62%{transform:translateY(150px)}100%{transform:translateY(0)}}.buckle{animation:buckle 14s cubic-bezier(.6,0,.3,1) infinite}')

  /* tapes across the bottom */
  const grey = greyTape({ id: 'tg', y: 422, h: 36, rot: 1.7, phrase: 'SHIP CLEAN. STACK CLEAN. >>>', speed: 26, width: W })
  const hot = tape({ id: 'th', y: 438, h: 44, rot: -2.2, phrase: 'JHINTA >>>', fill: 'url(#tape)', inkFill: C.negro, speed: 44, width: W })
  css.push(grey.css, hot.css); b.push(grey.svg, hot.svg)

  return svg(W, H, 'JHINTA // Frontend // AI Engineer', {
    css: css.join('\n'),
    defs: `
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.negro}" stop-opacity=".86"/><stop offset=".4" stop-color="${C.negro}" stop-opacity=".5"/><stop offset=".68" stop-color="${C.negro}" stop-opacity="0"/></linearGradient>
    <linearGradient id="low" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${C.negro}" stop-opacity="0"/><stop offset="1" stop-color="${C.negro}"/></linearGradient>
    <linearGradient id="fadeG" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0700" stop-opacity="0"/><stop offset=".75" stop-color="#1A0700" stop-opacity=".9"/></linearGradient>
    <mask id="fadeUp"><rect width="${W}" height="${H}" fill="url(#fadeG)"/></mask>
    <image id="cityImg" href="${img('city')}" x="-40" y="-14" width="1400" height="543" preserveAspectRatio="xMidYMid slice"/>
    <clipPath id="jh"><path d="${jh}" clip-rule="evenodd"/></clipPath>
    <clipPath id="slabClip"><path d="${slab}"/></clipPath>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    body: `<g clip-path="url(#frame)">${b.join('\n')}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

/* ---------- title bars: number, title and a strip of the city ---------- */

function title(num, text, strip) {
  const W = 1200, H = 132
  const n = lettering(num, { x: 40, y: 26, h: 80 }), t = lettering(text, { x: 40 + n.w + 30, y: 70, h: 36 })
  const sx = Math.max(560, 40 + n.w + 30 + t.w + 70)
  return svg(W, H, `${num} // ${text}`, {
    css: `@keyframes pan{from{transform:translateX(0)}to{transform:translateX(-60px)}}.pan{animation:pan 20s ease-in-out infinite alternate}
      @keyframes pulse{0%,100%{opacity:.25}30%{opacity:1}}.c0,.c1,.c2{animation:pulse 1.5s infinite}.c1{animation-delay:.18s}.c2{animation-delay:.36s}`,
    defs: `<clipPath id="panel"><rect width="${W}" height="${H}" rx="14"/></clipPath><clipPath id="cut"><path d="M${f(sx)} 0H${W}V${H}H${f(sx - 46)}Z"/></clipPath>
      <linearGradient id="veil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.negro}" stop-opacity=".55"/><stop offset="1" stop-color="${C.negro}" stop-opacity=".1"/></linearGradient>`,
    body: `<g clip-path="url(#panel)">
      <rect width="${W}" height="${H}" fill="url(#metal)"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
      <path d="M${f(sx - 22)} 0H${f(sx - 10)}L${f(sx - 56)} ${H}H${f(sx - 68)}Z" fill="${C.naranja}"/>
      <g clip-path="url(#cut)"><image class="pan" href="${img(strip)}" x="${W - 800}" y="-36" width="900" height="225" preserveAspectRatio="xMidYMid slice"/><rect x="400" width="${W}" height="${H}" fill="url(#veil)"/><rect x="400" width="${W}" height="${H}" fill="url(#dots)"/></g>
      <path d="${n.d}" fill="url(#hot)"/><path d="${t.d}" fill="${C.hueso}"/>
      <rect x="${W - 138}" y="42" width="100" height="48" rx="8" fill="${C.negro}"/><g fill="${C.naranja}">${range(3).map((i) => `<path class="c${i}" d="${lettering('>', { x: W - 121 + i * 24, y: 54, h: 24 }).d}"/>`).join('')}</g>
    </g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="13" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

/* ---------- 02 profile: the wall of screens and the player file ---------- */

const FILE = [
  ['ROLE', ['FRONTEND DEVELOPER', '& AI ENGINEER']],
  ['EDUCATION', ['UNIVERSIDAD PERUANA', 'DE CIENCIAS APLICADAS']],
  ['FOCUS', ['MODERN TETRIS', 'STACKING, FINESSE & SPEED']],
  ['CONTACT', ['JHINTA7@GMAIL.COM']],
  ['INTERESTS', [['VIDEO GAMES', 'TECHNOLOGY'], ['MODERN TETRIS']]], // nested lists are drawn as chips
  ['MOTTO', ['SHIP CLEAN. STACK CLEAN.']],
]

function profile() {
  const W = 1200, S = 34, ROWS = 16, H = S * ROWS, COLS = Math.ceil(W / S), BEAT = 3, CYCLE = FILE.length * BEAT
  const R = rng(77), css = [], b = []
  const screen = (c, r, fill, cls = '') => `<rect${cls} x="${c * S + 2.5}" y="${r * S + 2.5}" width="${S - 5}" height="${S - 5}" rx="7" fill="${fill}"/>`

  b.push(`<rect width="${W}" height="${H}" fill="${C.negro}"/><rect width="${W}" height="${H}" fill="url(#tv)"/>`)
  let idle = ''
  for (const r of range(ROWS)) for (const c of range(COLS)) {
    const v = R()
    if (v < .16) idle += screen(c, r, '#34343B', ` class="p${1 + (v * 25 | 0) % 4}" style="animation-delay:-${f(R() * 8)}s"`)
    else if (v > .94) idle += `<rect class="q${1 + (R() * 2 | 0)}" style="animation-delay:-${f(R() * 5)}s" x="${c * S + 7}" y="${r * S + 8}" width="${S - 14}" height="3" fill="${C.naranja}"/>`
  }
  b.push(idle, `<g clip-path="url(#frame)"><path class="sweep" d="M-260 0H-120L-320 ${H}H-460Z" fill="${C.naranja}" fill-opacity=".05"/></g>`)
  css.push('@keyframes p{0%,100%{opacity:0}50%{opacity:1}}', ...[1, 2, 3, 4].map((i) => `.p${i}{animation:p ${3 + i * 1.7}s ease-in-out infinite}`),
    `@keyframes q{from{transform:translateY(0);opacity:.7}to{transform:translateY(${S - 18}px);opacity:.15}}.q1{animation:q 2.6s linear infinite}.q2{animation:q 4.1s linear infinite}`,
    `@keyframes sweep{to{transform:translateX(${W + 700}px)}}.sweep{animation:sweep 9s linear infinite}`)

  /* the icon of the row under the light; each one lights up in three random waves, so they dissolve into each other */
  const step = 100 / FILE.length
  css.push(`@keyframes icon{0%{opacity:0}1.2%,${f(step - .6)}%{opacity:1}${f(step + .8)}%,100%{opacity:0}}`)
  FILE.forEach(([label], i) => {
    const map = PIXELS[label], waves = ['', '', ''], PX = S / 2, ox = (16 * S - map[0].length * PX) / 2, oy = 5.5 * S + Math.floor((18 - map.length) / 2) * PX
    map.forEach((row, y) => [...row].forEach((v, x) => { if (v !== '.') waves[R() * 3 | 0] += `${v}${ox + x * PX} ${oy + y * PX},` }))
    waves.forEach((w, j) => {
      const at = (v, dx, dy, w2, h) => w.split(',').filter((c) => c[0] === v).map((c) => { const [x, y] = c.slice(1).split(' '); return `M${+x + dx} ${+y + dy}h${w2}v${h}h-${w2}z` }).join('')
      const white = at('o', 3, 3, 11, 11)
      css.push(`.f${i}${j}{opacity:${i ? 0 : 1};animation:icon ${CYCLE}s ${f(i * BEAT + j * .14 - (i ? 0 : .3))}s infinite${i ? '' : ' backwards'}}`)
      b.push(`<g class="f${i}${j}" stroke-width="3" stroke-linejoin="round"><path d="${at('#', 3, 3, 11, 11)}" fill="url(#px)" stroke="url(#px)"/>${white && `<path d="${white}" fill="${C.hueso}" stroke="${C.hueso}"/>`}<path d="${at('#', 4, 3.5, 6, 2)}" fill="#FFF0D7" fill-opacity=".5"/></g>`)
    })
  })

  b.push(`<rect width="${W}" height="172" fill="url(#top)"/>`, heading('02', 'PLAYER PROFILE', 44, 30, 'url(#hot)', C.hueso, .92))

  /* player file: label plates and values; a selection light walks down the rows like a game menu */
  const X = 568, Y = 36, PW = 584, PH = 464, VX = X + 172, VW = PW - 172 - 26
  b.push(`<rect x="${X + 16}" y="${Y + 18}" width="${PW + 12}" height="${PH + 12}" rx="16" fill="${C.brasa}"/><rect x="${X - 11}" y="${Y - 11}" width="${PW + 22}" height="${PH + 22}" rx="18" fill="${C.negro}" stroke="${C.plomo}" stroke-width="2"/>
    <g clip-path="url(#file)"><rect x="${X}" y="${Y}" width="${PW}" height="${PH}" fill="url(#metal)"/><rect x="${X}" y="${Y}" width="${PW}" height="${PH}" fill="url(#dots)"/>
    <path d="${lettering('JHINTA', { x: X + PW + 30, y: Y + PH - 118, h: 130, anchor: 'end' }).d}" fill="#fff" fill-opacity=".03"/>
    <rect x="${X}" y="${Y}" width="${PW}" height="62" fill="url(#tape)"/><path d="M${X + PW - 150} ${Y}h20l-40 62h-20ZM${X + PW - 118} ${Y}h20l-40 62h-20ZM${X + PW - 86} ${Y}h20l-40 62h-20Z" fill="${C.negro}" fill-opacity=".16"/></g>
    ${ink('JHINTA', { x: X + 24, y: Y + 19, h: 24 }, C.negro)}${ink('PLAYER FILE', { x: X + PW - 24, y: Y + 24, h: 14, anchor: 'end' }, C.negro)}`)
  let y = Y + 62 + 10
  FILE.forEach(([label, value], i) => {
    const chips = Array.isArray(value[0]), LH = 26, rh = chips ? 82 : value.length * LH + 18, my = y + rh / 2
    if (i) b.push(`<rect x="${X + 24}" y="${f(y)}" width="${PW - 48}" height="1.5" fill="${C.plomo}" fill-opacity=".7"/>`)
    b.push(`<g class="r${i}"><rect x="${X}" y="${f(y + 2)}" width="${PW}" height="${rh - 3}" fill="${C.naranja}" fill-opacity=".13"/><rect x="${X}" y="${f(y + 2)}" width="6" height="${rh - 3}" fill="${C.naranja}"/></g>`)
    css.push(`.r${i}{opacity:${i ? 0 : 1};animation:row ${CYCLE}s steps(1,end) ${f(i * BEAT)}s infinite ${i ? '' : 'backwards'}}`)
    const lx = X + 24, lw = 126
    b.push(`<path d="M${lx + 9} ${f(my - 15)}H${lx + lw}L${lx + lw - 9} ${f(my + 15)}H${lx}Z" fill="url(#hot)"/>${ink(label, { x: lx + lw / 2, y: my - 6.5, h: fit(label, 13, lw - 30), anchor: 'middle' }, C.negro)}`)
    if (chips) value.forEach((line, r) => {
      let cx = VX
      for (const t of line) {
        const w = unitsOf(t) * .13 + 26, cy = my - 34 + r * 36
        b.push(`<rect x="${f(cx)}" y="${f(cy)}" width="${f(w)}" height="30" rx="8" fill="${C.acero}" stroke="${C.plomo}" stroke-width="1.5"/>${ink(t, { x: cx + 13, y: cy + 8.5, h: 13 }, C.hueso)}`)
        cx += w + 8
      }
    })
    else {
      const h = Math.min(...value.map((t) => fit(t, 17, VW)))
      value.forEach((t, r) => b.push(ink(t, { x: VX, y: my - value.length * LH / 2 + r * LH + (LH - h) / 2, h }, C.hueso)))
      if (i === FILE.length - 1) b.push(`<rect class="caret" x="${f(VX + unitsOf(value[0]) * h / 100 + 9)}" y="${f(my - 10)}" width="10" height="20" fill="${C.naranja}"/>`)
    }
    y += rh
  })
  css.push(`@keyframes row{0%{opacity:1}${f(100 / FILE.length)}%,100%{opacity:0}}@keyframes caret{50%{opacity:0}}.caret{animation:caret 1.1s steps(1,end) infinite}`)
  if (y > Y + PH) throw new Error(`Player file overflows: ${y} > ${Y + PH}`)

  return svg(W, H, '02 // PLAYER PROFILE', {
    css: css.join('\n'),
    defs: `<pattern id="tv" width="${S}" height="${S}" patternUnits="userSpaceOnUse"><rect x="2.5" y="2.5" width="${S - 5}" height="${S - 5}" rx="7" fill="#1A1A1E"/></pattern>
      <linearGradient id="px" gradientUnits="userSpaceOnUse" x1="0" y1="${5.5 * S}" x2="0" y2="${14.5 * S}"><stop offset="0" stop-color="${C.ambar}"/><stop offset=".45" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.brasa}"/></linearGradient>
      <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.negro}" stop-opacity=".8"/><stop offset="1" stop-color="${C.negro}" stop-opacity="0"/></linearGradient>
      <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath><clipPath id="file"><rect x="${X}" y="${Y}" width="${PW}" height="${PH}" rx="12"/></clipPath>`,
    body: `<g clip-path="url(#frame)">${b.join('\n')}</g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

/* ---------- 03 stack: hang tags on a strap ---------- */

const STACK = [
  ['FRONT', [['REACT', 'react'], ['VUE.JS', 'vue'], ['ASTRO', 'astro']]],
  ['LANGS', [['TYPESCRIPT', 'typescript'], ['C++', 'cplusplus'], ['C#'], ['PYTHON', 'python']]],
  ['BACK', [['NODE.JS', 'node'], ['N8N', 'n8n'], ['FIREBASE', 'firebase']]],
  ['DATA', [['POSTGRESQL', 'postgresql'], ['SUPABASE', 'supabase'], ['MYSQL', 'mysql']]],
  ['PLATFORM', [['VPS SERVER', 'linux'], ['GITHUB', 'github'], ['ROBLOX STUDIO', 'robloxstudio']]],
  ['AI', [['OPUS 5.6', 'claude'], ['FABLE 5.2', 'claude'], ['ASTRA 6.3'], ['GEMINI 4 NEON', 'gemini']]],
]

function stack() {
  const W = 1200, SLOPE = 64, PER = 3, TW = 360, TH = 256, GAP = 24, X0 = (W - PER * TW - (PER - 1) * GAP) / 2
  const straps = [262, 614], cords = [34, 62, 40, 66, 32, 54], H = 1092
  const css = [], b = []
  const ground = `M0 ${SLOPE}L${W} 0V${H - SLOPE}L0 ${H}Z`

  b.push(`<path d="${ground}" fill="url(#field)"/><g clip-path="url(#ground)">
    <g class="drift" fill="${C.negro}" fill-opacity=".075">${range(7).map((i) => `<path d="${lettering('JHINTA >>> JHINTA >>> JHINTA', { x: -160, y: -20 + i * 186, h: 150 }).d}" transform="rotate(-9 600 540)"/>`).join('')}</g>
    <rect width="${W}" height="${H}" fill="url(#halftone)" mask="url(#corner)"/>
    <g opacity=".14"><path class="bars" d="${range(12).map((i) => `M${900 + i * 52} ${H}L${1330 + i * 52} 0H${1356 + i * 52}L${926 + i * 52} ${H}Z`).join('')}" fill="${C.negro}"/></g></g>`)
  css.push('@keyframes drift{to{transform:translateX(-240px)}}.drift{animation:drift 50s linear infinite alternate}@keyframes bars{to{transform:translateX(52px)}}.bars{animation:bars 3.2s linear infinite}')
  b.push(heading('03', 'TECH STACK', 48, 88, C.negro, C.negro))

  STACK.forEach(([name, items], i) => {
    const row = i / PER | 0, col = i % PER, sy = straps[row], cx = X0 + col * (TW + GAP) + TW / 2, x = cx - TW / 2, y = sy + 14 + cords[i], light = (row + col) % 3 === 1
    const text = light ? C.negro : C.hueso, accent = light ? '#C73A00' : C.naranja, c = 26
    css.push(`.s${i}{transform-origin:${f(cx)}px ${sy + 14}px;animation:swing ${f(3.6 + (i * 7 % 5) * .42)}s ease-in-out -${f(i * 1.3)}s infinite alternate}`)
    const shape = `M${x + c} ${y}H${x + TW - c}L${x + TW} ${y + c}V${y + TH}H${x}V${y + c}Z`
    /* category name running up the left side, as on the site */
    const th = fit(name, 38, TH - 74), tw = unitsOf(name) * th / 100
    const side = `<g transform="translate(${x + 20} ${y + TH - 20}) rotate(-90)">${ink(name, { h: th }, text)}</g><rect x="${x + 74}" y="${y + 62}" width="2" height="${TH - 82}" fill="${text}" fill-opacity=".16"/>`
    const rows = items.map(([label, ic], j) => {
      const ry = y + 64 + j * 45, h = fit(label, 22, TW - 164)
      const mark = ic ? icon(ic, x + 94, ry, 30, accent) : ink('>', { x: x + 101, y: ry + 5, h: 20 }, accent)
      return mark + ink(label, { x: x + 140, y: ry + 15 - h / 2, h }, text)
    }).join('')
    b.push(`<g class="s${i}"><path d="${shape}" transform="translate(9 11)" fill="#3C0A00" fill-opacity=".34"/><path d="M${f(cx)} ${sy + 10}V${y + 30}" stroke="${C.negro}" stroke-width="8"/><path d="M${f(cx)} ${sy + 10}V${y + 30}" stroke="#4A4A52" stroke-width="3" stroke-dasharray="4 4"/>
      <path d="${shape}" fill="url(#${light ? 'bone' : 'metal'})"/>${light ? '' : `<path d="${shape}" fill="url(#dots)"/>`}
      <circle cx="${f(cx)}" cy="${y + 28}" r="15" fill="#66656B"/><circle cx="${f(cx)}" cy="${y + 28}" r="11.5" fill="#B9B7BD"/><circle cx="${f(cx)}" cy="${y + 28}" r="7.5" fill="${C.negro}"/>${side}${rows}</g>`)
  })
  css.push('@keyframes swing{from{transform:rotate(-1.9deg)}to{transform:rotate(1.9deg)}}')
  for (const sy of straps) b.push(`<rect x="-10" y="${sy + 28}" width="${W + 20}" height="12" fill="#3C0A00" fill-opacity=".3"/><rect x="-10" y="${sy}" width="${W + 20}" height="28" fill="url(#web)" stroke="${C.negro}" stroke-width="2"/><rect x="-10" y="${sy + 1}" width="${W + 20}" height="6" fill="#000" fill-opacity=".3"/>`)

  const t = tape({ id: 'names', y: 994, h: 54, rot: -3.05, phrase: STACK.flatMap(([, l]) => l.map(([n]) => n)).join(' > ') + ' > ', fill: C.negro, inkFill: C.hueso, speed: 46, width: W })
  css.push(t.css); b.push(t.svg)

  return svg(W, H, '03 // TECH STACK', {
    css: css.join('\n'),
    defs: `<clipPath id="ground"><path d="${ground}"/></clipPath><linearGradient id="cornerG" x1="0" y1="1" x2=".7" y2=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="corner"><rect width="${W}" height="${H}" fill="url(#cornerG)"/></mask>`,
    body: `<g clip-path="url(#ground)">${b.join('\n')}</g>`,
  })
}

/* ---------- 06 contact: the avenue and the shipping card ---------- */

const CODE39 = { J: 'nnnnwwwnn', H: 'wnnnnwwnn', I: 'nnwnnwwnn', N: 'nnnnwnnww', T: 'nnnnwnwwn', A: 'wnnnnwnnw', '*': 'nwnnwnwnn' }
function barcode(text, x, y, w, h, fill) { // real Code 39: it scans
  let u = 0; const bars = []
  for (const c of `*${text}*`) { [...CODE39[c]].forEach((k, i) => { const n = k === 'w' ? 3 : 1; if (i % 2 === 0) bars.push([u, n]); u += n }); u++ }
  const k = w / (u - 1)
  return `<path d="${bars.map(([a, n]) => `M${(x + a * k).toFixed(2)} ${y}h${(n * k).toFixed(2)}v${h}h-${(n * k).toFixed(2)}Z`).join('')}" fill="${fill}"/>`
}

function contact() {
  const W = 1200, H = 440, X = 48, Y = 206, CW = 470, CH = 196, c = 34
  const card = `M${X} ${Y}H${X + CW - c}L${X + CW} ${Y + c}V${Y + CH}H${X + c}L${X} ${Y + CH - c}Z`
  return svg(W, H, '06 // CONNECT', {
    css: `@keyframes dolly{from{transform:scale(1)}to{transform:scale(1.05)}}.dolly{transform-origin:760px 260px;animation:dolly 18s ease-in-out infinite alternate}
      @keyframes neon{0%,91%,94%,100%{opacity:0}92%,93%{opacity:.5}}.neon{animation:neon 7s infinite}`,
    defs: `<linearGradient id="left" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.negro}" stop-opacity=".9"/><stop offset=".38" stop-color="${C.negro}" stop-opacity=".55"/><stop offset=".62" stop-color="${C.negro}" stop-opacity="0"/></linearGradient>
      <linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="${C.negro}" stop-opacity="0"/><stop offset="1" stop-color="${C.negro}" stop-opacity=".8"/></linearGradient>
      <linearGradient id="cardG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ambar}"/><stop offset=".45" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.brasa}"/></linearGradient>
      <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>`,
    body: `<g clip-path="url(#frame)">
      <image class="dolly" href="${img('avenue')}" x="0" y="-36" width="1500" height="581" preserveAspectRatio="none" transform="translate(30 0)"/>
      <rect width="${W}" height="${H}" fill="url(#left)"/><rect width="${W}" height="${H}" fill="url(#foot)"/><rect class="neon" width="${W}" height="${H}" fill="#000"/><rect width="${W}" height="${H}" fill="url(#dots)"/>
      ${heading('06', 'CONNECT', X, 34, 'url(#hot)', C.hueso, .95)}
      <path d="${card}" transform="translate(10 12)" fill="#000" fill-opacity=".5"/><path d="${card}" fill="url(#cardG)"/><path d="${card}" fill="url(#halftone)" opacity=".3"/>
      ${icon('gmail', X + 26, Y + 28, 26, C.negro)}${ink('JHINTA7@GMAIL.COM', { x: X + 66, y: Y + 31, h: fit('JHINTA7@GMAIL.COM', 20, CW - 110) }, C.negro)}
      ${ink('>', { x: X + 32, y: Y + 73, h: 18 }, C.negro)}${ink('LIMA, PERU', { x: X + 66, y: Y + 74, h: 16 }, C.negro)}
      ${barcode('JHINTA', X + 40, Y + 110, CW - 74, 62, C.negro)}
    </g><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="15" fill="none" stroke="${C.plomo}" stroke-width="2"/>`,
  })
}

/* ---------- links: nav plates and buttons ---------- */

function plate(num, text) {
  const n = lettering(num, { x: 16, y: 16, h: 14 }), t = lettering(text, { x: 16 + n.w + 26, y: 16, h: 14 }), W = Math.round(16 + n.w + 26 + t.w + 18), H = 46
  return svg(W, H, `${num} ${text}`, {
    body: `<rect width="${W}" height="${H}" rx="11" fill="${C.negro}"/><path d="M11 0H${f(16 + n.w + 12)}V${H}H11A11 11 0 0 1 0 ${H - 11}V11A11 11 0 0 1 11 0Z" fill="url(#hot)"/><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="10" fill="none" stroke="${C.plomo}" stroke-width="2"/><path d="${n.d}" fill="${C.negro}"/><path d="${t.d}" fill="${C.hueso}"/>`,
  })
}

function button(text, mark, hot) {
  const t = lettering(text, { x: 60, y: 21, h: 16 }), W = Math.round(60 + t.w + 24), H = 64, fg = hot ? C.negro : C.hueso
  const sign = ICONS[mark] ? icon(mark, 24, 17, 24, hot ? C.negro : C.naranja) : ink(mark, { x: 36, y: 20, h: 18, anchor: 'middle' }, hot ? C.negro : C.naranja)
  return svg(W, H, text, {
    body: `<rect y="6" width="${W}" height="58" rx="9" fill="${hot ? '#7C2503' : '#000'}"/><rect width="${W}" height="58" rx="9" fill="${hot ? 'url(#tape)' : C.negro}"/>${hot ? '' : `<rect x="1" y="1" width="${W - 2}" height="56" rx="8" fill="none" stroke="${C.plomo}" stroke-width="2"/>`}${sign}<path d="${t.d}" fill="${fg}"/>`,
  })
}

/* ---------- footer ---------- */

function footer() {
  const W = 1200, H = 290
  const grey = greyTape({ id: 'tf', y: 18, h: 36, rot: -1.5, phrase: 'JHINTA >>> FRONTEND >>> AI >>>', speed: 24, width: W })
  return svg(W, H, 'JHINTA // Ship clean. Stack clean.', {
    css: grey.css,
    defs: `<clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath><linearGradient id="cornerG" x1="0" y1="1" x2=".5" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="corner"><rect width="${W}" height="${H}" fill="url(#cornerG)"/></mask>`,
    body: `<g clip-path="url(#frame)"><rect width="${W}" height="${H}" fill="url(#field)"/><rect width="${W}" height="${H}" fill="url(#halftone)" mask="url(#corner)"/>
      ${ink('JHINTA', { x: W / 2, y: 88, h: 140, anchor: 'middle' }, C.negro)}${ink('SHIP CLEAN. STACK CLEAN.', { x: W / 2, y: 250, h: 17, anchor: 'middle' }, C.negro)}${grey.svg}</g>`,
  })
}

/* ---------- main ---------- */

save('assets/header.svg', header())
save('assets/profile.svg', profile())
save('assets/stack.svg', stack())
save('assets/contact.svg', contact())
save('assets/footer.svg', footer())
save('assets/titles/01-arcade.svg', title('01', 'ARCADE', 'strip-1'))
save('assets/titles/04-scoreboard.svg', title('04', 'SCOREBOARD', 'strip-2'))
save('assets/titles/05-grid.svg', title('05', 'CONTRIBUTION GRID', 'strip-3'))
for (const [n, t] of [['01', 'ARCADE'], ['02', 'PROFILE'], ['03', 'STACK'], ['04', 'SCOREBOARD'], ['05', 'GRID'], ['06', 'CONNECT']]) save(`assets/ui/nav-${t.toLowerCase()}.svg`, plate(n, t))
save('assets/ui/btn-portfolio.svg', button('PORTFOLIO', '>', true))
save('assets/ui/btn-linkedin.svg', button('LINKEDIN', 'IN'))
save('assets/ui/btn-email.svg', button('EMAIL', 'gmail'))
save('assets/ui/btn-github.svg', button('GITHUB', 'github'))
