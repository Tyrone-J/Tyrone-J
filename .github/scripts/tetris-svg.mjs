/* ============================================================
   TETRIS AUTOPLAY — animated SVG generator for the profile README
   Ports the heuristic-AI board logic (SHAPES / rotate / normalize /
   planDrop) from the canvas version to a headless simulation, then
   bakes the whole match into a single self-contained SVG driven by
   CSS keyframes (no JS — GitHub sanitizes scripts out of READMEs).

   Usage:  node .github/scripts/tetris-svg.mjs [outfile] [seed]
   ============================================================ */

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { lettering, C } from './glyphs.mjs'

/* ---------- board / tetromino model (ported) ---------- */

const COLS = 10
const ROWS = 18

const SHAPES = {
  I: [[0, 1], [1, 1], [2, 1], [3, 1]],
  O: [[1, 0], [2, 0], [1, 1], [2, 1]],
  T: [[0, 1], [1, 1], [2, 1], [1, 0]],
  S: [[1, 1], [2, 1], [0, 2], [1, 2]],
  Z: [[0, 1], [1, 1], [1, 2], [2, 2]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]],
}

/* portfolio palette: ember, orange and amber, bone and graphite */
const PALETTE = {
  orange: C.brasa,
  orangeB: C.naranja,
  amber: C.ambar,
  white: C.hueso,
  bone: C.ceniza,
  steel: '#5A5A63',
}

/* distribution: mostly orange/white, occasional muted accents */
const PIECE_COLORS = [
  'orange', 'orange', 'white', 'orangeB', 'white',
  'orange', 'bone', 'amber', 'white', 'steel', 'orange',
]

const rotate = (cells) => {
  const xs = cells.map(c => c[0]); const ys = cells.map(c => c[1])
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2
  return cells.map(([x, y]) => [Math.round(cx + (y - cy)), Math.round(cy - (x - cx))])
}

const normalize = (cells) => {
  const minx = Math.min(...cells.map(c => c[0]))
  const miny = Math.min(...cells.map(c => c[1]))
  return cells.map(([x, y]) => [x - minx, y - miny])
}

/* seeded RNG so the committed SVG is reproducible */
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

/* ---------- simulation ---------- */

function simulate(seed, maxFrames) {
  const rnd = mulberry32(seed)
  const keys = Object.keys(SHAPES)
  let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null))
  const frames = []
  let lines = 0
  let pieces = 0

  const collide = (cells, ox, oy) => {
    for (const [x, y] of cells) {
      const gx = x + ox; const gy = y + oy
      if (gx < 0 || gx >= COLS || gy >= ROWS) return true
      if (gy >= 0 && grid[gy][gx]) return true
    }
    return false
  }

  /* heuristic placement: minimise holes, aggregate height and max height */
  const planDrop = (baseCells, color) => {
    let best = null
    for (let r = 0; r < 4; r++) {
      let cells = baseCells
      for (let i = 0; i < r; i++) cells = rotate(cells)
      cells = normalize(cells)
      const w = Math.max(...cells.map(c => c[0])) + 1
      for (let ox = 0; ox <= COLS - w; ox++) {
        let oy = -2
        while (!collide(cells, ox, oy + 1)) oy++
        let agg = 0; let holes = 0; let maxh = 0
        const test = grid.map(row => row.slice())
        for (const [x, y] of cells) { if (y + oy >= 0) test[y + oy][x + ox] = color }
        for (let c = 0; c < COLS; c++) {
          let h = 0; let seen = false
          for (let rr = 0; rr < ROWS; rr++) {
            if (test[rr][c]) { if (!seen) { h = ROWS - rr; seen = true } }
            else if (seen) holes++
          }
          agg += h; maxh = Math.max(maxh, h)
        }
        let cleared = 0
        for (let rr = 0; rr < ROWS; rr++) { if (test[rr].every(v => v)) cleared++ }
        const score = cleared * 3.5 - holes * 2.2 - agg * 0.12 - maxh * 0.2 + rnd() * 0.4
        if (!best || score > best.score) best = { score, cells, ox, oy }
      }
    }
    return best
  }

  const pick = () => ({
    key: keys[Math.floor(rnd() * keys.length)],
    color: PIECE_COLORS[Math.floor(rnd() * PIECE_COLORS.length)],
  })

  /* a frame is { board: flat array of color keys|null, next: 4x4 flat, lines, pieces } */
  const snapshot = (active, next, override) => {
    const board = new Array(ROWS * COLS).fill(null)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) board[r * COLS + c] = grid[r][c]
    }
    if (active) {
      for (const [x, y] of active.cells) {
        const gy = y + active.y; const gx = x + active.x
        if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) board[gy * COLS + gx] = active.color
      }
    }
    if (override) override(board)
    frames.push({ board, next: nextMini(next), lines, pieces })
  }

  const nextMini = (next) => {
    const mini = new Array(16).fill(null)
    if (!next) return mini
    const cells = normalize(SHAPES[next.key].map(c => c.slice()))
    const w = Math.max(...cells.map(c => c[0])) + 1
    const h = Math.max(...cells.map(c => c[1])) + 1
    const dx = Math.floor((4 - w) / 2); const dy = Math.floor((4 - h) / 2)
    for (const [x, y] of cells) mini[(y + dy) * 4 + (x + dx)] = next.color
    return mini
  }

  let current = pick()
  let next = pick()

  while (frames.length < maxFrames) {
    const base = SHAPES[current.key].map(c => c.slice())
    const plan = planDrop(base, current.color)
    if (!plan) break

    /* descent, one row per frame */
    const active = { cells: plan.cells, color: current.color, x: plan.ox, y: -2 }
    for (let y = -2; y <= plan.oy; y++) {
      active.y = y
      snapshot(active, next)
      if (frames.length >= maxFrames) break
    }

    /* lock */
    for (const [x, y] of active.cells) {
      const gy = y + plan.oy; const gx = x + plan.ox
      if (gy >= 0 && gy < ROWS) grid[gy][gx] = active.color
    }
    pieces++

    /* line clear: blink, then collapse */
    const full = []
    for (let r = 0; r < ROWS; r++) { if (grid[r].every(v => v)) full.push(r) }
    if (full.length) {
      for (let b = 0; b < 4; b++) {
        snapshot(null, next, (board) => {
          for (const r of full) {
            for (let c = 0; c < COLS; c++) board[r * COLS + c] = b % 2 === 0 ? 'white' : null
          }
        })
      }
      full.sort((a, b) => a - b)
      for (const r of full) { grid.splice(r, 1); grid.unshift(Array(COLS).fill(null)) }
      lines += full.length
      snapshot(null, next)
    }

    /* top-out: clear the well and keep playing so the loop never dies */
    if (grid[0].some(v => v) || grid[1].some(v => v)) {
      for (let b = 0; b < 3; b++) {
        snapshot(null, next, (board) => { if (b % 2 === 0) board.fill(null) })
      }
      grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null))
      lines = 0
      snapshot(null, next)
    }

    current = next
    next = pick()
  }

  return frames
}

