import { projects, type Project } from '../data/seed'
import type { Cell, Result } from '../db'
import { viewFor } from '../view'

export function ProjectList({ items }: { items: Project[] }) {
  return (
    <ul className={`projects${items.length === 1 ? ' one' : ''}`}>
      {items.map(p => (
        <li data-turn key={p.name}>
          <img src={`./img/${p.image}`} alt={`Screenshot of ${p.name}`} width="880" height="550" />
          <h3>{p.name}</h3>
          <p>{p.about}</p>
          <p className="quiet">{p.stack}{p.note && <><br />{p.note}</>}</p>
          <p className="links">{p.demo && <a href={p.demo}>Open live demo</a>}<a href={p.code}>View code</a></p>
        </li>
      ))}
    </ul>
  )
}

export function Answer({ result }: { result: Result }) {
  const { columns, rows, capped } = result
  const cell = (row: Cell[], column: string) => String(row[columns.indexOf(column)] ?? '')

  switch (viewFor(result)) {
    case 'empty':
      return <p className="message" data-turn>No rows match. Change the query or pick a question above.</p>
    case 'projects': {
      const names = new Set(rows.map(r => cell(r, 'name')))
      return <ProjectList items={projects.filter(p => names.has(p.name))} />
    }
    case 'chapters':
      return <ol className="chapters">{rows.map(r => <li data-turn key={cell(r, 'name')}><span className="quiet">{cell(r, 'years')}</span><h3>{cell(r, 'name')}</h3><p>{cell(r, 'about')}</p></li>)}</ol>
    case 'strengths':
      return <ul className="strengths">{rows.map(r => <li data-turn key={cell(r, 'name')}><h3>{cell(r, 'name')}</h3><p>{cell(r, 'proof')}</p></li>)}</ul>
    case 'skills': {
      const areas = [...new Set(rows.map(r => cell(r, 'area')))]
      return <dl className="skills">{areas.map(a => <div data-turn key={a}><dt>{a}</dt>{rows.filter(r => cell(r, 'area') === a).map(r => <dd key={cell(r, 'name')}>{cell(r, 'name')}</dd>)}</div>)}</dl>
    }
    default:
      return (
        <>
          <div className="scroll" data-turn><table>
            <thead><tr>{columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c === null ? <em>none</em> : c}</td>)}</tr>)}</tbody>
          </table></div>
          {capped && <p className="quiet">Showing the first {rows.length} rows.</p>}
        </>
      )
  }
}
