import { useEffect, useMemo, useState } from 'react'
import App from '../App'
import { applyContent } from '../loadContent'
import { site, nav, afisha, hero, next, events, practice, steps, signup, forms, faq, footer, past, how } from '../content'
import type { EditApi } from '../edit'

const REPO = 'WAYVE0707/WAYVE0707.github.io'
const TOKEN_KEY = 'zhiva_gh_token'

type Any = Record<string, any>
const clone = (v: any) => JSON.parse(JSON.stringify(v))

function b64bytes(bytes: Uint8Array) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return btoa(s)
}
const b64text = (str: string) => b64bytes(new TextEncoder().encode(str))

function snapshot(): Any {
  return clone({ site, nav, afisha, hero, next, events, practice, steps, signup, forms, faq, footer, past, how })
}

function setPath(obj: Any, path: string, value: any) {
  const keys = path.split('.')
  let cur = obj
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i]
    if (cur[k] == null) cur[k] = /^\d+$/.test(keys[i + 1]) ? [] : {}
    cur = cur[k]
  }
  cur[keys[keys.length - 1]] = value
}

function getArr(obj: Any, path: string): any[] | null {
  const keys = path.split('.')
  let cur = obj
  for (const k of keys) {
    if (cur == null) return null
    cur = cur[k]
  }
  return Array.isArray(cur) ? cur : null
}

function newEvent() {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  const p = (n: number) => String(n).padStart(2, '0')
  const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']
  const wd = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота']
  return {
    day: p(d.getDate()),
    month: months[d.getMonth()],
    weekday: wd[d.getDay()],
    title: 'Новая встреча',
    text: 'Расскажите, что будет на встрече.',
    time: '14:00–16:00',
    place: 'Анапа',
    status: 'идёт запись',
    statusKind: 'open',
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    report: '',
    note: 'Сбор гостей в 13:45',
    program: [],
  }
}

const cleanKey = (s: string) => s.replace(/[^\x20-\x7E]/g, '').trim()

async function verifyToken(token: string): Promise<{ ok: boolean; msg?: string }> {
  const key = cleanKey(token)
  if (!key) return { ok: false, msg: 'Ключ пустой или содержит лишние символы.' }
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json' },
    })
    if (r.status === 401) return { ok: false, msg: 'Ключ неверный или истёк — создайте новый.' }
    if (r.status === 404) return { ok: false, msg: 'Ключ не видит репозиторий: выдайте доступ к WAYVE0707.github.io.' }
    if (!r.ok) return { ok: false, msg: `GitHub ответил ${r.status}. Попробуйте позже.` }
    const j = await r.json()
    if (!j?.permissions?.push) return { ok: false, msg: 'У ключа только чтение. Нужно право Contents: Read and write.' }
    return { ok: true }
  } catch (e: any) {
    return { ok: false, msg: 'Нет связи с GitHub: ' + (e?.message || 'сеть') }
  }
}

function explain(e: any) {
  const m = String(e?.message || e)
  const raw = ` (GitHub: ${m})`
  if (/bad credentials|401/i.test(m)) return 'Ключ не подошёл: скопирован не полностью или истёк срок.' + raw
  if (/not accessible|403|forbidden/i.test(m))
    return 'У ключа нет права записи в репозиторий — включите Contents: Read and write и выберите репозиторий WAYVE0707.github.io.' + raw
  if (/not found|404/i.test(m)) return 'Репозиторий не найден: ключ выдан не на WAYVE0707.github.io.' + raw
  return m
}

type PutOpts = { expectSha?: string | null; force?: boolean }

