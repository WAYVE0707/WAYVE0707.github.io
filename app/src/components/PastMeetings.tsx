import { useState } from 'react'
import { events, past as pastText } from '../content'
import { splitEvents, type Ev } from '../schedule'
import { Ed, EdBtn, useEdit } from '../edit'

function Row({ e, i }: { e: Ev; i: number }) {
  const [open, setOpen] = useState(false)
  const edit = useEdit()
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

      {(open || edit?.on) && (
        <div className="past-body">
          {e.report ? (
            <Ed p={`events.${i}.report`} as="p" multiline>
              {e.report}
            </Ed>
          ) : (
            <Ed p={`events.${i}.text`} as="p" multiline>
              {e.text}
            </Ed>
          )}
          {e.program && e.program.length > 0 && (
            <ul>
              {e.program.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          )}
          {edit?.on && (
            <div className="ed-tools">
              <EdBtn onClick={() => edit.set(`events.${i}.statusKind`, 'open')}>вернуть в анонсы</EdBtn>
              <EdBtn kind="del" onClick={() => edit.del(`events.${i}`)}>
                удалить
              </EdBtn>
            </div>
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
        <span className="overline">
          <Ed p="past.overline">{pastText.overline}</Ed>
        </span>
        <h2>
          <Ed p="past.title">{pastText.title}</Ed>
        </h2>
        <p>
          <Ed p="past.lead" multiline>
            {pastText.lead}
          </Ed>
        </p>
      </div>
      <div className="past-list">
        {past.map((e) => (
          <Row key={e.title + e.day} e={e} i={(events as any[]).indexOf(e)} />
        ))}
      </div>
    </section>
  )
}
