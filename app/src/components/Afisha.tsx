import { site, afisha } from '../content'
import { splitEvents } from '../schedule'

export default function Afisha({ onBook }: { onBook: (meeting?: string) => void }) {
  const { upcoming } = splitEvents()
  return (
    <section className="wrap" id="afisha">
      <div className="sec-head">
        <span className="overline">{afisha.overline}</span>
        <h2>{afisha.title}</h2>
        <p>{afisha.lead}</p>
      </div>
      <div className="afisha">
        {upcoming.length === 0 && (
          <article className="ev">
            <div className="d">
              <b>—</b>
              <span>скоро</span>
            </div>
            <div>
              <h3>Новая встреча скоро</h3>
              <p>Дату и тему публикуем в Telegram-канале. Напишите, чтобы попасть в список приглашённых.</p>
            </div>
            <div className="side">
              <span className="chip">анонс</span>
              <a className="btn btn-ghost" href={site.tg} target="_blank" rel="noreferrer">
                Узнать дату
              </a>
            </div>
          </article>
        )}
        {upcoming.map((e) => (
          <article className="ev" key={e.title + e.day}>
            <div className="d">
              <b>{e.day}</b>
              <span>{e.month}</span>
            </div>
            <div>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <div className="meta">
                <span>{e.weekday}</span>
                {e.time && <span>{e.time}</span>}
                <span>{e.place}</span>
              </div>
              {e.note && <div className="note">{e.note}</div>}
              {e.price && <div className="price">{e.price}</div>}
            </div>
            <div className="side">
              <span className={e.statusKind === 'open' ? 'chip open' : 'chip'}>{e.status}</span>
              {e.statusKind === 'open' && e.date ? (
                <button
                  className="btn btn-grad"
                  onClick={() =>
                    onBook(`${e.day} ${e.month} (${e.weekday})${e.time ? `, ${e.time}` : ''} — ${e.place}`)
                  }
                >
                  Записаться
                </button>
              ) : (
                <a className="btn btn-ghost" href={site.tg} target="_blank" rel="noreferrer">
                  Узнать дату
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
