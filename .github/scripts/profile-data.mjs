/* ============================================================
   PROFILE DATA — reads contributions and languages from GitHub
   and saves the few numbers the drawings need.

   Usage:  GITHUB_TOKEN=... node .github/scripts/profile-data.mjs <login> [out.json]
   The token GitHub gives to every workflow is enough: only public
   data is read. Without a token there is no need to run this: the
   drawings use the copy saved in .github/data/profile.json.
   ============================================================ */

import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { pathToFileURL } from 'node:url'

export const QUERIES = {
  years: 'query($login:String!){user(login:$login){contributionsCollection{contributionYears}}}',
  calendar: 'query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}',
  lastYear: 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}',
  languages: 'query($login:String!,$after:String){user(login:$login){repositories(first:100,after:$after,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){pageInfo{hasNextPage endCursor}nodes{languages(first:30){edges{size node{name}}}}}}}',
}

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']

/* history: { '2026-12-23': 5, ... } since the first year · grid: weeks of [date, count, level 0-4] · bytes: { TypeScript: 1234, ... } */
export function summarize({ login, history, grid, bytes }) {
  const today = grid.at(-1).at(-1)[0]
  const days = Object.keys(history).filter((d) => d <= today).sort()
  const run = () => ({ length: 0, start: null, end: null })
  let longest = run(), current = run(), total = 0
  for (const d of days) {
    const n = history[d]
    total += n
    if (n) current = { length: current.length + 1, start: current.start ?? d, end: d }
    else if (d !== today) current = run() // today still counts: the day is not over
    if (current.length > longest.length) longest = { ...current }
  }
  const sum = Object.values(bytes).reduce((a, b) => a + b, 0)
  const languages = Object.entries(bytes).sort((a, b) => b[1] - a[1]).map(([name, b]) => [name, +(b / sum * 100).toFixed(2)])
  return { login, updated: today, total, first: days.find((d) => history[d]) ?? null, current, longest, languages, grid }
}

async function main(login, out) {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('GITHUB_TOKEN is missing')
  const ask = async (query, variables) => {
    const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-readme' }, body: JSON.stringify({ query, variables: { login, ...variables } }) })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || body.errors || !body.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors ?? body).slice(0, 400)}`)
    return body.data.user
  }
  const { contributionYears } = (await ask(QUERIES.years)).contributionsCollection
  const history = {}
  for (const y of contributionYears) {
    const u = await ask(QUERIES.calendar, { from: `${y}-01-01T00:00:00Z`, to: `${y}-12-31T23:59:59Z` })
    for (const w of u.contributionsCollection.contributionCalendar.weeks) for (const d of w.contributionDays) history[d.date] = d.contributionCount
  }
  const last = (await ask(QUERIES.lastYear)).contributionsCollection.contributionCalendar
  const grid = last.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount, LEVELS.indexOf(d.contributionLevel)]))
  for (const [date, count] of grid.flat()) history[date] = count
  const bytes = {}
  for (let after = null, more = true; more;) {
    const { pageInfo, nodes } = (await ask(QUERIES.languages, { after })).repositories
    for (const n of nodes) for (const e of n.languages.edges) bytes[e.node.name] = (bytes[e.node.name] ?? 0) + e.size
    after = pageInfo.endCursor; more = pageInfo.hasNextPage
  }
  save(out, summarize({ login, history, grid, bytes }))
}

export function save(out, data) {
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(data).replace(/\]\],/g, ']],\n') + '\n')
  console.log(`${out}: ${data.total} contributions, streak ${data.current.length} (best ${data.longest.length}), ${data.languages.length} languages`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [login, out = '.github/data/profile.json'] = process.argv.slice(2)
  if (!login) throw new Error('Usage: node profile-data.mjs <login> [out.json]')
  await main(login, out)
}
