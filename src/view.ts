import { projects, records, type TileRecord } from './data/seed'
import type { Result } from './db'

export type View = 'empty' | 'projects' | 'chapters' | 'skills' | 'strengths' | 'table'

const projectNames = new Set(projects.map(p => p.name))

/** Picks how to show a result from what it contains, so edited queries get good views too. */
export function viewFor({ columns, rows }: Result): View {
  if (rows.length === 0) return 'empty'
  const has = (...names: string[]) => names.every(n => columns.includes(n))
  const name = columns.indexOf('name')
  if (name >= 0 && rows.every(r => projectNames.has(String(r[name])))) return 'projects'
  if (has('name', 'years', 'about')) return 'chapters'
  if (has('name', 'area')) return 'skills'
  if (has('name', 'proof')) return 'strengths'
  return 'table'
}

/** Names of the records that appear in a result: these tiles light up. */
export function litNames(result: Result | null): Set<string> {
  const cells = new Set(result?.rows.flat().map(String))
  return new Set(records.map(r => r.name).filter(n => cells.has(n)))
}

/** The query a tile runs when pressed. A skill shows the projects that use it, if any do. */
export function queryForTile({ table, name }: TileRecord): string {
  if (table === 'skills' && projects.some(p => p.stack.split(', ').includes(name)))
    return `SELECT name, about\nFROM projects\nWHERE stack LIKE '%${name}%';`
  return `SELECT *\nFROM ${table}\nWHERE name = '${name}';`
}
