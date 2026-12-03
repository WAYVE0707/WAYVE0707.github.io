import { site, footer } from '../content'
import { Ed } from '../edit'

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
                <b>
                  <Ed p="site.short">{site.short}</Ed>
                </b>
                <small>
                  <Ed p="site.tagline">{site.tagline}</Ed>
                </small>
              </span>
            </a>
            <p>
              <Ed p="footer.text" multiline>
                {footer.text}
              </Ed>
            </p>
          </div>
          {footer.columns.map((col, ci) => (
            <div key={ci}>
              <h5>
                <Ed p={`footer.columns.${ci}.title`}>{col.title}</Ed>
              </h5>
              <ul>
                {col.links.map((l, li) => (
                  <li key={li}>
                    <a href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                      <Ed p={`footer.columns.${ci}.links.${li}.label`}>{l.label}</Ed>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="bottom">
          <span>
            <Ed p="footer.note">{footer.note}</Ed>
          </span>
          <span>
            <Ed p="site.address">{site.address}</Ed>
          </span>
          <a className="cabinet" href="#admin">
            <span className="cabinet-dot" />
            Личный кабинет — редактировать сайт
          </a>
        </div>
      </div>
    </footer>
  )
}
