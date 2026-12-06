// Мягкое появление блоков при прокрутке.
// Если анимации отключены в системе (prefers-reduced-motion) — ничего не делаем,
// контент сразу виден. Классы вешаем только из JS, чтобы без JS всё оставалось видимым.

export function initReveal() {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (document.body.classList.contains('site-editing')) return

  const targets: HTMLElement[] = []
  const sel =
    'section.wrap > .sec-head, section > .wrap > .sec-head, .ev, .card, .past-item, .signup .panel, .how .step, .practice li'
  document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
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

  // Страховка: при прыжке по якорю или резкой прокрутке промежуточные блоки
  // не проходят через экран и остались бы невидимыми — догоняем по положению.
  let raf = 0
  const catchUp = () => {
    raf = 0
    const h = window.innerHeight
    targets.forEach((el) => {
      if (el.classList.contains('rv-in')) return
      if (el.getBoundingClientRect().top < h * 0.92) {
        el.classList.add('rv-in')
        io.unobserve(el)
      }
    })
  }
  const onScroll = () => {
    if (raf) return
    raf = requestAnimationFrame(catchUp)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  setTimeout(catchUp, 1200)
}
