import { hero, next, events } from '../content'
import { splitEvents, ruDate } from '../schedule'
import { Ed, EdBtn, useEdit } from '../edit'

export default function Hero({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  const edit = useEdit()
  const [line1, line2 = ''] = hero.title.split('\n')
  const { upcoming, past } = splitEvents()
  // ближайшая встреча — только с реальной датой; анонс «скоро» её не заменяет
  const upcomingReal = upcoming.find((e) => e.date)
  const lastPast = !upcomingReal && past.length > 0 ? past[0] : null
  const pastIdx = lastPast ? (events as any[]).indexOf(lastPast) : -1

  // Карточка сверху не должна врать: если в анонсе уже другая встреча,
  // показываем её (в кабинете поля остаются редактируемыми как раньше).
  const stale = !!upcomingReal && !edit?.on && next.dateISO !== (upcomingReal.date || upcomingReal.dateEnd)
  const card = stale
    ? {
        ...next,
        date: ruDate(upcomingReal.date || upcomingReal.dateEnd),
        weekday: upcomingReal.weekday,
        time: upcomingReal.time,
        place: upcomingReal.place,
        address: '',
        topics: upcomingReal.program?.length
          ? upcomingReal.program
          : [upcomingReal.text, upcomingReal.note].filter(Boolean) as string[],
        price: upcomingReal.price || '',
        priceNote: upcomingReal.priceNote || '',
      }
    : next

  return (
    <header className="hero" id="top">
      <div className="wrap hero-grid">
        <div>
          <span className="overline">
            <Ed p="hero.overline">{hero.overline}</Ed>
          </span>
          <h1>
            {edit?.on ? (
              <Ed p="hero.title" multiline ph="Заголовок">
                {hero.title}
              </Ed>
            ) : (
              <>
                {line1}{' '}
                <br />
                <em>{line2}</em>
              </>
            )}
          </h1>
          <p>
            <Ed p="hero.lead" multiline>
              {hero.lead}
            </Ed>
          </p>
          <div className="hero-actions">
            <button className="btn btn-grad" onClick={onBook}>
              <Ed p="hero.primary.label">{hero.primary.label}</Ed>
            </button>
            <button className="btn btn-ghost" onClick={onAsk}>
              <Ed p="hero.secondary.label">{hero.secondary.label}</Ed>
            </button>
            <a
              className="btn btn-ghost"
              href={`${import.meta.env.BASE_URL}${hero.rules?.href || 'pravila.pdf'}`}
              target="_blank"
              rel="noreferrer"
            >
              <Ed p="hero.rules.label">{hero.rules?.label || 'Правила клуба'}</Ed>
            </a>
          </div>
          <div className="hero-notes">
            {hero.notes.map((n, i) => (
              <span key={i}>
                {i > 0 && <i />}
                <Ed p={`hero.notes.${i}`}>{n}</Ed>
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
            {edit?.on && pastIdx >= 0 && (
              <div className="ed-tools">
                <EdBtn onClick={() => edit.set(`events.${pastIdx}.statusKind`, 'open')}>вернуть в анонсы</EdBtn>
              </div>
            )}
          </aside>
        ) : (
          <aside className="next">
            <div className="label">
              <Ed p="next.label">{card.label}</Ed>
            </div>
            <div className="date">
              <b>
                <Ed p="next.date">{card.date}</Ed>
              </b>{' '}
              <span className="time">
                <Ed p="next.weekday">{card.weekday}</Ed>
              </span>
            </div>
            <div className="when">
              <span className="time">
                <Ed p="next.time">{card.time}</Ed>
              </span>{' '}
              · <Ed p="next.place">{card.place}</Ed>
            </div>
            <ul>
              {card.topics.map((t, i) => (
                <li key={i}>
                  <Ed p={`next.topics.${i}`}>{t}</Ed>
                </li>
              ))}
            </ul>
            <div className="place">
              <Ed p="next.place">{card.place}</Ed>{card.address && <> · <Ed p="next.address">{card.address}</Ed></>}
            </div>
            {card.price && (
              <div className="price">
                <b className="price-amt">
                  <Ed p="next.price">{card.price}</Ed>
                </b>
                {card.priceNote && (
                  <span className="price-note">
                    <Ed p="next.priceNote">{card.priceNote}</Ed>
                  </span>
                )}
              </div>
            )}
            <button className="btn btn-grad" onClick={onBook}>
              Записаться
            </button>
            {edit?.on && (
              <div className="ed-tools">
                <EdBtn onClick={() => edit.add('next.topics', 'Новый пункт')}>+ пункт</EdBtn>
              </div>
            )}
          </aside>
        )}
      </div>
    </header>
  )
}
