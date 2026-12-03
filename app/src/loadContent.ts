// Подгружаем редактируемый контент из /content.json (его правит личный кабинет).
// Если файла нет или он битый — остаются значения по умолчанию из content.ts.
import { site, hero, next, events, forms, faq, footer, signup, afisha } from './content'

type Any = Record<string, any>

function digits(phone: string) {
  const d = phone.replace(/\D/g, '')
  return d.startsWith('8') ? '+7' + d.slice(1) : d.startsWith('7') ? '+' + d : '+' + d
}

function apply(data: Any) {
  if (data.site) {
    Object.assign(site, data.site)
    site.tel = 'tel:' + digits(site.phone)
    const col = footer.columns.find((c) => c.title === 'Связаться')
    if (col) {
      col.links = [
        { label: site.tgLabel, href: site.tg },
        { label: site.phone, href: site.tel },
        { label: site.address.split(',')[0] + ', ' + (site.address.split(',')[2] || '').trim(), href: '#afisha' },
      ]
    }
  }
  if (data.afisha) Object.assign(afisha, data.afisha)
  if (data.hero) Object.assign(hero, data.hero)
  if (data.next) Object.assign(next, data.next)
  if (Array.isArray(data.events)) { events.length = 0; events.push(...data.events) }
  if (data.forms?.book) Object.assign(forms.book, data.forms.book)
  if (data.forms?.ask) Object.assign(forms.ask, data.forms.ask)
  if (Array.isArray(data.faq)) { faq.length = 0; faq.push(...data.faq) }
  if (data.signup) Object.assign(signup, data.signup)
}

export async function loadContent() {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}content.json?v=` + Date.now(), { cache: 'no-store' })
    if (!r.ok) return
    apply(await r.json())
  } catch {
    /* оставляем значения по умолчанию */
  }
}
