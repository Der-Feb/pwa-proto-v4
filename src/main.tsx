import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

function AppStartup() {
  useEffect(() => {
    document.getElementById('app-loader')?.setAttribute('hidden', '')
  }, [])
  return <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppStartup />
  </StrictMode>,
)
