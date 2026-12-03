import { steps, how } from '../content'
import { Ed } from '../edit'

export default function HowItGoes() {
  return (
    <section className="how" id="how">
      <div className="wrap">
        <div className="sec-head">
          <span className="overline">
            <Ed p="how.overline">{how.overline}</Ed>
          </span>
          <h2>
            <Ed p="how.title">{how.title}</Ed>
          </h2>
        </div>
        <div className="steps">
          {steps.map((s, i) => (
            <div className="step" key={s.num + i}>
              <div className="n">
                <Ed p={`steps.${i}.num`}>{s.num}</Ed>
              </div>
              <h3>
                <Ed p={`steps.${i}.title`}>{s.title}</Ed>
              </h3>
              <p>
                <Ed p={`steps.${i}.text`} multiline>
                  {s.text}
                </Ed>
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
