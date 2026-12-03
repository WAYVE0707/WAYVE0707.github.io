import { useEffect, useMemo, useState } from 'react'
import { site, hero, next, events, forms, faq, signup, afisha } from '../content'
import { isPast, todayISO, type Ev } from '../schedule'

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

async function ghPut(token: string, path: string, content: string, message: string) {
  const url = `https://api.github.com/repos/${REPO}/contents/${path}`
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' }
  const head = await fetch(url, { headers })
  const sha = head.ok ? (await head.json()).sha : undefined
  const res = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message, content, sha, branch: 'main' }) })
  if (!res.ok) throw new Error((await res.json()).message || 'GitHub отклонил запрос')
}

function Field({ label, value, onChange, area, hint, type }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string; type?: string }) {
  return (
    <label className="fld">
      <span>{label}</span>
      {area ? (
        <textarea value={value} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input type={type || 'text'} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <small>{hint}</small>}
    </label>
  )
}

function Block({ icon, title, hint, children, open }: { icon: string; title: string; hint?: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="blk" open={open}>
      <summary>
        <span className="blk-ico">{icon}</span>
        <span className="blk-t">
          <b>{title}</b>
          {hint && <small>{hint}</small>}
        </span>
        <span className="blk-ar" />
      </summary>
      <div className="blk-body">{children}</div>
    </details>
  )
}

function EventCard({ ev, i, onSet, onDelete, onMove }: { ev: Any; i: number; onSet: (p: string, v: any) => void; onDelete: () => void; onMove: (dir: number) => void }) {
  const [open, setOpen] = useState(false)
  const past = isPast(ev as Ev)
  return (
    <div className={past ? 'evc past' : 'evc'}>
      <div className="evc-head">
        <div className="evc-date">
          <b>{ev.day || '—'}</b>
          <small>{ev.month || ''}</small>
        </div>
        <div className="evc-main">
          <b>{ev.title || 'Без названия'}</b>
          <small>
            {ev.weekday || ''} {ev.time ? `· ${ev.time}` : ''} {ev.place ? `· ${ev.place}` : ''}
          </small>
        </div>
        <span className={past ? 'pill past' : 'pill'}>{past ? 'архив' : 'анонс'}</span>
        <button className="mini" onClick={() => setOpen(!open)}>{open ? 'Свернуть' : 'Изменить'}</button>
      </div>

      {open && (
        <div className="evc-body">
          <div className="grid2">
            <Field label="День (02 или 25–27)" value={ev.day || ''} onChange={(v) => onSet(`events.${i}.day`, v)} />
            <Field label="Месяц" value={ev.month || ''} onChange={(v) => onSet(`events.${i}.month`, v)} />
            <Field label="День недели" value={ev.weekday || ''} onChange={(v) => onSet(`events.${i}.weekday`, v)} />
            <Field label="Время" value={ev.time || ''} onChange={(v) => onSet(`events.${i}.time`, v)} hint="Пусто — время не показывается" />
          </div>
          <Field label="Название" value={ev.title || ''} onChange={(v) => onSet(`events.${i}.title`, v)} />
          <Field label="Описание" area value={ev.text || ''} onChange={(v) => onSet(`events.${i}.text`, v)} />
          <Field label="Место" value={ev.place || ''} onChange={(v) => onSet(`events.${i}.place`, v)} />
          <div className="grid2">
            <Field label="Дата начала (ГГГГ-ММ-ДД)" value={ev.date || ''} onChange={(v) => onSet(`events.${i}.date`, v)} hint="После этой даты встреча уйдёт в архив" />
            <Field label="Дата окончания" value={ev.dateEnd || ''} onChange={(v) => onSet(`events.${i}.dateEnd`, v)} hint="Для многодневных, например ретрита" />
          </div>
          <div className="grid2">
            <Field label="Сбор / пометка" value={ev.note || ''} onChange={(v) => onSet(`events.${i}.note`, v)} hint="Например: Сбор гостей в 13:45" />
            <Field label="Стоимость" value={ev.price || ''} onChange={(v) => onSet(`events.${i}.price`, v)} hint="Например: 10 000 ₽ · членам клуба −40%" />
          </div>
          <label className="fld">
            <span>Статус</span>
            <select value={ev.statusKind || 'open'} onChange={(e) => onSet(`events.${i}.statusKind`, e.target.value)}>
              <option value="open">идёт запись</option>
              <option value="soon">анонс</option>
              <option value="done">завершилась</option>
            </select>
          </label>
          <Field label="Надпись на плашке" value={ev.status || ''} onChange={(v) => onSet(`events.${i}.status`, v)} />
          <Field label="Отчёт о встрече" area value={ev.report || ''} onChange={(v) => onSet(`events.${i}.report`, v)} hint="Показывается в архиве; каждая строка — новый абзац" />
          <div className="evc-actions">
            <button className="mini" onClick={() => onMove(-1)}>↑ выше</button>
            <button className="mini" onClick={() => onMove(1)}>↓ ниже</button>
            <button className="mini del" onClick={onDelete}>Удалить</button>
          </div>
        </div>
      )}
    </div>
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
  const [tab, setTab] = useState<'up' | 'past'>('up')
  const [d, setD] = useState<Any>({
    site: clone(site), hero: clone(hero), next: clone(next), afisha: clone(afisha),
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

  const rows = useMemo(
    () => (d.events || []).map((e: Any, i: number) => ({ e, i, past: isPast(e as Ev) })).filter((r: Any) => (tab === 'past' ? r.past : !r.past)),
    [d.events, tab],
  )
  const counts = useMemo(() => {
    const all = (d.events || []).map((e: Any) => isPast(e as Ev))
    return { up: all.filter((x: boolean) => !x).length, past: all.filter((x: boolean) => x).length }
  }, [d.events])

  if (!ok) {
    return (
      <div className="login">
        <div className="login-card">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
          <h1>Личный кабинет</h1>
          <p>Клуб ЖИВА · управление сайтом</p>
          <input placeholder="Логин" value={login} onChange={(e) => setLogin(e.target.value)} />
          <input placeholder="Пароль" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          {err && <b className="err">{err}</b>}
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

  const move = (idx: number, dir: number) => {
    const arr = clone(d.events)
    const to = idx + dir
    if (to < 0 || to >= arr.length) return
    ;[arr[idx], arr[to]] = [arr[to], arr[idx]]
    set('events', arr)
  }

  const addEvent = () => {
    const day = new Date()
    day.setDate(day.getDate() + 7)
    const p = (n: number) => String(n).padStart(2, '0')
    const iso = `${day.getFullYear()}-${p(day.getMonth() + 1)}-${p(day.getDate())}`
    set('events', [
      ...d.events,
      {
        day: p(day.getDate()), month: 'дек', weekday: 'среда', title: 'Новая встреча',
        text: '', time: '14:00–16:00', place: 'Анапа', status: 'идёт запись', statusKind: 'open',
        date: iso, report: '', note: 'Сбор гостей в 13:45', program: [],
      },
    ])
    setTab('up')
  }

  return (
    <div className="adm">
      <header className="top">
        <div className="brand">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
          <div>
            <b>Личный кабинет</b>
            <small>clubjiva.ru</small>
          </div>
        </div>
        <div className="top-r">
          <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">Сайт ↗</a>
          <button className="mini" onClick={() => { sessionStorage.removeItem('zhiva_adm'); location.reload() }}>Выйти</button>
        </div>
      </header>

      <div className="pub">
        <input
          placeholder="Ключ GitHub (вставляется один раз)"
          value={token}
          onChange={(e) => { setToken(e.target.value); localStorage.setItem(TOKEN_KEY, e.target.value) }}
        />
        <small className="pub-hint">Ключ GitHub хранится только в этом браузере. Публикация — кнопкой внизу.</small>
      </div>
      {msg && <div className="msg">{msg}</div>}

      <Block icon="🏠" title="Главный экран" hint="Заголовок и текст первого экрана">
        <Field label="Надзаголовок" value={d.hero.overline} onChange={(v) => set('hero.overline', v)} />
        <Field label="Заголовок" area value={d.hero.title} onChange={(v) => set('hero.title', v)} hint="Перенос строки — новая строка на сайте" />
        <Field label="Текст под заголовком" area value={d.hero.lead} onChange={(v) => set('hero.lead', v)} />
      </Block>

      <Block icon="⭐" title="Плашка ближайшей встречи" hint="Карточка справа сверху">
        <div className="grid2">
          <Field label="Дата" value={d.next.date} onChange={(v) => set('next.date', v)} />
          <Field label="День недели" value={d.next.weekday} onChange={(v) => set('next.weekday', v)} />
          <Field label="Время" value={d.next.time} onChange={(v) => set('next.time', v)} />
          <Field label="Место" value={d.next.place} onChange={(v) => set('next.place', v)} />
        </div>
        <Field label="Адрес / зал" value={d.next.address} onChange={(v) => set('next.address', v)} />
        <Field label="Темы встречи" area value={(d.next.topics || []).join('\n')} onChange={(v) => set('next.topics', v.split('\n').filter(Boolean))} hint="Каждая тема с новой строки" />
      </Block>

      <Block icon="📅" title="Анонс встреч" hint="Список встреч на сайте" open>
        <div className="tabs">
          <button className={tab === 'up' ? 'tab on' : 'tab'} onClick={() => setTab('up')}>Анонсы · {counts.up}</button>
          <button className={tab === 'past' ? 'tab on' : 'tab'} onClick={() => setTab('past')}>Архив · {counts.past}</button>
        </div>
        <Field label="Заголовок блока" value={d.afisha?.title || ''} onChange={(v) => set('afisha.title', v)} />
        <Field label="Подпись под заголовком" area value={d.afisha?.lead || ''} onChange={(v) => set('afisha.lead', v)} />
        {rows.length === 0 && <p className="empty">Здесь пока пусто.</p>}
        {rows.map(({ e, i }: Any) => (
          <EventCard
            key={i}
            ev={e}
            i={i}
            onSet={set}
            onDelete={() => set('events', d.events.filter((_: Any, j: number) => j !== i))}
            onMove={(dir: number) => move(i, dir)}
          />
        ))}
        <button className="add" onClick={addEvent}>+ Добавить встречу</button>
      </Block>

      <Block icon="📞" title="Контакты" hint="Телефон, адрес, канал">
        <Field label="Телефон" value={d.site.phone} onChange={(v) => set('site.phone', v)} />
        <Field label="Адрес" value={d.site.address} onChange={(v) => set('site.address', v)} />
        <Field label="Ссылка на Telegram-канал" value={d.site.tg} onChange={(v) => set('site.tg', v)} />
        <Field label="Подпись ссылки" value={d.site.tgLabel} onChange={(v) => set('site.tgLabel', v)} />
      </Block>

      <Block icon="✍️" title="Блок записи и формы" hint="Тексты в блоке записи и в окнах">
        <Field label="Заголовок блока записи" value={d.signup?.title || ''} onChange={(v) => set('signup.title', v)} />
        <Field label="Текст блока записи" area value={d.signup?.text || ''} onChange={(v) => set('signup.text', v)} />
        <Field label="Текст в карточке записи" area value={d.signup?.panelText || ''} onChange={(v) => set('signup.panelText', v)} />
        <Field label="Подпись в окне записи" value={d.forms.book.sub} onChange={(v) => set('forms.book.sub', v)} />
        <Field label="Подпись в окне вопроса" value={d.forms.ask.sub} onChange={(v) => set('forms.ask.sub', v)} />
      </Block>

      <Block icon="💬" title="Вопросы и ответы" hint="Блок FAQ">
        {d.faq.map((f: Any, i: number) => (
          <div className="mini-card" key={i}>
            <div className="mini-top">
              <b>Вопрос {i + 1}</b>
              <button className="mini del" onClick={() => set('faq', d.faq.filter((_: Any, j: number) => j !== i))}>Удалить</button>
            </div>
            <Field label="Вопрос" value={f.q} onChange={(v) => set(`faq.${i}.q`, v)} />
            <Field label="Ответ" area value={f.a} onChange={(v) => set(`faq.${i}.a`, v)} />
          </div>
        ))}
        <button className="add" onClick={() => set('faq', [...d.faq, { q: 'Новый вопрос', a: '' }])}>+ Добавить вопрос</button>
      </Block>

      <Block icon="🖼" title="Картинки" hint="Фон сайта и логотип">
        <label className="fld">
          <span>Фон сайта (jpg)</span>
          <input type="file" accept="image/jpeg" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'bg.jpg')} />
        </label>
        <label className="fld">
          <span>Логотип (png с прозрачным фоном)</span>
          <input type="file" accept="image/png" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'logo-mark.png')} />
        </label>
      </Block>

      <div className="sticky">
        <button className="primary" disabled={busy} onClick={publish}>{busy ? 'Публикуем…' : 'Опубликовать на сайте'}</button>
      </div>
    </div>
  )
}
