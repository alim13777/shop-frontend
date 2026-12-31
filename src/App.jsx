import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import api from './api.js'
import { useShop } from './store.jsx'
import Icon from './components/Icons.jsx'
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
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const search = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
  }
  return (
    <header className={`mn-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="mn-utility"><span>ارسال به سراسر کشور</span><span>تجربه‌ای متفاوت از انتخاب هنر و زیبایی</span><span>پشتیبانی و پاسخگویی</span></div>
      <div className="mn-head-main container">
        <button className="mn-mobile-menu" onClick={() => setMenuOpen(v => !v)} aria-label="باز کردن منو"><Icon name="menu" size={23}/></button>
        <Link to="/" className="mn-brand" aria-label="صفحه اصلی"><span>هنرکده</span><small>HANDMADE STORE</small></Link>
        <form className="mn-search" onSubmit={search}><Icon name="search" size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجوی محصول..." aria-label="جستجوی محصول"/></form>
        <div className="mn-actions">
          <Link to={user ? '/orders' : '/login'} aria-label="حساب کاربری"><Icon name="user" size={21}/><span>{user ? 'حساب من' : 'ورود / عضویت'}</span></Link>
          {user && <button onClick={logout} aria-label="خروج"><Icon name="logout" size={19}/></button>}
          <Link to="/cart" className="mn-cart" aria-label="سبد خرید"><Icon name="cart" size={22}/><span>{cart.count.toLocaleString('fa-IR')}</span></Link>
        </div>
      </div>
      <nav className={`mn-nav ${menuOpen ? 'menu-open' : ''}`}>
        <div className="container mn-nav-inner">
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>خانه</NavLink>
          <NavLink to="/products" onClick={() => setMenuOpen(false)}>فروشگاه</NavLink>
          <div className="mn-nav-group"><Link to="/products">دسته‌بندی محصولات <Icon name="chevron-down" size={14}/></Link>
            <div className="mn-mega"><div className="mn-mega-grid">{categories.map(c => <Link key={c.id} to={`/products?category=${c.slug}`} onClick={() => setMenuOpen(false)}>{c.name}<small>{Number(c.products_count || 0).toLocaleString('fa-IR')} محصول</small></Link>)}</div></div>
          </div>
          <Link to="/products?sort=created_at">تازه‌ترین‌ها</Link>
          <Link to="/products?sort=popular">پرفروش‌ترین‌ها</Link>
          <Link to="/products?sort=price_asc">پیشنهادهای ویژه</Link>
          {user && <NavLink to="/orders" onClick={() => setMenuOpen(false)}>پیگیری سفارش</NavLink>}
          {user?.is_admin && <NavLink to="/admin">مدیریت</NavLink>}
        </div>
      </nav>
      <RequestProgress />
    </header>
  )
}

function Footer({ categories }) {
  return (
    <footer className="mn-footer">
      <div className="mn-footer-promise"><div className="container">{FEATURES.slice(0,4).map(([icon,label]) => <div key={icon}><Icon name={icon} size={24}/><span>{label}</span></div>)}</div></div>
      <div className="container mn-footer-main">
        <div className="mn-footer-about"><Link to="/" className="mn-brand"><span>هنرکده</span><small>HANDMADE STORE</small></Link><p>انتخابی از میان آثار و محصولات هنرمندان؛ با دقت در جزئیات، کیفیت و تجربه خریدی ساده.</p></div>
        <div><h4>دسترسی سریع</h4><Link to="/">خانه</Link><Link to="/products">فروشگاه</Link><Link to="/cart">سبد خرید</Link><Link to="/orders">پیگیری سفارش</Link></div>
        <div><h4>دسته‌بندی‌ها</h4>{categories.slice(0,6).map(c => <Link key={c.id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}</div>
        <div><h4>حساب کاربری</h4><Link to="/login">ورود / عضویت</Link><Link to="/register">ساخت حساب کاربری</Link><Link to="/credits">منابع تصاویر</Link></div>
      </div>
      <div className="mn-footer-bottom"><div className="container"><span>© تمامی حقوق برای فروشگاه محفوظ است.</span><span>ساخته‌شده با دقت و عشق</span></div></div>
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
