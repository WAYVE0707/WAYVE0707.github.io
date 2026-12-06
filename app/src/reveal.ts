// Мягкое появление блоков при прокрутке.
// Если анимации отключены в системе (prefers-reduced-motion) — ничего не делаем,
// контент сразу виден. Классы вешаем только из JS, чтобы без JS всё оставалось видимым.

export function initReveal() {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (document.body.classList.contains('site-editing')) return

  const targets: HTMLElement[] = []
  document.querySelectorAll<HTMLElement>('section .wrap > *, .ev, .card, .past-item, .signup .panel').forEach((el) => {
    if (el.closest('.hero')) return
    targets.push(el)
  })

  if (!('IntersectionObserver' in window)) return

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return
        const el = e.target as HTMLElement
        el.classList.add('rv-in')
        io.unobserve(el)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )

  targets.forEach((el, i) => {
    el.classList.add('rv')
    // небольшая лесенка внутри одного ряда/списка
    const sib = Array.from(el.parentElement?.children || []).indexOf(el)
    el.style.transitionDelay = Math.min(sib, 4) * 55 + 'ms'
    io.observe(el)
  })
}
