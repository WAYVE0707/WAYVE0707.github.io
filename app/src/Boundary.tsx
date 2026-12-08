import { Component, type ReactNode } from 'react'

// Страховка от белого экрана: если контент из кабинета окажется кривым
// и рендер упадёт, человек увидит телефон и кнопку «обновить», а не пустую страницу.
export default class Boundary extends Component<{ children: ReactNode }, { err: boolean }> {
  state = { err: false }

  static getDerivedStateFromError() {
    return { err: true }
  }

  componentDidCatch(error: unknown) {
    // eslint-disable-next-line no-console
    console.error('ЖИВА: ошибка рендера', error)
  }

  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="wrap" style={{ padding: '120px 0 160px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 30, marginBottom: 16 }}>Страница не открылась</h1>
        <p style={{ opacity: 0.75, maxWidth: 520, margin: '0 auto 26px' }}>
          Похоже, в текстах сайта что-то сломалось. Мы уже видим проблему — позвоните или напишите, и подскажем детали встречи.
        </p>
        <p style={{ marginBottom: 26 }}>
          <a className="btn btn-grad" href="tel:+79284183215">
            8-928-418-32-15
          </a>{' '}
          <a className="btn btn-ghost" href="https://t.me/clubjivaa" target="_blank" rel="noreferrer">
            Telegram
          </a>
        </p>
        <button className="btn btn-ghost" onClick={() => location.reload()}>
          Обновить страницу
        </button>
      </div>
    )
  }
}
