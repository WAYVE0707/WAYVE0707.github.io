import { site, nav } from '../content'
import { Ed } from '../edit'

export default function Nav({ onAsk }: { onAsk: () => void }) {
  return (
    <nav>
      <div className="wrap nav-in">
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
        <div className="links">
          {nav.items.map((it, i) => (
            <a key={it.href + i} href={it.href}>
              <Ed p={`nav.items.${i}.label`}>{it.label}</Ed>
            </a>
          ))}
        </div>
        <a className="btn btn-ghost nav-phone" href={site.tel}>
          <Ed p="site.phone">{site.phone}</Ed>
        </a>
      </div>
    </nav>
  )
}
