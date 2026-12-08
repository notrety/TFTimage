import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './fonts.css'
import { preloadFonts } from './lib/fonts.ts'
import { useProjectStore } from './store/projectStore.ts'
import App from './App.tsx'

preloadFonts()
// Open the last project (or create the first one) before the first render.
useProjectStore.getState().init()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
