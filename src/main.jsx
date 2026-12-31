import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/vazirmatn'
import './index.css'
import './storefront-conversion.css'
import './design-system.css'
import './handmade-editorial.css'
import './cozyloops-modern.css'
import './handix-storefront.css'
import './monaie-storefront.css'
import App from './App.jsx'
import { ShopProvider } from './store.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ShopProvider>
        <App />
      </ShopProvider>
    </BrowserRouter>
  </StrictMode>,
)
