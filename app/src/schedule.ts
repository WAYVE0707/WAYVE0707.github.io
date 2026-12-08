// Разделение встреч на предстоящие и прошедшие. Прошедшей встреча становится
// сама, когда наступает день после её даты — или если статус выставлен вручную.
import { events } from './content'

export type Ev = {
  day: string
  month: string
  weekday: string
  title: string
  text: string
  time: string
  place: string
  status: string
  statusKind: string
  date?: string
  dateEnd?: string
  report?: string
  program?: string[]
  price?: string
  priceNote?: string
  note?: string
}

export function todayISO() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}


const MONTHS_GEN = [
  'января','февраля','марта','апреля','мая','июня',
  'июля','августа','сентября','октября','ноября','декабря',
]

// «2026-12-16» → «16 декабря»
export function ruDate(iso?: string) {
  if (!iso) return ''
  const [, m, d] = iso.split('-').map(Number)
  if (!m || !d) return ''
  return `${d} ${MONTHS_GEN[m - 1]}`
}

// «14:00–16:00» → 16:00; если время не разобрать — null
function endMinutes(time?: string): number | null {
  if (!time) return null
  const m = time.match(/(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/) || time.match(/(\d{1,2}):(\d{2})/)
  if (!m) return null
  const h = Number(m[3] ?? m[1])
  const min = Number(m[4] ?? m[2])
  if (!Number.isFinite(h) || !Number.isFinite(min)) return null
  return h * 60 + min
}

// дата считается только в формате 2026-12-16; если в кабинете вписали «16 декабря»,
// не отправляем встречу в архив из-за строкового сравнения
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isPast(e: Ev, today = todayISO()) {
  if (e.statusKind === 'done') return true
  const end = e.dateEnd || e.date
  if (!end || !ISO_DATE.test(end)) return false
  if (end < today) return true
  // сегодняшняя встреча становится прошедшей, когда её время закончилось (+30 мин запаса),
  // иначе карточка весь вечер обещает встречу, которая уже прошла
  if (end && end === today && !e.dateEnd) {
    const em = endMinutes(e.time)
    if (em !== null) {
      const now = new Date()
      if (now.getHours() * 60 + now.getMinutes() > em + 30) return true
    }
  }
  return false
}

export function splitEvents(): { upcoming: Ev[]; past: Ev[] } {
  const all = events as unknown as Ev[]
  const today = todayISO()
  const upcoming = all.filter((e) => !isPast(e, today))
  const past = all.filter((e) => isPast(e, today))
  upcoming.sort((a, b) => (a.date || '9999-99-99').localeCompare(b.date || '9999-99-99'))
  past.sort((a, b) => (b.date || '').localeCompare(a.date || ''))
  return { upcoming, past }
}
