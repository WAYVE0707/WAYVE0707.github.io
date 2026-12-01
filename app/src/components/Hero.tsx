import { hero, next, site } from '../content'

export default function Hero() {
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
            <a className="btn btn-grad" href={hero.primary.href}>
              {hero.primary.label}
            </a>
            <a className="btn btn-ghost" href={hero.secondary.href} target="_blank" rel="noreferrer">
              {hero.secondary.label}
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
          <a className="btn btn-grad" href={site.tg} target="_blank" rel="noreferrer">
            Записаться
          </a>
        </aside>
      </div>
    </header>
  )
}
