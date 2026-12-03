import { useEffect, useState } from 'react'
import { site, hero, next, events, forms, faq, signup } from '../content'

const REPO = 'WAYVE0707/WAYVE0707.github.io'
const LOGIN = 'JIVA'
const PASS = 'TOOR'
const TOKEN_KEY = 'zhiva_gh_token'

type Any = Record<string, any>

const clone = (v: any) => JSON.parse(JSON.stringify(v))

function b64bytes(bytes: Uint8Array) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(s)
}
const b64text = (str: string) => b64bytes(new TextEncoder().encode(str))

async function ghHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }
}

async function ghPut(token: string, path: string, content: string, message: string) {
  const url = `https://api.github.com/repos/${REPO}/contents/${path}`
  const head = await fetch(url, { headers: await ghHeaders(token) })
  const sha = head.ok ? (await head.json()).sha : undefined
  const res = await fetch(url, {
    method: 'PUT',
    headers: await ghHeaders(token),
    body: JSON.stringify({ message, content, sha, branch: 'main' }),
  })
  if (!res.ok) throw new Error((await res.json()).message || 'GitHub отклонил запрос')
}

function Field({ label, value, onChange, area, hint }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {area ? (
        <textarea value={value} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export default function Admin() {
  const [ok, setOk] = useState(sessionStorage.getItem('zhiva_adm') === '1')
  const [login, setLogin] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || '')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [d, setD] = useState<Any>({
    site: clone(site), hero: clone(hero), next: clone(next),
    events: clone(events), forms: clone(forms), faq: clone(faq), signup: clone(signup),
  })

  useEffect(() => {
    if (!ok) return
    fetch(`${import.meta.env.BASE_URL}content.json?v=` + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setD((prev: Any) => ({ ...prev, ...j })))
      .catch(() => {})
  }, [ok])

  const set = (path: string, v: any) =>
    setD((prev: Any) => {
      const copy = clone(prev)
      const keys = path.split('.')
      let cur = copy
      for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]]
      cur[keys[keys.length - 1]] = v
      return copy
    })

  if (!ok) {
    return (
      <div className="adm-login">
        <h1>Личный кабинет</h1>
        <p>Клуб ЖИВА</p>
        <input placeholder="Логин" value={login} onChange={(e) => setLogin(e.target.value)} />
        <input placeholder="Пароль" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
        {err && <b className="adm-err">{err}</b>}
        <button
          onClick={() => {
            if (login.trim().toUpperCase() === LOGIN && pass === PASS) {
              sessionStorage.setItem('zhiva_adm', '1')
              setOk(true)
            } else setErr('Неверный логин или пароль')
          }}
        >
          Войти
        </button>
      </div>
    )
  }

  const publish = async () => {
    if (!token.trim()) {
      setMsg('Сначала вставьте ключ GitHub — без него сайт не обновится.')
      return
    }
    setBusy(true)
    setMsg('Публикуем…')
    try {
      await ghPut(token.trim(), 'app/public/content.json', b64text(JSON.stringify(d, null, 2)), 'Правка сайта из личного кабинета')
      setMsg('✅ Опубликовано. Сайт обновится через минуту.')
    } catch (e: any) {
      setMsg('Ошибка: ' + e.message)
    }
    setBusy(false)
  }

  const upload = async (file: File, name: string) => {
    if (!token.trim()) {
      setMsg('Сначала вставьте ключ GitHub.')
      return
    }
    setBusy(true)
    setMsg('Загружаем картинку…')
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      await ghPut(token.trim(), `app/public/${name}`, b64bytes(bytes), `Картинка ${name}`)
      setMsg('✅ Картинка загружена, обновится через минуту.')
    } catch (e: any) {
      setMsg('Ошибка: ' + e.message)
    }
    setBusy(false)
  }

  const download = () => {
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'content.json'
    a.click()
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <b>Личный кабинет ЖИВА</b>
        <div>
          <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">Открыть сайт</a>
          <button className="adm-mini" onClick={() => { sessionStorage.removeItem('zhiva_adm'); location.reload() }}>Выйти</button>
        </div>
      </header>

      <div className="adm-status">
        <input
          placeholder="Ключ GitHub (вставляется один раз)"
          value={token}
          onChange={(e) => { setToken(e.target.value); localStorage.setItem(TOKEN_KEY, e.target.value) }}
        />
        <button className="adm-btn" disabled={busy} onClick={publish}>{busy ? '…' : 'Опубликовать на сайте'}</button>
        <button className="adm-mini" onClick={download}>Скачать файл</button>
      </div>
      {msg && <div className="adm-msg">{msg}</div>}

      <section>
        <h2>Контакты</h2>
        <Field label="Телефон" value={d.site.phone} onChange={(v) => set('site.phone', v)} hint="Показывается в шапке, блоке записи и подвале" />
        <Field label="Адрес" value={d.site.address} onChange={(v) => set('site.address', v)} />
        <Field label="Ссылка на Telegram-канал" value={d.site.tg} onChange={(v) => set('site.tg', v)} />
        <Field label="Подпись ссылки" value={d.site.tgLabel} onChange={(v) => set('site.tgLabel', v)} />
      </section>

      <section>
        <h2>Первый экран</h2>
        <Field label="Надзаголовок" value={d.hero.overline} onChange={(v) => set('hero.overline', v)} />
        <Field label="Заголовок" area value={d.hero.title} onChange={(v) => set('hero.title', v)} hint="Перенос строки — новая строка на сайте" />
        <Field label="Текст под заголовком" area value={d.hero.lead} onChange={(v) => set('hero.lead', v)} />
      </section>

      <section>
        <h2>Ближайшая встреча</h2>
        <div className="adm-grid">
          <Field label="Дата" value={d.next.date} onChange={(v) => set('next.date', v)} />
          <Field label="День недели" value={d.next.weekday} onChange={(v) => set('next.weekday', v)} />
          <Field label="Время" value={d.next.time} onChange={(v) => set('next.time', v)} />
          <Field label="Место" value={d.next.place} onChange={(v) => set('next.place', v)} />
        </div>
        <Field label="Адрес" value={d.next.address} onChange={(v) => set('next.address', v)} />
        <Field label="Темы встречи" area value={d.next.topics.join('\n')} onChange={(v) => set('next.topics', v.split('\n').filter(Boolean))} hint="Каждая тема с новой строки" />
      </section>

      <section>
        <h2>Афиша</h2>
        {d.events.map((ev: Any, i: number) => (
          <div className="adm-card" key={i}>
            <div className="adm-card-top">
              <b>Встреча {i + 1}</b>
              <button className="adm-mini adm-del" onClick={() => set('events', d.events.filter((_: Any, j: number) => j !== i))}>Удалить</button>
            </div>
            <div className="adm-grid">
              <Field label="День" value={ev.day} onChange={(v) => set(`events.${i}.day`, v)} />
              <Field label="Месяц" value={ev.month} onChange={(v) => set(`events.${i}.month`, v)} />
              <Field label="День недели" value={ev.weekday} onChange={(v) => set(`events.${i}.weekday`, v)} />
              <Field label="Время" value={ev.time} onChange={(v) => set(`events.${i}.time`, v)} />
            </div>
            <Field label="Название" value={ev.title} onChange={(v) => set(`events.${i}.title`, v)} />
            <Field label="Описание" area value={ev.text} onChange={(v) => set(`events.${i}.text`, v)} />
            <Field label="Место" value={ev.place} onChange={(v) => set(`events.${i}.place`, v)} />
            <Field label="Дата (ГГГГ-ММ-ДД)" value={ev.date || ''} onChange={(v) => set(`events.${i}.date`, v)} hint="По этой дате встреча сама уходит в архив после своего дня" />
            <Field label="Отчёт о встрече" area value={ev.report || ''} onChange={(v) => set(`events.${i}.report`, v)} hint="Показывается в архиве; каждая строка — новый абзац" />
            <Field label="Что было на встрече" area value={(ev.program || []).join('\n')} onChange={(v) => set(`events.${i}.program`, v.split('\n').filter(Boolean))} hint="Каждый пункт с новой строки" />
            <div className="adm-grid">
              <Field label="Статус" value={ev.status} onChange={(v) => set(`events.${i}.status`, v)} />
              <label className="adm-field">
                <span>Вид статуса</span>
                <select value={ev.statusKind} onChange={(e) => set(`events.${i}.statusKind`, e.target.value)}>
                  <option value="open">идёт запись</option>
                  <option value="soon">анонс</option>
                  <option value="done">завершилась</option>
                </select>
              </label>
            </div>
          </div>
        ))}
        <button
          className="adm-mini"
          onClick={() =>
            set('events', [
              ...d.events,
              { day: '—', month: 'скоро', weekday: 'анонс', title: 'Новая встреча', text: '', time: '', place: 'Анапа', status: 'анонс', statusKind: 'soon', date: '', report: '', program: [] },
            ])
          }
        >
          + Добавить встречу
        </button>
      </section>

      <section>
        <h2>Вопросы и ответы</h2>
        {d.faq.map((f: Any, i: number) => (
          <div className="adm-card" key={i}>
            <div className="adm-card-top">
              <b>Вопрос {i + 1}</b>
              <button className="adm-mini adm-del" onClick={() => set('faq', d.faq.filter((_: Any, j: number) => j !== i))}>Удалить</button>
            </div>
            <Field label="Вопрос" value={f.q} onChange={(v) => set(`faq.${i}.q`, v)} />
            <Field label="Ответ" area value={f.a} onChange={(v) => set(`faq.${i}.a`, v)} />
          </div>
        ))}
        <button className="adm-mini" onClick={() => set('faq', [...d.faq, { q: 'Новый вопрос', a: '' }])}>+ Добавить вопрос</button>
      </section>

      <section>
        <h2>Блок записи</h2>
        <Field label="Заголовок" value={d.signup?.title || ''} onChange={(v) => set('signup.title', v)} />
        <Field label="Текст" area value={d.signup?.text || ''} onChange={(v) => set('signup.text', v)} />
        <Field label="Текст в карточке" area value={d.signup?.panelText || ''} onChange={(v) => set('signup.panelText', v)} />
      </section>

      <section>
        <h2>Текст форм</h2>
        <Field label="Заголовок формы записи" value={d.forms.book.title} onChange={(v) => set('forms.book.title', v)} />
        <Field label="Подпись под заголовком (запись)" value={d.forms.book.sub} onChange={(v) => set('forms.book.sub', v)} />
        <Field label="Подпись под заголовком (вопрос)" value={d.forms.ask.sub} onChange={(v) => set('forms.ask.sub', v)} />
      </section>

      <section>
        <h2>Картинки</h2>
        <label className="adm-field">
          <span>Фон сайта (jpg, горизонтальное фото)</span>
          <input type="file" accept="image/jpeg" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'bg.jpg')} />
        </label>
        <label className="adm-field">
          <span>Логотип (png с прозрачным фоном)</span>
          <input type="file" accept="image/png" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'logo-mark.png')} />
        </label>
        <p className="adm-note">Картинки применяются сразу после загрузки — обновите сайт через минуту.</p>
      </section>

      <div className="adm-bottom">
        <button className="adm-btn" disabled={busy} onClick={publish}>{busy ? '…' : 'Опубликовать на сайте'}</button>
      </div>
    </div>
  )
}
