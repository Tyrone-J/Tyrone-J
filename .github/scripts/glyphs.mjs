/* ============================================================
   JHINTA lettering — the blocky techwear alphabet from the
   portfolio, as plain SVG paths. Every glyph sits on a 100-unit
   tall grid, so text needs no font: it renders the same on every
   browser and survives GitHub's SVG sanitizer.
   Counters are plain sub-paths: use fill-rule="evenodd".
   ============================================================ */

const G = {
  A: [94, 'M14 0H80L94 14V100H60V72H34V100H0V14ZM34 28H60V44H34Z'],
  B: [92, 'M0 0H78L92 14V42L84 50L92 58V86L78 100H0ZM34 28H60V40H34ZM34 60H60V72H34Z'],
  C: [88, 'M14 0H88V30H34V70H88V100H14L0 86V14Z'],
  D: [94, 'M0 0H80L94 14V86L80 100H0ZM34 30H60V70H34Z'],
  E: [88, 'M0 0H88V30H34V40H88V60H34V70H88V100H0Z'],
  F: [88, 'M0 0H88V30H34V40H80V64H34V100H0Z'],
  G: [92, 'M14 0H88V30H34V70H58V62H44V42H92V86L78 100H14L0 86V14Z'],
  H: [94, 'M0 0H34V36H60V0H94V100H60V66H34V100H0Z'],
  I: [36, 'M0 0H36V88L24 100H0Z'],
  J: [92, 'M58 0H92V86L78 100H14L0 86V58H34V70H58Z'],
  K: [94, 'M0 0H34V36L58 0H94L60 50L94 100H58L34 64V100H0Z'],
  L: [84, 'M0 0H36V66H84V100H14L0 86Z'],
  M: [120, 'M0 0H38L60 30L82 0H120V100H88V52L70 74H50L32 52V100H0Z'],
  N: [96, 'M0 0H46L64 40V0H96V100H50L32 60V100H0Z'],
  O: [96, 'M14 0H82L96 14V86L82 100H14L0 86V14ZM32 42H64V58H32Z'],
  P: [94, 'M0 0H80L94 14V56L80 70H34V100H0ZM34 27H60V43H34Z'],
  Q: [104, 'M14 0H82L96 14V78L104 86V100H14L0 86V14ZM32 42H64V58H32Z'],
  R: [94, 'M0 0H80L94 14V52L82 62L94 74V100H62V76L52 66H34V100H0ZM34 27H62V39H34Z'],
  S: [92, 'M14 0H92V30H34V40H92V86L78 100H0V70H58V60H0V14Z'],
  T: [92, 'M0 0H92V34H64V86L50 100H28V34H0Z'],
  U: [92, 'M0 0H34V66H58V0H92V86L78 100H14L0 86Z'],
  V: [92, 'M0 0H34V52L46 62L58 52V0H92V60L60 100H32L0 60Z'],
  W: [120, 'M0 0H32V66H44V0H76V66H88V0H120V86L106 100H14L0 86Z'],
  X: [92, 'M0 0H36L46 26L56 0H92L64 50L92 100H56L46 74L36 100H0L28 50Z'],
  Y: [92, 'M0 0H34V26L46 34L58 26V0H92V44L66 66V100H26V66L0 44Z'],
  Z: [92, 'M0 0H92V30L42 70H92V100H0V70L50 30H0Z'],
  0: [92, 'M14 0H78L92 14V86L78 100H14L0 86V14ZM34 28H58V72H34Z'],
  1: [62, 'M8 0H62V100H28V30H8Z'],
  2: [92, 'M0 0H78L92 14V60H34V70H92V100H0V40H58V30H0Z'],
  3: [92, 'M0 0H78L92 14V86L78 100H0V70H58V60H20V40H58V30H0Z'],
  4: [92, 'M0 0H34V40H58V0H92V100H58V70H0Z'],
  5: [92, 'M0 0H92V30H34V40H78L92 54V86L78 100H0V70H58V60H0Z'],
  6: [92, 'M14 0H88V30H34V40H78L92 54V86L78 100H14L0 86V14ZM34 62H58V72H34Z'],
  7: [92, 'M0 0H92V34L60 100H24L54 34H0Z'],
  8: [92, 'M14 0H78L92 14V40L84 50L92 60V86L78 100H14L0 86V60L8 50L0 40V14ZM34 26H58V38H34ZM34 62H58V74H34Z'],
  9: [92, 'M14 0H78L92 14V86L78 100H4V70H58V60H14L0 46V14ZM34 26H58V38H34Z'],
  '>': [52, 'M0 0H26L52 50L26 100H0L26 50Z'],
  '/': [86, 'M54 0H86L32 100H0Z'],
  '-': [50, 'M0 38H50V62H0Z'],
  '.': [30, 'M0 70H30V100H0Z'],
  ':': [30, 'M0 20H30V46H0ZM0 70H30V96H0Z'],
  ',': [30, 'M0 70H30V96L16 114H4V100H0Z'],
  '+': [86, 'M28 12H58V36H82V64H58V88H28V64H4V36H28Z'],
  '#': [100, 'M20 0H42V22H58V0H80V22H100V44H80V56H100V78H80V100H58V78H42V100H20V78H0V56H20V44H0V22H20ZM42 44H58V56H42Z'],
  '&': [100, 'M14 0H66L78 12V40L70 48L78 56H100V76H88L100 100H14L0 86V58L8 50L0 42V14ZM34 26H46V38H34ZM34 62H54V76H34Z'],
  '%': [108, 'M0 0H38V38H0ZM12 12H26V26H12ZM78 0H104L40 100H14ZM70 62H108V100H70ZM82 74H96V88H82Z'],
  '?': [88, 'M0 0H74L88 14V52L74 64H58V70H28V40H54V30H0ZM28 78H58V100H28Z'],
  '@': [110, 'M14 0H96L110 14V64H74V36H40V64H86V22H24V78H110V86L96 100H14L0 86V14Z'],
  ' ': [36, ''],
}

