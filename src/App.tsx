import { useMemo, useState } from 'react'
import { Answer, ProjectList } from './components/Answer'
import { TileWall } from './components/TileWall'
import { projects, questions, type TileRecord } from './data/seed'
import { useDatabase } from './useDatabase'
import { litNames, queryForTile } from './view'

export default function App() {
  const { status, answer, ask } = useDatabase(questions[0].sql)
  const [sql, setSql] = useState(questions[0].sql)
  const lit = useMemo(() => litNames(answer?.result ?? null), [answer])
  const current = questions.find(q => q.sql === (answer?.sql ?? questions[0].sql))
  const failed = status === 'failed'

  const go = (next: string) => { setSql(next); ask(next) }
  const pick = (r: TileRecord) => { if (!failed) go(queryForTile(r)) }
  const count = answer?.result?.rows.length ?? 0

  return (
    <>
      <header className="hero">
        <div className="in">
          <nav aria-label="Main"><strong>Reza Pakraei</strong><span><a href="#story">My story</a><a href="#contact">Contact</a></span></nav>
          <div className="intro">
            <div>
              <h1>Who am I?</h1>
              <p className="lead">I’m Reza, a full-stack developer who spent 15+ years keeping databases and hospital systems running. Now I build AI tools and web apps with that same care for reliability.</p>
              <p>So I put myself in a database. Ask it something, and the matching tiles light up.</p>
            </div>
            <TileWall lit={lit} onPick={pick} />
          </div>
        </div>
      </header>

      <main>
        <section className="ask" aria-label="Ask my database">
          <div className="in">
            <div className="questions">
              {questions.map(q => <button key={q.ask} type="button" aria-pressed={q === current} disabled={failed} onClick={() => go(q.sql)}>{q.ask}</button>)}
            </div>

            {failed ? (
              <>
                <p className="message">The database couldn’t start in this browser. Here are my projects without it.</p>
                <ProjectList items={projects} />
              </>
            ) : (
              <>
                <div className="reply">
                  <h2 aria-live="polite">{answer?.error ? 'That query didn’t work.' : current?.reply ?? `${count} ${count === 1 ? 'row' : 'rows'} found.`}</h2>
                  <form onSubmit={e => { e.preventDefault(); ask(sql) }}>
                    <label htmlFor="sql">The query behind this answer. You can edit it.</label>
                    <textarea id="sql" value={sql} rows={sql.split('\n').length} spellCheck={false} autoCapitalize="off" onChange={e => setSql(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ask(sql) } }} />
                    <div><button type="submit">Run query</button><span className="quiet">Tables: projects, skills, chapters, strengths</span></div>
                  </form>
                </div>
                <div className="answer">
                  {answer?.error && <p className="message" role="alert">{answer.error}</p>}
                  {answer?.result && <Answer result={answer.result} />}
                  {!answer && <ProjectList items={projects} />}
                </div>
              </>
            )}
          </div>
        </section>

        <section className="story" id="story">
          <div className="in">
            <h2>The same story, without SQL</h2>
            <div className="columns">
              <p>I started in university computer services in 2005. I went on to manage SQL Server and Oracle databases, support hospital information systems, and teach at university.</p>
              <p>Then I moved to web development and graduated from HackYourFuture Denmark. I care about details, take responsibility for what I ship, and like working in a team. I use Claude Code in my development work.</p>
              <p>Next, I’m learning AI agents and RAG, TypeScript, and automated testing. <strong>I’m looking for a developer role in Denmark.</strong></p>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact">
        <div className="in">
          <h2>Now, who are you?</h2>
          <p>Tell me what you’re building. I’m in Aarhus, Denmark.</p>
          <p className="links"><a href="mailto:arpakraei@gmail.com">arpakraei@gmail.com</a><a href="https://www.linkedin.com/in/ahmad-reza-pakraei/">LinkedIn</a><a href="https://github.com/arpakraei">GitHub</a></p>
          <p className="made">Built with React, TypeScript and SQLite. <a href="https://github.com/arpakraei/arpakraei.github.io">See how it works</a></p>
        </div>
      </footer>
    </>
  )
}
