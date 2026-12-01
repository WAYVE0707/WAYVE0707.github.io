import { faq } from '../content'

export default function Faq() {
  return (
    <section className="wrap" id="faq">
      <div className="sec-head">
        <span className="overline">вопросы</span>
        <h2>Частые вопросы</h2>
      </div>
      <div className="faq">
        {faq.map((item, i) => (
          <details key={item.q} open={i === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