const advance = (c) => G[c][0] + (c === '>' ? -14 : 8)

/* width of a string in glyph units (the trailing gap is not counted) */
export const unitsOf = (text) => [...text].reduce((w, c) => w + advance(c), 0) - 8

/* move/scale a glyph path: it only uses absolute M, L, H, V and Z */
const place = (d, k, ox, oy) => {
  const r = (v) => +v.toFixed(2)
  const tok = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g) ?? []
  let out = ''
  for (let i = 0; i < tok.length;) {
    const t = tok[i++]
    if (t === 'M' || t === 'L') { out += `${t}${r(+tok[i] * k + ox)} ${r(+tok[i + 1] * k + oy)}`; i += 2 }
    else if (t === 'H') out += `H${r(+tok[i++] * k + ox)}`
    else if (t === 'V') out += `V${r(+tok[i++] * k + oy)}`
    else out += 'Z'
  }
  return out
}

/* one path for a whole string. x/y is the top-left corner, h the cap height in px */
export function lettering(text, { x = 0, y = 0, h = 100, anchor = 'start' } = {}) {
  text = text.toUpperCase()
  for (const c of text) if (!G[c]) throw new Error(`No glyph for "${c}" in "${text}"`)
  const k = h / 100, w = unitsOf(text) * k
  let cx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  let d = ''
  for (const c of text) { if (G[c][1]) d += place(G[c][1], k, cx, y); cx += advance(c) * k }
  return { d, w }
}

/* single glyph, centred on (0, 0): for text laid along a circle */
export function glyphAt(c, h) {
  const k = h / 100
  return { d: place(G[c][1], k, -G[c][0] * k / 2, -h / 2), w: G[c][0] * k, adv: advance(c) * k }
}

/* the portfolio palette */
export const C = {
  negro: '#0B0B0D', grafito: '#141417', acero: '#202025', plomo: '#3A3A41',
  ceniza: '#B3B1B7', hueso: '#F1EFEC',
  brasa: '#FF5412', naranja: '#FC8B35', ambar: '#FFB545', profundo: '#B32C00',
}
