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
import { site } from './content'
import LeadForm from './components/LeadForm'

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [modal, setModal] = useState<null | 'book' | 'ask'>(null)
  const [bookFor, setBookFor] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const openBook = (m?: unknown) => {
    setBookFor(typeof m === 'string' ? m : null)
    setModal('book')
  }
  const openAsk = () => setModal('ask')

  return (
    <>
      <Nav onAsk={openAsk} />
      <Hero onBook={openBook} onAsk={openAsk} />
      <Afisha onBook={openBook} />
      <Practice />
      <PastMeetings />
      <HowItGoes />
      <Signup onBook={openBook} onAsk={openAsk} />
      <Faq />
      <Footer />
      <button className={scrolled ? 'fab on' : 'fab'} onClick={openAsk}>
        <span>Задать вопрос</span>
      </button>
      {modal && (
        <Modal onClose={() => setModal(null)}>
          <LeadForm kind={modal} meeting={bookFor || undefined} onClose={() => setModal(null)} />
        </Modal>
      )}
    </>
  )
}
