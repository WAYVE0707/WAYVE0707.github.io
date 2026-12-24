import { useState } from 'react'
import { site, forms, next } from '../content'
import { splitEvents } from '../schedule'

type Kind = 'book' | 'ask'

export default function LeadForm({
  kind,
  meeting: meetingProp,
  onClose,
}: {
  kind: Kind
  meeting?: string
  onClose: () => void
}) {
  const cfg = forms[kind]
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')

  // форма открыта не с карточки встречи: берём ближайшую будущую встречу,
  // а не поля анонса next — иначе после прошедшей даты форма пишет вчерашнюю встречу
  const nearest = splitEvents().upcoming.find((e) => e.date || e.dateEnd)
  const meetPlace = [next.place, next.address].filter(Boolean).join(', ')
  const meeting =
    meetingProp ||
    (nearest
      ? `${nearest.day} ${nearest.month} (${nearest.weekday})${nearest.time ? `, ${nearest.time}` : ''} — ${nearest.place}`
      : `${next.date} (${next.weekday})${next.time ? `, ${next.time}` : ''} — ${meetPlace}`)
  const text =
    kind === 'book'
      ? `Встреча: ${meeting}\nИмя: ${name || '—'}\nКонтакт: ${contact || '—'}${message ? `\nКомментарий: ${message}` : ''}`
      : `Вопрос: ${message || '—'}\nИмя: ${name || '—'}\nКонтакт: ${contact || '—'}`

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending')

    // 1) отправляем заявку боту: ntfy-канал или собственный воркер
    if (site.formEndpoint) {
      try {
        const payload =
          site.formMode === 'ntfy'
            ? {
                topic: site.formTopic,
                title: kind === 'book' ? 'Новая заявка на встречу' : 'Новый вопрос с сайта',
                message: text,
                tags: [kind === 'book' ? 'calendar' : 'question'],
              }
            : { type: kind, name, contact, message, page: location.href }
        const res = await fetch(site.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('bad response')
        setState('ok')
        return
      } catch {
        /* падаем в резервный путь */
      }
    }

    // 2) резервный путь без сервера: открываем бота/канал с готовым текстом
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {})
    const target = site.botUsername ? `https://t.me/${site.botUsername}?text=${encodeURIComponent(text)}` : site.tg
    window.open(target, '_blank', 'noopener')
    setState('ok')
  }

  if (state === 'ok') {
    return (
      <div className="ok">
        <b>{cfg.okTitle}</b>
        <p>{cfg.okText}</p>
        <button className="btn btn-ghost" style={{ marginTop: 18, width: '100%' }} onClick={onClose}>
          Закрыть
        </button>
      </div>
    )
  }

  return (
    <>
      <div className="top">
        <h3>{cfg.title}</h3>
      </div>
      <p className="sub">{kind === 'book' ? meeting : cfg.sub}</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="f-name">Как вас зовут</label>
          <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Анна" required />
        </div>
        <div className="field">
          <label htmlFor="f-contact">Телефон или @telegram</label>
          <input id="f-contact" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="+7 ... или @nickname" required />
        </div>
        <div className="field">
          <label htmlFor="f-msg">{kind === 'book' ? 'Комментарий (необязательно)' : 'Ваш вопрос'}</label>
          <textarea
            id="f-msg"
            rows={kind === 'book' ? 2 : 3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={kind === 'book' ? 'Например: приду с подругой' : 'Что хотите узнать?'}
            required={kind === 'ask'}
          />
        </div>
        <button className="btn btn-grad" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? 'Отправляем…' : cfg.submit}
        </button>
        <p className="hint">Заявка уйдёт напрямую в Telegram клуба — ответ придёт вам в Telegram или по телефону.</p>
      </form>
    </>
  )
}
