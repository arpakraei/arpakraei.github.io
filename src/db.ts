import type { Database, SqlJsStatic } from 'sql.js'
import { chapters, projects, skills, strengths } from './data/seed'

export type Cell = string | number | null
export interface Result { columns: string[]; rows: Cell[][]; capped: boolean }

export const MAX_ROWS = 100

export function createDb(SQL: SqlJsStatic): Database {
  const db = new SQL.Database()
  db.run(`
    CREATE TABLE projects (name TEXT PRIMARY KEY, about TEXT, stack TEXT, code TEXT, demo TEXT);
    CREATE TABLE skills (name TEXT PRIMARY KEY, area TEXT);
    CREATE TABLE chapters (name TEXT PRIMARY KEY, years TEXT, about TEXT);
    CREATE TABLE strengths (name TEXT PRIMARY KEY, proof TEXT);`)
  for (const p of projects) db.run('INSERT INTO projects VALUES (?,?,?,?,?)', [p.name, p.about, p.stack, p.code, p.demo])
  for (const s of skills) db.run('INSERT INTO skills VALUES (?,?)', [s.name, s.area])
  for (const c of chapters) db.run('INSERT INTO chapters VALUES (?,?,?)', [c.name, c.years, c.about])
  for (const s of strengths) db.run('INSERT INTO strengths VALUES (?,?)', [s.name, s.proof])
  db.run('PRAGMA query_only = 1')
  return db
}

/** Runs the first statement in `sql`. Throws an Error with a message meant for the visitor. */
export function run(db: Database, sql: string): Result {
  if (!sql.trim()) throw new Error('Type a query first, for example SELECT * FROM projects;')
  try {
    const statement = db.prepare(sql)
    try {
      const rows: Cell[][] = []
      let capped = false
      while (statement.step()) {
        if (rows.length === MAX_ROWS) { capped = true; break }
        rows.push(statement.get().map(c => (c instanceof Uint8Array ? '(binary)' : c)))
      }
      return { columns: statement.getColumnNames(), rows, capped }
    } finally {
      statement.free()
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e)
    throw new Error(/readonly/i.test(message) ? 'This database is read-only. Try a SELECT.' : `SQLite says: ${message}`)
  }
}
