import { site, signup } from '../content'

export default function Signup({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  return (
    <section className="wrap" id="signup">
      <div className="signup">
        <div>
          <span className="overline">{signup.overline}</span>
          <h2 style={{ fontSize: 'clamp(30px,4vw,44px)', lineHeight: 1.08, margin: '12px 0 14px', color: '#f7f2e7' }}>
            {signup.title}
          </h2>
          <p style={{ color: 'var(--dim)', margin: 0, maxWidth: '44ch' }}>{signup.text}</p>
          <div className="contacts">
            <a href={site.tel}>{site.phone}</a>
            <span>{site.address}</span>
            <a href={site.tg} target="_blank" rel="noreferrer">
              Telegram-канал клуба
            </a>
          </div>
        </div>

        <div className="panel">
          <h3>Записаться</h3>
          <p>Оставьте имя и контакт — подтвердим место в группе.</p>
          <button className="btn btn-grad" onClick={onBook}>
            Оставить заявку
          </button>
          <button className="btn btn-ghost" onClick={onAsk}>
            Задать вопрос
          </button>
        </div>
      </div>
    </section>
  )
}
