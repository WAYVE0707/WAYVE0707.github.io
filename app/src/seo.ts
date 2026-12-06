// SEO: динамические мета-теги и микроразметка событий.
// Заголовок и описание подставляют ближайшую встречу — так ссылка в Telegram
// и выдача Google показывают актуальную дату, а не общий текст.
import { events, site } from './content'
import { splitEvents } from './schedule'
import type { Ev } from './schedule'

function hhmm(t: string) {
  const m = t.match(/(\d{1,2}):(\d{2})/)
  return m ? { h: m[1].padStart(2, '0'), m: m[2] } : null
}

function span(e: Ev) {
  const s = hhmm(e.time || '')
  if (!e.date || !s) return null
  const start = `${e.date}T${s.h}:${s.m}:00+03:00`
  const endDate = e.dateEnd || e.date
  const endTime = (e.time || '').match(/[–-]\s*(\d{1,2}):(\d{2})/)
  const end = endTime
    ? `${endDate}T${endTime[1].padStart(2, '0')}:${endTime[2]}:00+03:00`
    : `${endDate}T${String(Number(s.h) + 2).padStart(2, '0')}:${s.m}:00+03:00`
  return { start, end }
}

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

export function applySeo() {
  const { upcoming } = splitEvents()
  const next = upcoming.find((e) => e.date)

  if (next) {
    const title = `${next.title} — ${next.day} ${next.month} · Клуб ЖИВА, Анапа`
    document.title = title
    const desc = `${next.title}: ${next.day} ${next.month}${next.time ? `, ${next.time}` : ''}, ${next.place}. ${next.text}`.slice(0, 300)
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', desc)
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', desc)
  }

  // Микроразметка событий: Google показывает дату, цену и место в выдаче
  const items = upcoming
    .map((e) => {
      const t = span(e)
      if (!t) return null
      return {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: e.title,
        description: e.text,
        startDate: t.start,
        endDate: t.end,
        eventStatus: 'https://schema.org/EventScheduled',
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: e.place,
          address: { '@type': 'PostalAddress', addressLocality: 'Анапа', addressCountry: 'RU', streetAddress: e.place },
        },
        organizer: { '@type': 'Organization', name: 'Клуб ЖИВА', url: 'https://clubjiva.ru/', telephone: site.phone },
        ...(e.price
          ? {
              offers: {
                '@type': 'Offer',
                price: (e.price.match(/[\d\s]+/) || ['0'])[0].replace(/\s/g, ''),
                priceCurrency: 'RUB',
                availability: 'https://schema.org/InStock',
                url: 'https://clubjiva.ru/#afisha',
              },
            }
          : {}),
      }
    })
    .filter(Boolean)

  document.head.querySelectorAll('script[data-zhiva-events]').forEach((n) => n.remove())
  if (items.length) {
    const s = document.createElement('script')
    s.type = 'application/ld+json'
    s.setAttribute('data-zhiva-events', '1')
    s.textContent = JSON.stringify(items)
    document.head.appendChild(s)
  }
}
