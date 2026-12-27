import initSqlJs, { type Database } from 'sql.js'
import { beforeAll, describe, expect, it } from 'vitest'
import { questions, records } from './data/seed'
import { createDb, MAX_ROWS, run } from './db'
import { litNames, queryForTile, viewFor } from './view'

let db: Database
beforeAll(async () => { db = createDb(await initSqlJs()) })

describe('preset questions', () => {
  it.each([
    [0, 6, 'projects'], [1, 3, 'projects'], [2, 5, 'chapters'], [3, 11, 'skills'], [4, 4, 'strengths'],
  ] as const)('question %i returns %i rows shown as %s', (i, count, view) => {
    const result = run(db, questions[i]!.sql)
    expect(result.rows).toHaveLength(count)
    expect(viewFor(result)).toBe(view)
    expect(litNames(result).size).toBe(count)
  })
})

describe('visitor queries', () => {
  it('explains wrong SQL and keeps working', () => {
    expect(() => run(db, 'SELEC * FROM projects')).toThrow(/syntax error/)
    expect(() => run(db, 'SELECT * FROM salary')).toThrow(/no such table/)
    expect(run(db, 'SELECT 1').rows).toEqual([[1]])
  })
  it('refuses writes', () => expect(() => run(db, 'DROP TABLE projects')).toThrow(/read-only/))
  it('asks for a query when empty', () => expect(() => run(db, '  ')).toThrow(/Type a query/))
  it('reports no rows', () => expect(viewFor(run(db, "SELECT * FROM skills WHERE name = 'COBOL'"))).toBe('empty'))
  it('caps very long results', () => {
    const r = run(db, 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n) SELECT i FROM n')
    expect(r.rows).toHaveLength(MAX_ROWS)
    expect(r.capped).toBe(true)
  })
  it('falls back to a table', () => expect(viewFor(run(db, 'SELECT count(*) FROM skills'))).toBe('table'))
})

it('fills the wall with unique tiles that all have an answer', () => {
  expect(records).toHaveLength(26)
  expect(new Set(records.map(r => r.name)).size).toBe(26)
  for (const r of records) expect(run(db, queryForTile(r)).rows.length, r.name).toBeGreaterThan(0)
})
