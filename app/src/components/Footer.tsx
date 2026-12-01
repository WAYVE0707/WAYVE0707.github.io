import { site, footer } from '../content'

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <a className="brand" href="#top">
              <span className="mark">
                <img src={`${import.meta.env.BASE_URL}logo-mark.png`} alt="ЖИВА" />
              </span>
              <span>
                <b>{site.short}</b>
                <small>{site.tagline}</small>
              </span>
            </a>
            <p>{footer.text}</p>
          </div>
          {footer.columns.map((col) => (
            <div key={col.title}>
              <h5>{col.title}</h5>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="bottom">
          <span>{footer.note}</span>
          <span>{site.address}</span>
          <a className="cabinet" href="#admin">
            <span className="cabinet-dot" />
            Личный кабинет — редактировать сайт
          </a>
        </div>
      </div>
    </footer>
  )
}
