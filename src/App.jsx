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
import { Login, Register } from './pages/Auth.jsx'
import Orders from './pages/Orders.jsx'
import Admin from './pages/Admin.jsx'
import PaymentResult from './pages/PaymentResult.jsx'
import { ErrorModal } from './components/Modal.jsx'
import RequestProgress from './components/RequestProgress.jsx'
import Credits from './pages/Credits.jsx'

const FEATURES = [
  ['truck', 'ارسال به سراسر کشور'],
  ['wallet', 'پرداخت امن اینترنتی'],
  ['headset', 'پشتیبانی هفت روز هفته'],
  ['shield', 'ضمانت اصالت اثر'],
  ['box', 'بسته‌بندی ایمن'],
]

function Protected({ admin = false, children }) {
  const { user } = useShop()
  const location = useLocation()

  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (admin && !user.is_admin) return <Navigate to="/" replace />
  return children
}

function Header({ categories }) {
  const { user, cart, logout } = useShop()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const search = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
  }

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="hx-topbar"><span>فروشگاه تخصصی آثار دست‌ساز و صنایع دستی</span><span>هنر اصیل، انتخابی ماندگار</span></div>
      <div className="container header-top">
        <Link to="/" className="brand">صنایع دستی</Link>

        <form className="search" onSubmit={search} role="search">
          <Icon name="search" size={22} />
          <input
            placeholder="جستجو"
            aria-label="جستجو در محصولات"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="header-actions">
          {user ? (
            <>
              <span className="user-chip hide-sm"><Icon name="user" size={20} />{user.name}</span>
              <button className="icon-btn" onClick={logout} aria-label="خروج" title="خروج">
                <Icon name="logout" size={22} />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-ghost"><Icon name="logout" size={20} />ورود | ثبت‌نام</Link>
          )}
          <span className="divider" />
          <Link to="/cart" className="icon-btn" aria-label="سبد خرید" title="سبد خرید">
            <Icon name="cart" size={24} />
            {/* key باعث می‌شود با هر تغییر تعداد، انیمیشن نشان دوباره اجرا شود */}
            {cart.count > 0 && <span key={cart.count} className="badge bump">{cart.count.toLocaleString('fa-IR')}</span>}
          </Link>
        </div>
      </div>

      <nav className="container nav">
        <div className="cat-menu">
          <button className="cat-toggle" type="button" aria-haspopup="true" aria-expanded={categoriesOpen} aria-controls="category-menu" onClick={() => setCategoriesOpen((open) => !open)}><Icon name="menu" size={20} />دسته‌بندی کالاها</button>
          <div id="category-menu" className={`cat-drop ${categoriesOpen ? "is-open" : ""}`} hidden={!categoriesOpen}>
            {categories.map((c) => (
              <Link key={c.id} to={`/products?category=${c.slug}`} onClick={() => setCategoriesOpen(false)}>
                <Icon name={categoryIcon(c.slug)} size={18} />{c.name}
                <span>{c.products_count.toLocaleString('fa-IR')}</span>
              </Link>
            ))}
          </div>
        </div>
        <span className="nav-divider" />
        <NavLink to="/products" end><Icon name="store" size={18} />همه‌ی محصولات</NavLink>
        <Link to="/products?sort=price_asc"><Icon name="percent" size={18} />ارزان‌ترین‌ها</Link>
        {user && <NavLink to="/orders"><Icon name="box" size={18} />سفارش‌های من</NavLink>}
        {user?.is_admin && (
          <>
            <span className="nav-divider" />
            <NavLink to="/admin">پنل مدیریت</NavLink>
          </>
        )}
      </nav>
      <RequestProgress />
    </header>
  )
}

function Footer({ categories }) {
  return (
    <footer className="footer">
      <div className="footer-band" aria-hidden="true" />
      <div className="container footer-head">
        <span className="brand">صنایع دستی</span>
        <button className="btn btn-ghost" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          بازگشت به بالا
        </button>
      </div>
      <div className="container">
        <div className="features">
          {FEATURES.map(([icon, text]) => (
            <div key={icon} className="feature"><Icon name={icon} size={40} />{text}</div>
          ))}
        </div>
      </div>
      <div className="container footer-grid">
        <div>
          <h4>دسته‌بندی‌ها</h4>
          {categories.map((c) => <Link key={c.id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>خدمات مشتریان</h4>
          <Link to="/orders">پیگیری سفارش</Link>
          <Link to="/cart">سبد خرید</Link>
          <Link to="/products">همه‌ی محصولات</Link>
        </div>
        <div>
          <h4>حساب کاربری</h4>
          <Link to="/login">ورود به حساب</Link>
          <Link to="/register">ثبت‌نام</Link>
        </div>
        <div>
          <h4>درباره‌ی فروشگاه</h4>
          <p>فروشگاه آثار دست‌ساز هنرمندان ایرانی؛ از سفال و خاتم تا گلیم و ترمه، با بسته‌بندی ایمن و ارسال به سراسر کشور.</p>
        </div>
      </div>
      <div className="container footer-bottom">فروشگاه صنایع دستی — ساخته‌شده با لاراول و ری‌اکت · <Link to="/credits">منبع عکس‌ها</Link></div>
    </footer>
  )
}

export default function App() {
  const { ready, toasts, errorText, clearError } = useShop()
  const { pathname } = useLocation()
  const [categories, setCategories] = useState([])
  const isAdmin = pathname.startsWith('/admin')

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  // آکولاد لازم است: scrollTo در مرورگرهای جدید Promise برمی‌گرداند و نباید از افکت برگردد.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (!ready) return <div className="splash"><span className="spinner" /></div>

  return (
    <>
      <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
      <Header categories={categories} />

      <main id="main-content" tabIndex="-1" key={pathname} className={`container main page ${isAdmin ? 'admin-page' : ''}`}>
        <Routes>
          <Route path="/" element={<Home categories={categories} />} />
          <Route path="/products" element={<Products categories={categories} />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/payment/result" element={<PaymentResult />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<p className="center">صفحه پیدا نشد.</p>} />
        </Routes>
      </main>

      {/* پنل مدیریت پاورقی ندارد تا نوار کناری تا پایین صفحه بیاید */}
      {!isAdmin && <Footer categories={categories} />}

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
