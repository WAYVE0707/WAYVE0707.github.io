import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Afisha from './components/Afisha'
import Practice from './components/Practice'
import PastMeetings from './components/PastMeetings'
import HowItGoes from './components/HowItGoes'
import Signup from './components/Signup'
import Faq from './components/Faq'
import Footer from './components/Footer'
import Modal from './components/Modal'
import LeadForm from './components/LeadForm'
import { EditCtx, type EditApi } from './edit'
import { initReveal } from './reveal'
import { applySeo } from './seo'

export default function App({ edit }: { edit?: EditApi | null }) {
  const [scrolled, setScrolled] = useState(false)
  const [modal, setModal] = useState<null | 'book' | 'ask'>(null)
  const [bookFor, setBookFor] = useState<string | null>(null)
  const editing = !!edit?.on

  useEffect(() => {
    applySeo()
    const t = setTimeout(initReveal, 120)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const openBook = (m?: unknown) => {
    if (editing) return
    setBookFor(typeof m === 'string' ? m : null)
    setModal('book')
  }
  const openAsk = () => {
    if (editing) return
    setModal('ask')
  }

  return (
    <EditCtx.Provider value={edit || null}>
      <div
        className={editing ? 'site-editing' : undefined}
        onClickCapture={(e) => {
          if (!editing) return
          const a = (e.target as HTMLElement).closest?.('a')
          if (a) e.preventDefault()
        }}
      >
        <a className="skip" href="#afisha">Перейти к анонсу встреч</a>
        <Nav onAsk={openAsk} />
        <main id="main">
          <Hero onBook={openBook} onAsk={openAsk} />
          <Afisha onBook={openBook} />
          <Practice />
          <PastMeetings />
          <HowItGoes />
          <Signup onBook={openBook} onAsk={openAsk} />
          <Faq />
        </main>
        <Footer />
        {!editing && (
          <button className={scrolled ? 'fab on' : 'fab'} onClick={openAsk} aria-label="Задать вопрос">
            <svg className="fab-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.5 9.5 0 0 1-2.8-.4L4 21l1.5-4.2A8.3 8.3 0 0 1 3.6 11.5a8.4 8.4 0 0 1 9-8.4 8.4 8.4 0 0 1 8.4 8.4Z"/>
            </svg>
            <span>Задать вопрос</span>
          </button>
        )}
        {modal && (
          <Modal onClose={() => setModal(null)}>
            <LeadForm kind={modal} meeting={bookFor || undefined} onClose={() => setModal(null)} />
          </Modal>
        )}
      </div>
    </EditCtx.Provider>
  )
}
