import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import './index.css'
import { CartProvider } from './lib/cart'
import { LangProvider } from './i18n'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CartDrawer, Toast } from './components/CartDrawer'
import { FavoritesDrawer } from './components/FavoritesDrawer'
import Home from './pages/Home'
import ProductPage from './pages/Product'

function ScrollTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <LangProvider>
      <CartProvider>
        <ScrollTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer />
        <FavoritesDrawer />
        <Toast />
      </CartProvider>
      </LangProvider>
    </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
