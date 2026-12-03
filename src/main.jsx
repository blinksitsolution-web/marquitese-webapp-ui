import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './styles.css'
import App from './App.jsx'
import { hydratePublished } from './content/store.js'
import { isDemoMode } from './api/mode.js'

async function start() {
  if (!isDemoMode()) {
    try { await hydratePublished() } catch (e) { console.warn('Content API unavailable, showing the bundled copy.', e) }
  }
  createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </React.StrictMode>
  )
}
start()
