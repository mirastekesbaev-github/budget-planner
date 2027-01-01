import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { preloadCategoryIcons } from '@/shared/ui/category-icon'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Let the app paint before requesting the category library.
requestAnimationFrame(() => {
  requestAnimationFrame(preloadCategoryIcons)
})
