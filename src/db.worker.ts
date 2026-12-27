// The build with the engine embedded: one file fewer to fetch and nothing to locate at run time.
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js'
import { createDb, run, type Result } from './db'

export interface Request { id: number; sql: string }
export type Response = { type: 'ready' } | { type: 'failed' } | { type: 'result'; id: number; result: Result } | { type: 'error'; id: number; message: string }

const post = (r: Response) => self.postMessage(r)

initSqlJs()
  .then(SQL => {
    const db = createDb(SQL)
    self.onmessage = ({ data: { id, sql } }: MessageEvent<Request>) => {
      try { post({ type: 'result', id, result: run(db, sql) }) }
      catch (e) { post({ type: 'error', id, message: e instanceof Error ? e.message : String(e) }) }
    }
    post({ type: 'ready' })
  })
  .catch(() => post({ type: 'failed' }))
