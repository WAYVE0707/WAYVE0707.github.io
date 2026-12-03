import { faq } from '../content'
import { Ed, EdBtn, useEdit } from '../edit'

export default function Faq() {
  const edit = useEdit()
  return (
    <section className="wrap" id="faq">
      <div className="sec-head">
        <span className="overline">вопросы</span>
        <h2>Частые вопросы</h2>
      </div>
      <div className="faq">
        {faq.map((item, i) => (
          <details key={i} open={i === 0}>
            <summary>
              <Ed p={`faq.${i}.q`}>{item.q}</Ed>
            </summary>
            <p>
              <Ed p={`faq.${i}.a`} multiline>
                {item.a}
              </Ed>
            </p>
            {edit?.on && (
              <EdBtn kind="del" onClick={() => edit.del(`faq.${i}`)}>
                удалить вопрос
              </EdBtn>
            )}
          </details>
        ))}
      </div>
      {edit?.on && (
        <EdBtn onClick={() => edit.add('faq', { q: 'Новый вопрос', a: 'Ответ' })}>+ добавить вопрос</EdBtn>
      )}
    </section>
  )
}
