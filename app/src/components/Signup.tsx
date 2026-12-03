import { site, signup } from '../content'
import { Ed } from '../edit'

export default function Signup({ onBook, onAsk }: { onBook: () => void; onAsk: () => void }) {
  return (
    <section className="wrap" id="signup">
      <div className="signup">
        <div>
          <span className="overline">
            <Ed p="signup.overline">{signup.overline}</Ed>
          </span>
          <h2 style={{ fontSize: 'clamp(30px,4vw,44px)', lineHeight: 1.08, margin: '12px 0 14px', color: '#f7f2e7' }}>
            <Ed p="signup.title">{signup.title}</Ed>
          </h2>
          <p style={{ color: 'var(--dim)', margin: 0, maxWidth: '44ch' }}>
            <Ed p="signup.text" multiline>
              {signup.text}
            </Ed>
          </p>
          <div className="contacts">
            <a href={site.tel}>
              <Ed p="site.phone">{site.phone}</Ed>
            </a>
            <span>
              <Ed p="site.address">{site.address}</Ed>
            </span>
            <a href={site.tg} target="_blank" rel="noreferrer">
              <Ed p="site.tgLabel">{site.tgLabel}</Ed>
            </a>
          </div>
        </div>

        <div className="panel">
          <h3>
            <Ed p="signup.panelTitle">{signup.panelTitle}</Ed>
          </h3>
          <p>
            <Ed p="signup.panelText" multiline>
              {signup.panelText}
            </Ed>
          </p>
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
