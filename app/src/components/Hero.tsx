import { hero, next } from '../content'

export default function Hero({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  const [line1, line2] = hero.title.split('\n')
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
          <div className="place">{next.address}</div>
          <button className="btn btn-grad" onClick={onBook}>
            Записаться
          </button>
        </aside>
      </div>
    </header>
  )
}
