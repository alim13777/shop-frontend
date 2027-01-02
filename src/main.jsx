import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './fonts.js'
import './tokens.css'
import './storefront.css'
import './index.css'
import './motion.css'
import './handmade-editorial.css'
import App from './App.jsx'
import { ShopProvider } from './store.jsx'
import { startTilt } from './tilt.js'

startTilt()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ShopProvider>
        <App />
      </ShopProvider>
    </BrowserRouter>
  </StrictMode>,
)