async function ghPut(token: string, path: string, content: string, message: string, opts: PutOpts = {}) {
  const url = `https://api.github.com/repos/${REPO}/contents/${path}`
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  }
  const head = await fetch(url, { headers })
  const headJson = head.ok ? await head.json() : null
  const sha = headJson?.sha

  // Кто-то (например, техническая часть) уже обновил файл после того,
  // как мы его открыли — не затираем чужие правки молча.
  if (!opts.force && opts.expectSha && sha && sha !== opts.expectSha) {
    const err: any = new Error('CONFLICT')
    err.code = 'CONFLICT'
    throw err
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ message, content, sha, branch: 'main' }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err: any = new Error(`${res.status} ${body.message || 'GitHub отклонил запрос'}`)
    if (res.status === 409) err.code = 'CONFLICT'
    throw err
  }
  const out = await res.json().catch(() => null)
  return out?.content?.sha || null
}

async function listVersions(token: string, path: string, limit = 5) {
  const r = await fetch(
    `https://api.github.com/repos/${REPO}/commits?path=${encodeURIComponent(path)}&per_page=${limit}`,
    { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } },
  )
  if (!r.ok) return []
  const j = await r.json()
  return (Array.isArray(j) ? j : []).map((x: any) => ({
    sha: x.sha as string,
    date: x.commit?.author?.date as string,
    message: (x.commit?.message || '').split('\n')[0] as string,
  }))
}

async function readFileAt(token: string, path: string, ref: string): Promise<string | null> {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}?ref=${ref}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  })
  if (!r.ok) return null
  const j = await r.json()
  if (!j?.content) return null
  const bin = atob(String(j.content).replace(/\s/g, ''))
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

async function remoteSha(token: string, path: string): Promise<string | null> {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  })
  if (!r.ok) return null
  const j = await r.json()
  return j?.sha || null
}


// «9 декабря» из 2026-12-09 — для карточки ближайшей встречи
const MONTHS_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
const MONTHS_SHORT = ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек']
const WEEKDAYS = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота']

function todayISO() {
  const d = new Date()
  const p2 = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
}

function nearestUpcoming(events: any[]) {
  const today = todayISO()
  return (events || [])
    .filter((e) => e && e.statusKind !== 'done' && (e.dateEnd || e.date) && (e.dateEnd || e.date) >= today)
    .sort((a, b) => String(a.dateEnd || a.date).localeCompare(String(b.dateEnd || b.date)))[0]
}

