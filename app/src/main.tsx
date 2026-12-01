import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

// фон подставляем с учётом базового пути (GitHub Pages /school-site/)
document.documentElement.style.setProperty('--bg-img', `url(${import.meta.env.BASE_URL}bg.jpg)`)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
