import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import api from './api.js'
import { useShop } from './store.jsx'
import Icon, { categoryIcon } from './components/Icons.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import { Login, Register, ForgotPassword } from './pages/Auth.jsx'
import Orders from './pages/Orders.jsx'
import Admin from './pages/Admin.jsx'
import PaymentResult from './pages/PaymentResult.jsx'
import { ErrorModal } from './components/Modal.jsx'
import RequestProgress from './components/RequestProgress.jsx'
import { Stagger } from './components/Reveal.jsx'
import Credits from './pages/Credits.jsx'

function Protected({ admin = false, children }) {
  const { user } = useShop()
  const location = useLocation()

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (admin && !user.is_admin) return <Navigate to="/" replace />
  return children
}

function Header({ searchOpen, onSearch, onMenu, categories }) {
  const { user, cart, logout } = useShop()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const search = (e) => {
    e.preventDefault()
    onSearch(false)
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
  }

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="صفحه اصلی فروشگاه"><span className="brand-mark"><img src="/ava-logo.svg" alt="" className="brand-logo" /><span className="brand-wordmark">آوا</span></span></Link>

        <Stagger as="nav" className="header-nav" aria-label="ناوبری اصلی">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>خانه</NavLink>
          <NavLink to="/products" end className={({ isActive }) => (isActive ? 'active' : '')}>فروشگاه</NavLink>
          {categories.map((c) => (
            <Link key={c.id} to={`/products?category=${encodeURIComponent(c.slug)}`}>{c.name}</Link>
          ))}
          {user ? (
            <>
              <Link to="/orders">{user.name}</Link>
              {user.is_admin && <Link to="/admin">پنل مدیریت</Link>}
            </>
          ) : (
            <Link to="/login">ورود / عضویت</Link>
          )}
        </Stagger>

        <div className="header-actions">
          <button className="icon-btn" onClick={() => onSearch(!searchOpen)} aria-label="جستجو" aria-expanded={searchOpen} title="جستجو">
            <Icon name="search" size={23} />
          </button>
          <Link to={user ? '/orders' : '/login'} className="icon-btn hide-desktop" aria-label={user ? 'حساب کاربری و سفارش‌ها' : 'ورود و عضویت'} title={user ? user.name : 'ورود و عضویت'}>
            <Icon name="user" size={23} />
          </Link>
          <Link to="/cart" className="icon-btn" aria-label="سبد خرید" title="سبد خرید">
            <Icon name="cart" size={24} />
            {cart.count > 0 && <span key={cart.count} className="badge bump">{cart.count.toLocaleString('fa-IR')}</span>}
          </Link>
          {user && (
            <button className="icon-btn hide-mobile" onClick={logout} aria-label="خروج از حساب" title="خروج از حساب">
              <Icon name="logout" size={23} />
            </button>
          )}
          <button className="icon-btn menu-toggle" onClick={onMenu} aria-label="فهرست" title="فهرست">
            <Icon name="menu" size={24} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="header-search">
          <form className="container" onSubmit={search} role="search">
            <input
              autoFocus
              placeholder="جستجو در میان آثار دست‌ساز"
              aria-label="جستجو در محصولات"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn">جستجو</button>
          </form>
        </div>
      )}
      <RequestProgress />
    </header>
  )
}

