import { useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Afisha from './components/Afisha'
import Practice from './components/Practice'
import HowItGoes from './components/HowItGoes'
import Signup from './components/Signup'
import Faq from './components/Faq'
import Footer from './components/Footer'
import { site } from './content'

export default function App() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Nav />
      <Hero />
      <Afisha />
      <Practice />
      <HowItGoes />
      <Signup />
      <Faq />
      <Footer />
      <a className={scrolled ? 'fab on' : 'fab'} href={site.tg} target="_blank" rel="noreferrer">
        <span>Написать в Telegram</span>
      </a>
    </>
  )
}