/* ---------- SVG emitter ---------- */

const CELL = 20
const PAD = 16
const HEAD = 34
const BOARD_W = COLS * CELL
const BOARD_H = ROWS * CELL
const SIDE_W = 92
const SHADOW = 10 // orange offset behind the panel, like the portfolio cards
const PW = PAD + BOARD_W + 12 + SIDE_W + PAD
const PH = PAD + HEAD + BOARD_H + PAD
const W = PW + SHADOW
const H = PH + SHADOW

const BX = PAD
const BY = PAD + HEAD
const SX = PAD + BOARD_W + 12

const MINI = 17
const MX = SX + (SIDE_W - MINI * 4) / 2
const MY = BY + 30

/* build one @keyframes rule from a per-frame value series, emitting
   only the points where the value actually changes */
function keyframesFor(series, n, toDecl) {
  const parts = []
  let prev = Symbol('none')
  for (let i = 0; i < n; i++) {
    const v = series[i]
    if (v === prev) continue
    prev = v
    const pct = (i / n) * 100
    parts.push(`${pct.toFixed(3).replace(/\.?0+$/, '')}%{${toDecl(v)}}`)
  }
  return parts
}

function build(frames, opts) {
  const n = frames.length
  const dur = (n * opts.frameMs / 1000).toFixed(1)
  const css = []
  const body = []

  const fillDecl = (v) => `fill:${v ? PALETTE[v] : 'transparent'}`

  /* board cells */
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c
      const series = frames.map(f => f.board[i])
      const kf = keyframesFor(series, n, fillDecl)
      const x = BX + c * CELL + 1.5
      const y = BY + r * CELL + 1.5
      const s = CELL - 3
      if (kf.length <= 1) {
        const v = series[0]
        if (v) body.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="${PALETTE[v]}"/>`)
        continue
      }
      css.push(`@keyframes b${i}{${kf.join('')}}`)
      body.push(`<rect class="b" style="animation-name:b${i}" x="${x}" y="${y}" width="${s}" height="${s}" rx="3"/>`)
    }
  }

  /* next-piece preview */
  for (let i = 0; i < 16; i++) {
    const series = frames.map(f => f.next[i])
    const kf = keyframesFor(series, n, fillDecl)
    const x = MX + (i % 4) * MINI + 1.5
    const y = MY + Math.floor(i / 4) * MINI + 1.5
    const s = MINI - 3
    if (kf.length <= 1) {
      const v = series[0]
      if (v) body.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="2" fill="${PALETTE[v]}"/>`)
      continue
    }
    css.push(`@keyframes n${i}{${kf.join('')}}`)
    body.push(`<rect class="b" style="animation-name:n${i}" x="${x}" y="${y}" width="${s}" height="${s}" rx="2"/>`)
  }

  /* readouts: one group of digit glyphs per distinct value, toggled with opacity */
  const readout = (field, prefix, x, y, cls) => {
    const distinct = [...new Set(frames.map(f => f[field]))]
    for (const v of distinct) {
      const series = frames.map(f => (f[field] === v ? 1 : 0))
      const kf = keyframesFor(series, n, (o) => `opacity:${o}`)
      const label = String(v).padStart(3, '0')
      const digits = [...label].map((d, i) => `<use href="#d${d}" x="${x + i * 25}" y="${y - 12}"/>`).join('')
      if (kf.length <= 1) {
        body.push(`<g class="${cls}" style="opacity:1">${digits}</g>`)
        continue
      }
      css.push(`@keyframes ${prefix}${v}{${kf.join('')}}`)
      body.push(`<g class="${cls}" style="animation-name:${prefix}${v}">${digits}</g>`)
    }
  }
  readout('lines', 'l', SX, BY + 165, 'num')
  readout('pieces', 'p', SX, BY + 225, 'num')

  /* static chrome: grid lines (frame and labels are drawn below) */
  const grid = []
  for (let c = 0; c <= COLS; c++) {
    grid.push(`M${BX + c * CELL} ${BY}V${BY + BOARD_H}`)
  }
  for (let r = 0; r <= ROWS; r++) {
    grid.push(`M${BX} ${BY + r * CELL}H${BX + BOARD_W}`)
  }

  const ink = (text, x, y, h, fill, anchor) => `<path d="${lettering(text, { x, y, h, anchor }).d}" fill="${fill}"/>`
  const digitDefs = [...'0123456789'].map((d) => `<path id="d${d}" d="${lettering(d, { h: 24 }).d}"/>`).join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill-rule="evenodd" role="img" aria-label="Auto-playing Tetris board">
