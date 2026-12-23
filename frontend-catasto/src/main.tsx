import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { Providers } from './providers/Providers'
// Font ospitati in locale (CSP font-src 'self')
import '@fontsource-variable/ysabeau-office'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Providers>
      <App />
    </Providers>
  </React.StrictMode>,
)