export default function Admin() {
  const [ok, setOk] = useState(false)
  const [checking, setChecking] = useState(true)
  const [keyInput, setKeyInput] = useState('')
  const [err, setErr] = useState('')

  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || '')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [sheet, setSheet] = useState<null | 'key' | 'img' | 'more'>(null)
  const [d, setD] = useState<Any>(() => snapshot())
  const [hint, setHint] = useState(localStorage.getItem('zhiva_hint') !== '1')
  const [baseSha, setBaseSha] = useState<string | null>(null)
  const [conflict, setConflict] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [syncHint, setSyncHint] = useState(false)
  const [draftAt, setDraftAt] = useState<string>('')

  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY) || ''
    if (!saved.trim()) {
      setChecking(false)
      return
    }
    verifyToken(saved).then((r) => {
      if (r.ok) {
        setToken(saved)
        setOk(true)
      } else {
        localStorage.removeItem(TOKEN_KEY)
        setToken('')
      }
      setChecking(false)
    })
  }, [])

  useEffect(() => {
    if (!ok) return
    fetch(`${import.meta.env.BASE_URL}content.json?v=` + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return
        const merged = { ...snapshot(), ...j }
        applyContent(merged)
        setD(merged)
      })
      .catch(() => {})
    if (token.trim()) remoteSha(token.trim(), 'app/public/content.json').then(setBaseSha)
  }, [ok])

  // Следим, чтобы карточка «Ближайшая встреча» не разъезжалась с анонсом
  useEffect(() => {
    const e = nearestUpcoming(d.events)
    if (!e) { setSyncHint(false); return }
    setSyncHint(d.next?.dateISO !== e.date)
  }, [d])

  // Черновик хранится в браузере: если случайно закрыть вкладку — правки не пропадут
  useEffect(() => {
    if (!ok || !dirty) return
    const t = setTimeout(() => {
      try {
        localStorage.setItem('zhiva_draft', JSON.stringify(d))
        const now = new Date().toLocaleString('ru-RU')
        localStorage.setItem('zhiva_draft_at', now)
        setDraftAt(now)
      } catch {}
    }, 700)
    return () => clearTimeout(t)
  }, [d, dirty, ok])

  // при открытии кабинета — предложить восстановить неопубликованный черновик
  useEffect(() => {
    if (!ok) return
    const raw = localStorage.getItem('zhiva_draft')
    if (!raw) return
    try {
      const draft = JSON.parse(raw)
      const at = localStorage.getItem('zhiva_draft_at') || ''
      if (window.confirm(`Есть неопубликованный черновик от ${at}.\nВосстановить его?`)) {
        applyContent(draft)
        setD(draft)
        setDirty(true)
      } else {
        localStorage.removeItem('zhiva_draft')
        localStorage.removeItem('zhiva_draft_at')
      }
    } catch {
      localStorage.removeItem('zhiva_draft')
    }
  }, [ok])

  // предупреждение при закрытии вкладки с неопубликованными правками
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const api: EditApi = useMemo(
    () => ({
      on: true,
      set: (path: string, value: any) => {
        setDirty(true)
        setD((prev: Any) => {
          const next = clone(prev)
          setPath(next, path, value)
          applyContent(next)
          return next
        })
      },
      del: (path: string) => {
        setDirty(true)
        setD((prev: Any) => {
          const next = clone(prev)
          const keys = path.split('.')
          const last = keys.pop() as string
          const arr = getArr(next, keys.join('.'))
          if (arr) arr.splice(Number(last), 1)
          applyContent(next)
          return next
        })
      },
      add: (path: string, value: any) => {
        setDirty(true)
        setD((prev: Any) => {
          const next = clone(prev)
          const arr = getArr(next, path)
          if (arr) arr.push(value === null ? newEvent() : value)
          applyContent(next)
          return next
        })
      },
      move: (path: string, index: number, dir: number) => {
        setD((prev: Any) => {
          const next = clone(prev)
          const arr = getArr(next, path)
          const to = index + dir
          if (arr && to >= 0 && to < arr.length) [arr[index], arr[to]] = [arr[to], arr[index]]
          applyContent(next)
          return next
        })
      },
    }),
    [],
  )

  const publish = async (force = false) => {
    if (!token.trim()) {
      setSheet('key')
      setMsg('Вставьте ключ GitHub — без него сайт не обновится.')
      return
    }
    setBusy(true)
    setMsg('Публикуем…')
    setConflict(false)
    try {
      const sha = await ghPut(
        token.trim(),
        'app/public/content.json',
        b64text(JSON.stringify(d, null, 2)),
        'Правка сайта из личного кабинета',
        { expectSha: force ? null : baseSha },
      )
      if (sha) setBaseSha(sha)
      setDirty(false)
      localStorage.removeItem('zhiva_draft')
      localStorage.removeItem('zhiva_draft_at')
      setDraftAt('')
      setMsg('✅ Опубликовано. Сайт обновится через минуту.')
    } catch (e: any) {
      if (e?.code === 'CONFLICT') {
        setConflict(true)
        setMsg('Сайт уже обновили с другого устройства — выберите, что делать.')
      } else {
        setMsg('Ошибка: ' + explain(e))
      }
    }
    setBusy(false)
  }

  // Карточка «Ближайшая встреча» повторяет ближайший анонс — одной кнопкой
  const syncNext = () => {
    const e = nearestUpcoming(d.events)
    if (!e) { setMsg('Нет предстоящих встреч с датой.'); return }
    const iso = String(e.date || e.dateEnd)
    const [, mm, dd] = iso.split('-').map(Number)
    setD((prev: Any) => {
      const next = clone(prev)
      const nn = next.next || (next.next = {})
      nn.date = `${dd} ${MONTHS_GEN[mm - 1]}`
      nn.dateISO = iso
      nn.weekday = e.weekday || WEEKDAYS[new Date(iso + 'T12:00:00').getDay()]
      nn.time = e.time || ''
      nn.place = e.place || ''
      nn.address = ''
      nn.price = e.price || ''
      nn.priceNote = e.priceNote || ''
      applyContent(next)
      return next
    })
    setDirty(true)
    setMsg('Карточка обновлена по ближайшей встрече. Проверьте и опубликуйте.')
  }

  const rollback = async () => {
    if (!token.trim()) return
    if (!window.confirm('Вернуть предыдущую версию текстов? Текущие правки в кабинете будут потеряны.')) return
    setBusy(true)
    setMsg('Смотрим историю…')
    try {
      const vers = await listVersions(token.trim(), 'app/public/content.json', 6)
      // первая запись — текущая версия, берём предыдущую
      const prev = vers.find((v) => v.sha && v.sha !== baseSha) || vers[1]
      if (!prev) throw new Error('История пуста')
      const text = await readFileAt(token.trim(), 'app/public/content.json', prev.sha)
      if (!text) throw new Error('Не удалось прочитать версию')
      const j = JSON.parse(text)
      const merged = { ...snapshot(), ...j }
      applyContent(merged)
      setD(merged)
      setMsg('✅ Вернули версию от ' + new Date(prev.date).toLocaleString('ru-RU') + '. Нажмите «Опубликовать», чтобы применить.')
    } catch (e: any) {
      setMsg('Ошибка отката: ' + (e?.message || 'сеть'))
    }
    setBusy(false)
  }

  const reloadRemote = async () => {
    setConflict(false)
    setBusy(true)
    setMsg('Загружаем свежую версию…')
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}content.json?v=` + Date.now(), { cache: 'no-store' })
      const j = r.ok ? await r.json() : null
      if (j) {
        const merged = { ...snapshot(), ...j }
        applyContent(merged)
        setD(merged)
      }
      const sha = await remoteSha(token.trim(), 'app/public/content.json')
      setBaseSha(sha)
      setMsg('Взяли свежую версию сайта. Правьте заново.')
    } catch (e: any) {
      setMsg('Не получилось обновить: ' + (e?.message || 'сеть'))
    }
    setBusy(false)
  }

  const upload = async (file: File, name: string) => {
    if (!token.trim()) {
      setSheet('key')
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
      setMsg('Ошибка: ' + explain(e))
    }
    setBusy(false)
  }

  if (checking) {
    return (
      <div className="login">
        <div className="login-card">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
          <p>Проверяем доступ…</p>
        </div>
      </div>
    )
  }

  if (!ok) {
    const enter = async () => {
      setErr('')
      if (!keyInput.trim()) {
        setErr('Вставьте ключ GitHub')
        return
      }
      const r = await verifyToken(keyInput)
      if (!r.ok) {
        setErr(r.msg || 'Не пускает')
        return
      }
      localStorage.setItem(TOKEN_KEY, cleanKey(keyInput))
      setToken(cleanKey(keyInput))
      setOk(true)
    }

    return (
      <div className="login">
        <div className="login-card">
          <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
          <h1>Личный кабинет</h1>
          <p>Вход по ключу GitHub — он и есть пароль</p>
          <input
            placeholder="github_pat_…"
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && enter()}
          />
          {err && <b className="err">{err}</b>}
          <button onClick={enter}>Войти</button>
          <details className="login-help">
            <summary>Как выдать права ключу</summary>
            <p>
              <b>Простой способ — обычный (classic) ключ:</b> github.com/settings/tokens/new → галочка
              <b> repo</b> → Generate token → скопировать <b>ghp_…</b>
            </p>
            <p>
              <b>Если fine-grained:</b> Repository access → <b>Only select repositories</b> →
              WAYVE0707.github.io; Permissions → Contents → <b>Read and write</b>.
              Вариант «Public repositories» даёт только чтение — с ним запись не работает.
            </p>
            <p>Ключ хранится только в вашем браузере.</p>
          </details>
        </div>
      </div>
    )
  }

  return (
    <div className="adm-shell">
      <App edit={api} />

      {hint && !sheet && (
        <div className="hintbar">
          <span>Нажмите на любой текст — правьте прямо здесь</span>
          <button
            onClick={() => {
              localStorage.setItem('zhiva_hint', '1')
              setHint(false)
            }}
          >
            ок
          </button>
        </div>
      )}

      {syncHint && !sheet && (
        <div className="synchint">
          <span>Карточка «Ближайшая встреча» не совпадает с анонсом</span>
          <button onClick={syncNext}>обновить</button>
        </div>
      )}

      {msg && <div className="toast">{msg}</div>}

      {sheet && (
        <div className="sheet">
          {sheet === 'key' && (
            <>
              <b>Ключ GitHub</b>
              <p>Один раз вставьте сюда ключ — он сохранится в этом браузере.</p>
              <input
                placeholder="github_pat_…"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value)
                  localStorage.setItem(TOKEN_KEY, e.target.value)
                }}
              />
            </>
          )}
          {sheet === 'more' && (
            <>
              <b>Ещё</b>
              <div className="sheet-list">
                <button onClick={() => { api.add('faq', { q: 'Новый вопрос', a: 'Ответ' }); setSheet(null) }}>
                  + вопрос в блок «Вопросы»
                </button>
                <button onClick={() => { setSheet(null); syncNext() }}>обновить карточку «ближайшая встреча»</button>
                <button onClick={() => setSheet('img')}>картинки сайта</button>
                <button onClick={() => { setSheet(null); rollback() }}>вернуть предыдущую версию</button>
                <button onClick={() => setSheet('key')}>ключ GitHub</button>
                <button
                  onClick={() => {
                    localStorage.removeItem(TOKEN_KEY)
                    setToken('')
                    setOk(false)
                    setSheet(null)
                  }}
                >
                  выйти из кабинета
                </button>
              </div>
            </>
          )}
          {sheet === 'img' && (
            <>
              <b>Картинки</b>
              <label className="fld">
                <span>Фон сайта (jpg)</span>
                <input type="file" accept="image/jpeg" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'bg.jpg')} />
              </label>
              <label className="fld">
                <span>Логотип (png с прозрачным фоном)</span>
                <input type="file" accept="image/png" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], 'logo-mark.png')} />
              </label>
            </>
          )}
          <button className="sheet-close" onClick={() => setSheet(null)}>
            закрыть
          </button>
        </div>
      )}

      {conflict && (
        <div className="conflict">
          <b>Сайт уже обновили с другого устройства</b>
          <p>
            Пока вы правили, кто-то (например, техническая часть) опубликовал изменения. Если опубликовать
            сейчас — чужие правки пропадут.
          </p>
          <div className="conflict-btns">
            <button className="primary" onClick={reloadRemote} disabled={busy}>
              Взять свежую версию
            </button>
            <button onClick={() => publish(true)} disabled={busy}>
              Всё равно опубликовать моё
            </button>
          </div>
        </div>
      )}

      <div className="adm-bar">
        <button className="primary" disabled={busy} onClick={() => publish()}>
          {busy ? 'Публикуем…' : 'Опубликовать'}
        </button>
        <button onClick={() => api.add('events', null)}>+ встреча</button>
        <button onClick={() => setSheet(sheet === 'more' ? null : 'more')}>ещё ⋯</button>
        {dirty && (
          <span className="unsaved" title={draftAt ? 'Черновик сохранён в браузере ' + draftAt : ''}>
            не опубликовано
          </span>
        )}
      </div>
    </div>
  )
}