<title>TETRIS // AUTOPLAY</title>
<defs>
<linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" stop-opacity=".07"/>
<stop offset=".55" stop-color="#ffffff" stop-opacity="0"/>
</linearGradient>
<linearGradient id="hot" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="${C.ambar}"/><stop offset=".45" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.brasa}"/>
</linearGradient>
<pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.1" fill="#fff" fill-opacity=".07"/></pattern>
${digitDefs}
</defs>
<style>
.b{animation-duration:${dur}s;animation-timing-function:steps(1,end);animation-iteration-count:infinite;fill:transparent}
.num{fill:${C.hueso};opacity:0;animation-duration:${dur}s;animation-timing-function:steps(1,end);animation-iteration-count:infinite}
@media (prefers-reduced-motion:reduce){.b,.num{animation:none}.num{opacity:0}}
${css.join('\n')}
</style>
<rect x="${SHADOW}" y="${SHADOW}" width="${PW}" height="${PH}" rx="14" fill="${C.brasa}"/>
<rect width="${PW}" height="${PH}" rx="14" fill="${C.negro}"/>
<rect width="${PW}" height="${PH}" rx="14" fill="url(#dots)"/>
<rect x="1" y="1" width="${PW - 2}" height="${PH - 2}" rx="13" fill="none" stroke="${C.plomo}" stroke-width="2"/>
${ink('TETRIS', PAD, PAD + 4, 14, 'url(#hot)')}
${ink('// AUTOPLAY', PAD + lettering('TETRIS', { h: 14 }).w + 10, PAD + 7, 9, C.ceniza)}
${ink('10 X 18', PW - PAD, PAD + 7, 9, '#5A5A63', 'end')}
<path d="M${PAD} ${PAD + 24}H${PW - PAD}" stroke="${C.plomo}"/>
<rect x="${BX}" y="${BY}" width="${BOARD_W}" height="${BOARD_H}" fill="#08080A"/>
<path d="${grid.join('')}" stroke="#FFFFFF" stroke-opacity=".045" stroke-width="1"/>
${body.join('\n')}
<rect x="${BX}" y="${BY}" width="${BOARD_W}" height="${BOARD_H}" fill="url(#sheen)"/>
<rect x="${BX - .5}" y="${BY - .5}" width="${BOARD_W + 1}" height="${BOARD_H + 1}" fill="none" stroke="${C.naranja}" stroke-opacity=".5"/>
${ink('NEXT', SX, BY + 5, 9, C.ceniza)}
<rect x="${MX - 4}" y="${MY - 4}" width="${MINI * 4 + 8}" height="${MINI * 4 + 8}" rx="4" fill="none" stroke="${C.plomo}"/>
${ink('LINES', SX, BY + 138, 9, C.ceniza)}
${ink('PIECES', SX, BY + 198, 9, C.ceniza)}
<path d="M${SX} ${BY + 253}H${SX + SIDE_W}" stroke="${C.plomo}"/>
${ink('HEURISTIC', SX, BY + 264, 8, '#5A5A63')}
${ink('AI // ON', SX, BY + 278, 8, C.naranja)}
</svg>
`
}

/* ---------- main ---------- */

const out = process.argv[2] || 'assets/tetris.svg'
const seed = Number(process.argv[3] || 20260807)
const frames = simulate(seed, 780)
const svg = build(frames, { frameMs: 60 })

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, svg)

const kb = (Buffer.byteLength(svg) / 1024).toFixed(1)
console.log(`${out}  ${frames.length} frames  ${(frames.length * 60 / 1000).toFixed(1)}s loop  ${kb} KB`)
