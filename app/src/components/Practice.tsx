import { practice } from '../content'

export default function Practice() {
  return (
    <section className="wrap" id="practice">
      <div className="sec-head">
        <span className="overline">{practice.overline}</span>
        <h2>{practice.title}</h2>
        <p>{practice.lead}</p>
      </div>
      <div className="cards">
        {practice.cards.map((c) => (
          <article className="card" key={c.num}>
            <div className="num">{c.num}</div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
