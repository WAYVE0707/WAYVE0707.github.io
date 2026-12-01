import { steps } from '../content'

export default function HowItGoes() {
  return (
    <section className="how" id="how">
      <div className="wrap">
        <div className="sec-head">
          <span className="overline">как проходит</span>
          <h2>Что будет, если придёте</h2>
        </div>
        <div className="steps">
          {steps.map((s) => (
            <div className="step" key={s.num}>
              <div className="n">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
