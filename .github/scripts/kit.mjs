/* ============================================================
   KIT — what every drawing of the README shares: palette
   gradients, block lettering, tapes and the SVG wrapper.
   Colors live in glyphs.mjs (C).
   ============================================================ */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { lettering, unitsOf, C } from './glyphs.mjs'
import { ICONS } from './icons.mjs'

export const rng = (a) => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const f = (n) => +n.toFixed(1)
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const img = (name) => `data:image/webp;base64,${readFileSync(new URL(`./img/${name}.webp`, import.meta.url)).toString('base64')}`
export const ink = (text, o, fill, extra = '') => `<path d="${lettering(text, o).d}" fill="${fill}"${extra}/>`
export const fit = (text, h, max) => Math.min(h, max / unitsOf(text.toUpperCase()) * 100) // cap height that keeps the text inside max px
export const icon = (name, x, y, size, fill) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(size) / 24})" d="${ICONS[name]}" fill="${fill}" fill-rule="nonzero"/>`

const DEFS = `
  <linearGradient id="hot" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.ambar}"/><stop offset=".45" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.brasa}"/></linearGradient>
  <linearGradient id="slab" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${C.ambar}"/><stop offset=".34" stop-color="${C.naranja}"/><stop offset=".74" stop-color="${C.brasa}"/><stop offset="1" stop-color="${C.profundo}"/></linearGradient>
  <linearGradient id="tape" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.brasa}"/><stop offset=".52" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.ambar}"/></linearGradient>
  <linearGradient id="field" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#E63C00"/><stop offset=".22" stop-color="${C.brasa}"/><stop offset=".55" stop-color="${C.naranja}"/><stop offset="1" stop-color="${C.ambar}"/></linearGradient>
  <linearGradient id="metal" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#2C2C32"/><stop offset=".46" stop-color="#17171A"/><stop offset="1" stop-color="#0F0F12"/></linearGradient>
  <linearGradient id="bone" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#FFFDFA"/><stop offset="1" stop-color="#CFCDD1"/></linearGradient>
  <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.1" fill="#fff" fill-opacity=".075"/></pattern>
  <pattern id="halftone" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="6.5" cy="6.5" r="2.7" fill="${C.negro}" fill-opacity=".34"/></pattern>
  <pattern id="web" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#1B1B1F"/><rect width="3" height="6" fill="#2B2B30"/></pattern>`

export const svg = (W, H, label, { defs = '', css = '', body }) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill-rule="evenodd" role="img" aria-label="${label}">
  <title>${label}</title>
  <defs>${DEFS}${defs}</defs>
  <style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
  ${body}
</svg>`

export const save = (path, out) => {
  mkdirSync(path.split('/').slice(0, -1).join('/'), { recursive: true })
  /* small pieces do not need every shared gradient: drop the defs nobody references */
  out = out.replace(/\s*<(linearGradient|pattern) id="(\w+)"[\s\S]*?<\/\1>/g, (def, _t, id) => (out.includes(`url(#${id})`) ? def : ''))
  writeFileSync(path, out.replace(/\n\s+/g, '\n').trim() + '\n')
  console.log(`${path}  ${(Buffer.byteLength(out) / 1024).toFixed(1)} KB`)
}

/* a tape: a band with a phrase repeated along it, sliding forever */
export function tape({ id, y, h, rot, phrase, fill, inkFill, speed, dir = -1, width, stroke }) {
  const lh = h * .54, unit = (unitsOf(phrase) + 36) * lh / 100
  let d = ''
  for (const i of range(Math.ceil((width + 200) / unit) + 1)) d += lettering(phrase, { x: -100 + i * unit, y: y + (h - lh) / 2, h: lh }).d
  const [a, b] = dir < 0 ? [0, -unit] : [-unit, 0]
  return {
    css: `@keyframes ${id}{from{transform:translateX(${f(a)}px)}to{transform:translateX(${f(b)}px)}}.${id}{animation:${id} ${f(unit / speed)}s linear infinite}`,
    svg: `<g transform="rotate(${rot} ${width / 2} ${y + h / 2})">
      <rect x="-60" y="${y + 9}" width="${width + 120}" height="${h}" fill="#000" fill-opacity=".45"/>
      <rect x="-60" y="${y}" width="${width + 120}" height="${h}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="2"` : ''}/>
      <path class="${id}" d="${d}" fill="${inkFill}"/>
    </g>`,
  }
}
export const greyTape = (o) => tape({ fill: '#1C1C20', inkFill: '#5A5A63', stroke: '#34343A', dir: 1, ...o })

/* section heading, as on the site: huge number with the title under it */
export const heading = (num, text, x, y, numFill, textFill, k = 1) =>
  `${ink(num, { x, y, h: 88 * k }, numFill)}${ink(text, { x, y: y + 106 * k, h: 34 * k }, textFill)}`
