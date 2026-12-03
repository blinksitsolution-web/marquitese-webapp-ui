import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './admin.css'
import AdminApp from './AdminApp.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter><AdminApp /></HashRouter>
  </React.StrictMode>
)
