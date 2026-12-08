import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Admin from './admin/Admin'
import Boundary from './Boundary'
import './fonts.css'
import './styles.css'
import './admin/admin.css'
import { loadContent } from './loadContent'

// фон подставляем с учётом базового пути (GitHub Pages /zhiva-afisha/)
document.documentElement.style.setProperty('--bg-img', `url(${import.meta.env.BASE_URL}bg.jpg)`)

const isAdmin = location.hash.startsWith('#admin')

async function boot() {
  if (!isAdmin) await loadContent()
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>{isAdmin ? <Admin /> : <Boundary><App /></Boundary>}</React.StrictMode>,
  )
}

boot()
