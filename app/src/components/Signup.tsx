import { useState } from 'react'
import { site, signup } from '../content'

export default function Signup() {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [sent, setSent] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const text = `Здравствуйте! Хочу записаться на встречу клуба ЖИВА.\nИмя: ${name || '—'}\nКонтакт: ${contact || '—'}`
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {})
    setSent(true)
    window.open(site.tg, '_blank', 'noopener')
  }

  return (
    <section className="wrap" id="signup">
      <div className="signup">
        <div>
          <span className="overline">{signup.overline}</span>
          <h2 style={{ fontFamily: 'var(--serif)', fontSize: 'clamp(30px,4vw,44px)', lineHeight: 1.08, margin: '12px 0 14px' }}>
            {signup.title}
          </h2>
          <p style={{ color: 'var(--dim)', margin: 0, maxWidth: '44ch' }}>{signup.text}</p>
          <p style={{ marginTop: 22, fontSize: 15 }}>
            <a href={site.tel} style={{ color: 'var(--g2)' }}>
              {site.phone}
            </a>
            <span style={{ color: 'var(--dim2)' }}> · {site.address}</span>
          </p>
        </div>

        <form className="form" onSubmit={submit}>
          <div className="field">
            <label htmlFor="name">{signup.nameLabel}</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Анна" />
          </div>
          <div className="field">
            <label htmlFor="contact">{signup.contactLabel}</label>
            <input id="contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+7 ... или @nickname" />
          </div>
          <button className="btn btn-grad" type="submit">
            {signup.button}
          </button>
          <p className="hint">{sent ? 'Сообщение скопировано — вставьте его в чат и отправьте.' : signup.hint}</p>
        </form>
      </div>
    </section>
  )
}
