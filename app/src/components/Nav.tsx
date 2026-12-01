import { site } from '../content'

export default function Nav({ onAsk }: { onAsk: () => void }) {
  return (
    <nav>
      <div className="wrap nav-in">
        <a className="brand" href="#top">
          <span className="mark">
            <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
          </span>
          <span>
            <b>{site.short}</b>
            <small>{site.tagline}</small>
          </span>
        </a>
        <div className="links">
          <a href="#afisha">Афиша</a>
          <a href="#practice">О практике</a>
          <a href="#how">Как проходит</a>
          <a href="#faq">Вопросы</a>
        </div>
        <button className="btn btn-ghost" onClick={onAsk}>
          Задать вопрос
        </button>
      </div>
    </nav>
  )
}
