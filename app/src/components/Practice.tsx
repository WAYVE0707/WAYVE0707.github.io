import { practice } from '../content'
import { Ed } from '../edit'

export default function Practice() {
  return (
    <section className="wrap" id="practice">
      <div className="sec-head">
        <span className="overline">
          <Ed p="practice.overline">{practice.overline}</Ed>
        </span>
        <h2>
          <Ed p="practice.title">{practice.title}</Ed>
        </h2>
        <p>
          <Ed p="practice.lead" multiline>
            {practice.lead}
          </Ed>
        </p>
      </div>
      <div className="cards">
        {practice.cards.map((c, i) => (
          <article className="card" key={c.num + i}>
            <div className="num">
              <Ed p={`practice.cards.${i}.num`}>{c.num}</Ed>
            </div>
            <h3>
              <Ed p={`practice.cards.${i}.title`}>{c.title}</Ed>
            </h3>
            <p>
              <Ed p={`practice.cards.${i}.text`} multiline>
                {c.text}
              </Ed>
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}
