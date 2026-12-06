import { site, afisha, events } from '../content'
import { splitEvents, isPast } from '../schedule'
import { Ed, EdBtn, useEdit } from '../edit'
import { downloadICS } from '../calendar'

export default function Afisha({ onBook }: { onBook: (meeting?: string) => void }) {
  const edit = useEdit()
  const { upcoming } = splitEvents()
  const idx = (e: any) => (events as any[]).indexOf(e)

  return (
    <section className="wrap" id="afisha">
      <div className="sec-head">
        <span className="overline">
          <Ed p="afisha.overline">{afisha.overline}</Ed>
        </span>
        <h2>
          <Ed p="afisha.title">{afisha.title}</Ed>
        </h2>
        <p>
          <Ed p="afisha.lead" multiline>
            {afisha.lead}
          </Ed>
        </p>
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
        {upcoming.map((e, k) => {
          const i = idx(e)
          return (
            <article className="ev" key={e.title + e.day + k}>
              {edit?.on && (
                <div className="ev-tools">
                  <EdBtn onClick={() => edit.set(`events.${i}.statusKind`, 'done')}>в архив</EdBtn>
                  <EdBtn kind="del" onClick={() => edit.del(`events.${i}`)}>
                    удалить
                  </EdBtn>
                </div>
              )}
              <div className={`d${String(e.day).length > 2 ? ' d-range' : ''}`}>
                <b>
                  <Ed p={`events.${i}.day`}>{e.day}</Ed>
                </b>
                <span>
                  <Ed p={`events.${i}.month`}>{e.month}</Ed>
                </span>
              </div>
              <div>
                <h3>
                  <Ed p={`events.${i}.title`}>{e.title}</Ed>
                </h3>
                <p>
                  <Ed p={`events.${i}.text`} multiline>
                    {e.text}
                  </Ed>
                </p>
                <div className="meta">
                  <span>
                    <Ed p={`events.${i}.weekday`}>{e.weekday}</Ed>
                  </span>
                  {e.time && (
                    <span>
                      <Ed p={`events.${i}.time`}>{e.time}</Ed>
                    </span>
                  )}
                  <span>
                    <Ed p={`events.${i}.place`}>{e.place}</Ed>
                  </span>
                </div>
                {e.note && (
                  <div className="note">
                    <Ed p={`events.${i}.note`}>{e.note}</Ed>
                  </div>
                )}
                {e.price && (
                  <div className={`price${e.priceNote ? '' : ' price-wide'}`}>
                    <b className={e.priceNote ? 'price-amt' : 'price-txt'}>
                      <Ed p={`events.${i}.price`}>{e.price}</Ed>
                    </b>
                    {e.priceNote && (
                      <span className="price-note">
                        <Ed p={`events.${i}.priceNote`}>{e.priceNote}</Ed>
                      </span>
                    )}
                  </div>
                )}
                {edit?.on && (
                  <div className="ed-line">
                    в архиве после: <Ed p={`events.${i}.date`}>{e.date || ''}</Ed>
                  </div>
                )}
              </div>
              <div className="side">
                <span className={e.statusKind === 'open' ? 'chip open' : 'chip'}>
                  <Ed p={`events.${i}.status`}>{e.status}</Ed>
                </span>
                {e.statusKind === 'open' && e.date ? (
                  <>
                    <button
                      className="btn btn-grad"
                      onClick={() =>
                        onBook(`${e.day} ${e.month} (${e.weekday})${e.time ? `, ${e.time}` : ''} — ${e.place}`)
                      }
                    >
                      Записаться
                    </button>
                    {e.time && (
                      <button className="btn-cal" onClick={() => downloadICS(e)} title="Добавить в календарь">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                          <rect x="3" y="5" width="18" height="16" rx="3" />
                          <path d="M8 3v4M16 3v4M3 10h18M12 14v4M10 16h4" />
                        </svg>
                        В календарь
                      </button>
                    )}
                  </>
                ) : (
                  <a className="btn btn-ghost" href={site.tg} target="_blank" rel="noreferrer">
                    Узнать дату
                  </a>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {edit?.on && (
        <EdBtn onClick={() => edit.add('events', null)}>+ добавить встречу</EdBtn>
      )}
    </section>
  )
}
