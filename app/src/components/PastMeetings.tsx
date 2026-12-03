import { useState } from 'react'
import { splitEvents, type Ev } from '../schedule'

function Row({ e }: { e: Ev }) {
  const [open, setOpen] = useState(false)
  return (
    <article className={open ? 'past-item open' : 'past-item'}>
      <button className="past-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="past-date">
          <b>{e.day}</b>
          <small>{e.month}</small>
        </span>
        <span className="past-title">
          <b>{e.title}</b>
          <small>
            {e.weekday} · {e.time} · {e.place}
          </small>
        </span>
        <span className="chip done">состоялась</span>
        <span className={open ? 'past-plus open' : 'past-plus'} aria-hidden="true" />
      </button>

      {open && (
        <div className="past-body">
          {e.report ? (
            e.report.split('\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)
          ) : (
            <p>{e.text}</p>
          )}
          {e.program && e.program.length > 0 && (
            <ul>
              {e.program.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  )
}

export default function PastMeetings() {
  const { past } = splitEvents()
  if (past.length === 0) return null

  return (
    <section className="wrap" id="past">
      <div className="sec-head">
        <span className="overline">архив</span>
        <h2>Прошедшие встречи</h2>
        <p>Всё, что уже состоялось: темы, практики и отчёты. Раскройте встречу, чтобы посмотреть.</p>
      </div>
      <div className="past-list">
        {past.map((e) => (
          <Row key={e.title + e.day} e={e} />
        ))}
      </div>
    </section>
  )
}
