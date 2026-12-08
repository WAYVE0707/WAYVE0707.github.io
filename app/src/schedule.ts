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

export function isPast(e: Ev, today = todayISO()) {
  if (e.statusKind === 'done') return true
  const end = e.dateEnd || e.date
  if (end && end < today) return true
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
