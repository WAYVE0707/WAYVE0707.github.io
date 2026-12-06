// Кнопка «В календарь» — отдаёт .ics, который открывается в Google/Apple/Яндекс календаре.
// Ничего не отправляет на сервер: файл собирается в браузере.
import type { Ev } from './schedule'

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function stamp(d: Date) {
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}` +
    `T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
  )
}

function local(dateISO: string, h: number, m: number) {
  // время встреч — анапское (UTC+3)
  const [y, mo, d] = dateISO.split('-').map(Number)
  return new Date(Date.UTC(y, mo - 1, d, h - 3, m, 0))
}

export function eventICS(e: Ev): string | null {
  if (!e.date) return null
  const startM = (e.time || '').match(/(\d{1,2}):(\d{2})/)
  const endM = (e.time || '').match(/[–-]\s*(\d{1,2}):(\d{2})/)
  if (!startM) return null
  const start = local(e.date, Number(startM[1]), Number(startM[2]))
  const end = endM
    ? local(e.dateEnd || e.date, Number(endM[1]), Number(endM[2]))
    : new Date(start.getTime() + 2 * 3600 * 1000)

  const esc = (s: string) => (s || '').replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n')
  // UID должен быть ASCII: берём дату + короткий хеш заголовка
  const hash = Array.from(e.title || '').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 100000, 7)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ZHIVA//clubjiva.ru//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:zhiva-${e.date}-${hash}@clubjiva.ru`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)} — Клуб ЖИВА`,
    `LOCATION:${esc(e.place)}`,
    `DESCRIPTION:${esc([e.text, e.note, e.price].filter(Boolean).join('\n'))}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Встреча клуба ЖИВА сегодня',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.join('\r\n')
}

export function downloadICS(e: Ev) {
  const data = eventICS(e)
  if (!data) return
  const blob = new Blob([data], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `zhiva-${e.date}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
