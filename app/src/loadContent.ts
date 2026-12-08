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

// Применяем только поля того же типа, что в исходном контенте:
// правка из кабинета с неверным типом не должна ломать сайт.
function safeAssign(target: Any, src: Any) {
  if (!src || typeof src !== 'object') return
  for (const k of Object.keys(src)) {
    const cur = target[k]
    const val = src[k]
    if (val === null || val === undefined) continue
    if (Array.isArray(cur) !== Array.isArray(val)) continue
    if (typeof cur === 'object' && !Array.isArray(cur) && (typeof val !== 'object' || Array.isArray(val))) continue
    if (typeof cur === 'string' && typeof val !== 'string') continue
    if (typeof cur === 'number' && typeof val !== 'number') continue
    if (typeof cur === 'boolean' && typeof val !== 'boolean') continue
    if (cur === undefined && typeof val === 'object') continue
    target[k] = val
  }
}

export function applyContent(data: Any) {
  if (!data) return
  if (data.site) {
    safeAssign(site, data.site)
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
  if (data.nav) safeAssign(nav, data.nav)
  if (data.afisha) safeAssign(afisha, data.afisha)
  if (data.hero) safeAssign(hero, data.hero)
  if (data.next) safeAssign(next, data.next)
  if (Array.isArray(data.events)) {
    // в кабинете новое событие может быть ещё пустым — его нельзя отбрасывать,
    // иначе его нечем заполнить. Мусор отсеиваем только при загрузке с сервера (см. loadContent)
    const clean = data.events.filter((e: Any) => e && typeof e === 'object')
    events.length = 0
    events.push(...clean)
  }
  if (data.forms?.book) safeAssign(forms.book, data.forms.book)
  if (data.forms?.ask) safeAssign(forms.ask, data.forms.ask)
  if (Array.isArray(data.faq)) {
    faq.length = 0
    faq.push(...data.faq)
  }
  if (data.past) safeAssign(past, data.past)
  if (data.how) safeAssign(how, data.how)
  if (data.practice) safeAssign(practice, data.practice)
  if (Array.isArray(data.steps)) {
    steps.length = 0
    steps.push(...data.steps)
  }
  if (data.signup) safeAssign(signup, data.signup)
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
    const data = await r.json()
    // защита от кривых данных в опубликованном content.json: событие без заголовка
    // или без даты не должно ломать афишу
    if (data && Array.isArray(data.events)) {
      data.events = data.events.filter((e: Any) => e && typeof e === 'object' && e.title && (e.date || e.dateEnd))
    }
    applyContent(data)
  } catch {
    /* оставляем значения по умолчанию */
  }
}
