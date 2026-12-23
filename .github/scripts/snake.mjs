/* ============================================================
   SNAKE — finds the walk that eats every active day of the grid.
   Pure logic, no drawing: positions are [col, row] in cells.
   ============================================================ */

const DIRS = [[1, 0], [0, 1], [0, -1], [-1, 0]]

/* shortest way from `from` to the best cell by score(cell, distance), without stepping on `blocked` */
function search(from, { cols, rows }, blocked, score) {
  const key = (c, r) => (r + 1) * (cols + 5) + c + 2
  const prev = new Map([[key(...from), null]])
  let ring = [from], dist = 0, best = null
  while (ring.length) {
    const next = []
    dist++
    if (best && dist > best.limit) break
    for (const cell of ring) for (const [dc, dr] of DIRS) {
      const c = cell[0] + dc, r = cell[1] + dr, k = key(c, r)
      if (c < -2 || c > cols + 1 || r < -1 || r > rows || prev.has(k) || blocked.has(k)) continue
      prev.set(k, cell)
      next.push([c, r])
      const s = score(c, r, dist)
      if (s !== null && (!best || s < best.s)) best = { s, cell: [c, r], limit: s }
    }
    ring = next
  }
  if (!best) return null
  const path = []
  for (let at = best.cell; at && at !== from; at = prev.get(key(...at))) path.unshift(at)
  return path
}

/* food: Set of 'col,row' · size(eaten) gives the length of the snake · pull: how much it hates leaving old weeks behind */
function walk(food, box, size, pull) {
  const left = new Set(food), key = (c, r) => (r + 1) * (box.cols + 5) + c + 2
  const path = [[-3, 3], [-2, 3]], eaten = []
  while (left.size) {
    const minCol = Math.min(...[...left].map((k) => +k.split(',')[0]))
    const body = new Set(path.slice(-size(eaten.length)).map((p) => key(...p)))
    const score = (c, r, d) => (left.has(`${c},${r}`) ? d + pull * (c - minCol) : null)
    const step = search(path.at(-1), box, body, score) ?? search(path.at(-1), box, new Set(), score)
    for (const cell of step) {
      path.push(cell)
      const k = cell.join()
      if (left.delete(k)) eaten.push([k, path.length - 1])
    }
  }
  return { path, eaten }
}

export function solve(food, box, size) {
  const runs = [0, .3, .6, 1, 1.5, 2.5].map((pull) => walk(food, box, size, pull))
  const { path, eaten } = runs.sort((a, b) => a.path.length - b.path.length)[0]
  /* leave through the right side until the whole body is gone */
  const body = new Set(), out = search(path.at(-1), box, body, (c, r, d) => (c === box.cols + 1 ? d : null)) ?? []
  path.push(...out)
  const [, row] = path.at(-1)
  for (let i = 0; i <= size(eaten.length) + 1; i++) path.push([box.cols + 2 + i, row])
  return { path, eaten }
}
