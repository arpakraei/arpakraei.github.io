import { useCallback, useEffect, useRef, useState } from 'react'
import type { Result } from './db'
import type { Request, Response } from './db.worker'

const TIME_LIMIT = 3000
export type Answer = { sql: string; result: Result | null; error: string | null }
export type Status = 'loading' | 'ready' | 'failed'

/** Runs SQL in a worker, so a slow query can be stopped without freezing the page. */
export function useDatabase(firstSql: string) {
  const [status, setStatus] = useState<Status>('loading')
  const [answer, setAnswer] = useState<Answer | null>(null)
  const worker = useRef<Worker | null>(null)
  const pending = useRef<{ id: number; sql: string; timer?: ReturnType<typeof setTimeout> }>({ id: 0, sql: firstSql })
  const isReady = useRef(false)

  const start = useCallback(() => {
    isReady.current = false
    const w = new Worker(new URL('./db.worker.ts', import.meta.url), { type: 'module' })
    worker.current = w
    w.onerror = () => setStatus('failed')
    w.onmessage = ({ data }: MessageEvent<Response>) => {
      if (data.type === 'failed') return setStatus('failed')
      if (data.type === 'ready') {
        isReady.current = true
        setStatus('ready')
        if (pending.current.sql) send()
        return
      }
      if (data.id !== pending.current.id) return
      clearTimeout(pending.current.timer)
      setAnswer({ sql: pending.current.sql, result: data.type === 'result' ? data.result : null, error: data.type === 'error' ? data.message : null })
    }
  }, [])

  const send = () => {
    const p = pending.current
    clearTimeout(p.timer)
    p.timer = setTimeout(() => {
      worker.current?.terminate()
      setAnswer({ sql: p.sql, result: null, error: 'That query ran for 3 seconds, so I stopped it. Try a smaller one.' })
      pending.current = { id: p.id + 1, sql: '' }
      start()
    }, TIME_LIMIT)
    worker.current?.postMessage({ id: p.id, sql: p.sql } satisfies Request)
  }

  const ask = useCallback((sql: string) => {
    clearTimeout(pending.current.timer)
    pending.current = { id: pending.current.id + 1, sql }
    if (isReady.current) send()
  }, [])

  useEffect(() => {
    start()
    return () => { clearTimeout(pending.current.timer); worker.current?.terminate() }
  }, [start])

  return { status, answer, ask }
}
