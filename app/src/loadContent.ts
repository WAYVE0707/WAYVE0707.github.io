// Подгружаем редактируемый контент из /content.json (его правит личный кабинет).
// Если файла нет или он битый — остаются значения по умолчанию из content.ts.
import {
  site, hero, next, events, forms, faq, footer, signup, afisha, nav, past, how, practice, steps,
} from './content'

type Any = Record<string, any>

function digits(phone: string) {
  const d = phone.replace(/\D/g, '')
  return d.startsWith('8') ? '+7' + d.slice(1) : d.startsWith('7') ? '+' + d : '+' + d
}

export function applyContent(data: Any) {
  if (!data) return
  if (data.site) {
    Object.assign(site, data.site)
    site.tel = 'tel:' + digits(site.phone)
  }
  if (!data.footer?.columns) {
    const col = footer.columns.find((c) => c.title === 'Связаться')
    if (col) {
      col.links = [
        { label: site.tgLabel, href: site.tg },
        { label: site.phone, href: site.tel },
        { label: site.address, href: '#afisha' },
      ]
    }
  }
  if (data.nav) Object.assign(nav, data.nav)
  if (data.afisha) Object.assign(afisha, data.afisha)
  if (data.hero) Object.assign(hero, data.hero)
  if (data.next) Object.assign(next, data.next)
  if (Array.isArray(data.events)) {
    events.length = 0
    events.push(...data.events)
  }
  if (data.forms?.book) Object.assign(forms.book, data.forms.book)
  if (data.forms?.ask) Object.assign(forms.ask, data.forms.ask)
  if (Array.isArray(data.faq)) {
    faq.length = 0
    faq.push(...data.faq)
  }
  if (data.past) Object.assign(past, data.past)
  if (data.how) Object.assign(how, data.how)
  if (data.practice) Object.assign(practice, data.practice)
  if (Array.isArray(data.steps)) {
    steps.length = 0
    steps.push(...data.steps)
  }
  if (data.signup) Object.assign(signup, data.signup)
  if (data.footer) {
    if (data.footer.text) footer.text = data.footer.text
    if (data.footer.note) footer.note = data.footer.note
    if (Array.isArray(data.footer.columns)) footer.columns = data.footer.columns
  }
}

export async function loadContent() {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}content.json?v=` + Date.now(), { cache: 'no-store' })
    if (!r.ok) return
    applyContent(await r.json())
  } catch {
    /* оставляем значения по умолчанию */
  }
}
