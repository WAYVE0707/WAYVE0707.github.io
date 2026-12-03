import { hero, next } from '../content'
import { splitEvents } from '../schedule'

export default function Hero({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  const [line1, line2] = hero.title.split('\n')
  const { upcoming, past } = splitEvents()
  // ближайшая встреча — только с реальной датой; анонс «скоро» её не заменяет
  const upcomingReal = upcoming.find((e) => e.date)
  const lastPast = !upcomingReal && past.length > 0 ? past[0] : null

  return (
    <header className="hero" id="top">
      <div className="wrap hero-grid">
        <div>
          <span className="overline">{hero.overline}</span>
          <h1>
            {line1}
            <br />
            <em>{line2}</em>
          </h1>
          <p>{hero.lead}</p>
          <div className="hero-actions">
            <button className="btn btn-grad" onClick={onBook}>
              {hero.primary.label}
            </button>
            <button className="btn btn-ghost" onClick={onAsk}>
              {hero.secondary.label}
            </button>
            <a
              className="btn btn-ghost"
              href={`${import.meta.env.BASE_URL}${hero.rules?.href || 'pravila.pdf'}`}
              target="_blank"
              rel="noreferrer"
            >
              {hero.rules?.label || 'Правила клуба'}
            </a>
          </div>
          <div className="hero-notes">
            {hero.notes.map((n, i) => (
              <span key={n}>
                {i > 0 && <i />}
                {n}
              </span>
            ))}
          </div>
        </div>

        {lastPast ? (
          <aside className="next">
            <div className="label">прошедшая встреча</div>
            <div className="date">
              <b>
                {lastPast.day} {lastPast.month}
              </b>{' '}
              <span className="time">{lastPast.weekday}</span>
            </div>
            <div className="when">
              <span className="time">{lastPast.time}</span> · {lastPast.place}
            </div>
            <ul>
              <li>Встреча состоялась</li>
              <li>Отчёт и практики — в архиве ниже</li>
              <li>Следующую встречу анонсируем в канале</li>
            </ul>
            <div className="place">{lastPast.place}</div>
            <a className="btn btn-grad" href="#past">
              Смотреть отчёт
            </a>
          </aside>
        ) : (
          <aside className="next">
            <div className="label">{next.label}</div>
            <div className="date">
              <b>{next.date}</b> <span className="time">{next.weekday}</span>
            </div>
            <div className="when">
              <span className="time">{next.time}</span> · {next.place}
            </div>
            <ul>
              {next.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="place">
              {next.place} · {next.address}
            </div>
            <button className="btn btn-grad" onClick={onBook}>
              Записаться
            </button>
          </aside>
        )}
      </div>
    </header>
  )
}
