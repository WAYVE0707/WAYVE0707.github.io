import { events, site } from '../content'

export default function Afisha({ onBook }: { onBook: () => void }) {
  return (
    <section className="wrap" id="afisha">
      <div className="sec-head">
        <span className="overline">афиша</span>
        <h2>Ближайшие встречи</h2>
        <p>Живые встречи клуба: лекция и практика в зале. Даты обновляем здесь и в Telegram-канале.</p>
      </div>
      <div className="afisha">
        {events.map((e) => (
          <article className="ev" key={e.title}>
            <div className="d">
              <b>{e.day}</b>
              <span>{e.month}</span>
            </div>
            <div>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <div className="meta">
                <span>{e.weekday}</span>
                <span>{e.time}</span>
                <span>{e.place}</span>
              </div>
            </div>
            <div className="side">
              <span className={e.statusKind === 'open' ? 'chip open' : 'chip'}>{e.status}</span>
              {e.statusKind === 'open' ? (
                <button className="btn btn-grad" onClick={onBook}>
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
