import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Afisha from './components/Afisha'
import Practice from './components/Practice'
import HowItGoes from './components/HowItGoes'
import Signup from './components/Signup'
import Faq from './components/Faq'
import Footer from './components/Footer'
import Modal from './components/Modal'
import { site } from './content'
import LeadForm from './components/LeadForm'

export default function App() {
  const [scrolled, setScrolled] = useState(false)
  const [modal, setModal] = useState<null | 'book'>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const openBook = () => setModal('book')

  return (
    <>
      <Nav />
      <Hero onBook={openBook} />
      <Afisha onBook={openBook} />
      <Practice />
      <HowItGoes />
      <Signup onBook={openBook} />
      <Faq />
      <Footer />
      <a className={scrolled ? 'fab on' : 'fab'} href={site.tel}>
        <span>{site.phone}</span>
      </a>
      {modal && (
        <Modal onClose={() => setModal(null)}>
          <LeadForm kind={modal} onClose={() => setModal(null)} />
        </Modal>
      )}
    </>
  )
}