function Menu({ categories, onClose }) {
  const { user, logout } = useShop()

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <>
      <div className="menu-backdrop" onClick={onClose} />
      <Stagger as="nav" className="menu-panel" aria-label="فهرست فروشگاه">
        <div className="menu-head">
          <span className="brand"><span className="brand-mark"><img src="/ava-logo.svg" alt="" className="brand-logo" /><span className="brand-wordmark">آوا</span></span></span>
          <button className="icon-btn" onClick={onClose} aria-label="بستن فهرست">
            <Icon name="close" size={22} />
          </button>
        </div>
        <NavLink to="/" end className={({ isActive }) => `menu-link ${isActive ? 'active' : ''}`} onClick={onClose}>
          <Icon name="store" size={19} />خانه
        </NavLink>
        <NavLink to="/products" end className={({ isActive }) => `menu-link ${isActive ? 'active' : ''}`} onClick={onClose}>
          <Icon name="box" size={19} />فروشگاه
        </NavLink>
        <div className="menu-title">دسته‌بندی‌ها</div>
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${encodeURIComponent(c.slug)}`} className="menu-link" onClick={onClose}>
            <Icon name={categoryIcon(c.slug)} size={19} />
            {c.name}
            <span>{c.products_count.toLocaleString('fa-IR')}</span>
          </Link>
        ))}
        <div className="menu-title">حساب کاربری</div>
        {user ? (
          <>
            <Link to="/orders" className="menu-link" onClick={onClose}><Icon name="box" size={19} />سفارش‌های من</Link>
            {user.is_admin && <Link to="/admin" className="menu-link" onClick={onClose}><Icon name="edit" size={19} />پنل مدیریت</Link>}
            <button className="menu-link" onClick={() => { logout(); onClose() }}>
              <Icon name="logout" size={19} />خروج از حساب
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="menu-link" onClick={onClose}><Icon name="user" size={19} />ورود</Link>
            <Link to="/register" className="menu-link" onClick={onClose}><Icon name="plus" size={19} />ثبت‌نام</Link>
          </>
        )}
      </Stagger>
    </>
  )
}

function BottomNav({ onMenu }) {
  const { user, cart } = useShop()
  const support = () => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' })
  return (
    <nav className="bottom-nav" aria-label="ناوبری پایین صفحه">
      <button onClick={onMenu}><Icon name="menu" size={23} /><span>فهرست</span></button>
      <button onClick={support}><Icon name="headset" size={23} /><span>پشتیبانی</span></button>
      <Link to={user ? '/orders' : '/login'}><Icon name="user" size={23} /><span>حساب</span></Link>
      <Link to="/cart">
        <span className="bottom-cart">
          <Icon name="cart" size={23} />
          {cart.count > 0 && <span className="badge">{cart.count.toLocaleString('fa-IR')}</span>}
        </span>
        <span>سبد خرید</span>
      </Link>
    </nav>
  )
}

function ScrollTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!show) return null
  return (
    <button className="scroll-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="بازگشت به بالای صفحه">
      <Icon name="up" size={20} />
    </button>
  )
}

function Footer({ categories }) {
  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <span className="brand"><span className="brand-mark"><img src="/ava-logo.svg" alt="" className="brand-logo" /><span className="brand-wordmark">آوا</span></span></span>
            <small>هر اثر، روایت یک هنر</small>
          </div>
          <Stagger className="footer-links">
            <div>
              <h2>خدمات مشتریان</h2>
              <Link to="/orders">پیگیری سفارش</Link>
              <Link to="/cart">سبد خرید</Link>
              <Link to="/products">همه‌ی محصولات</Link>
              <Link to="/credits">منبع عکس‌ها</Link>
            </div>
            <div>
              <h2>دسته‌بندی‌ها</h2>
              {categories.map((c) => <Link key={c.id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}
            </div>
          </Stagger>
          <Stagger className="footer-contact">
            <div className="footer-contact-item"><Icon name="truck" size={20} />ارسال به سراسر کشور، با بسته‌بندی ایمن</div>
            <div className="footer-contact-item"><Icon name="headset" size={20} />پشتیبانی هفت روز هفته</div>
            <div className="footer-contact-item"><Icon name="shield" size={20} />ضمانت اصالت اثر</div>
          </Stagger>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">فروشگاه آوا — دست‌ساخته‌ی هنرمندان ایرانی</div>
      </div>
    </footer>
  )
}

export default function App() {
  const { ready, toasts, errorText, clearError } = useShop()
  const { pathname } = useLocation()
  const [categories, setCategories] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  // آکولاد لازم است: scrollTo در مرورگرهای جدید Promise برمی‌گرداند و نباید از افکت برگردد.
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenuOpen(false)
    setSearchOpen(false)
  }, [pathname])

  // باز کردن جستجو، نوار جستجوی هدر را در دید می‌آورد.
  const toggleSearch = (open) => {
    setSearchOpen(open)
    if (open) window.scrollTo({ top: 0 })
  }

  if (!ready) return <div className="splash"><span className="spinner" /></div>

  return (
    <>
      <Header searchOpen={searchOpen} onSearch={toggleSearch} onMenu={() => setMenuOpen(true)} categories={categories} />
      {menuOpen && <Menu categories={categories} onClose={() => setMenuOpen(false)} />}

      <main key={pathname} className={`container main page ${isAdmin ? 'admin-page' : ''}`}>
        <Routes>
          <Route path="/" element={<Home categories={categories} />} />
          <Route path="/products" element={<Products categories={categories} />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/payment/result" element={<PaymentResult />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<p className="center">صفحه پیدا نشد.</p>} />
        </Routes>
      </main>

      {/* پنل مدیریت پاورقی و نوار پایین ندارد تا نوار کناری تا پایین صفحه بیاید */}
      {!isAdmin && <Footer categories={categories} />}
      {!isAdmin && <BottomNav onMenu={() => setMenuOpen(true)} />}
      {!isAdmin && <ScrollTop />}

      <div className="toasts" role="status">
        <ErrorModal text={errorText} onClose={clearError} />
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <Icon name={t.type === 'error' ? 'shield' : 'check'} size={18} />
            {t.text}
          </div>
        ))}
      </div>
    </>
  )
}
