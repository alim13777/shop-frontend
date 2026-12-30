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

  const search = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
  }

  return (
    <header className="header">
      <div className="container header-top">
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="pottery" size={22} /></span>
          صنایع دستی
        </Link>

        <form className="search" onSubmit={search} role="search">
          <Icon name="search" />
          <input
            placeholder="جستجو در محصولات…"
            aria-label="جستجو در محصولات"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="header-actions">
          {user ? (
            <>
              <span className="user-chip hide-sm"><Icon name="user" size={18} />{user.name}</span>
              <button className="icon-btn" onClick={logout} aria-label="خروج" title="خروج">
                <Icon name="logout" />
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-ghost"><Icon name="user" size={18} />ورود | ثبت‌نام</Link>
          )}
          <Link to="/cart" className="icon-btn cart-btn" aria-label="سبد خرید" title="سبد خرید">
            <Icon name="cart" />
            {cart.count > 0 && <span className="badge">{cart.count.toLocaleString('fa-IR')}</span>}
          </Link>
        </div>
      </div>

      <nav className="container nav">
        <NavLink to="/products" end>همه‌ی محصولات</NavLink>
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.slug}`}>
            <Icon name={categoryIcon(c.slug)} size={17} />{c.name}
          </Link>
        ))}
        <span className="nav-space" />
        {user && <NavLink to="/orders">سفارش‌های من</NavLink>}
        {user?.is_admin && <NavLink to="/admin">پنل مدیریت</NavLink>}
      </nav>
    </header>
  )
}

function Footer({ categories }) {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            <span className="brand-mark"><Icon name="pottery" size={22} /></span>
            صنایع دستی
          </div>
          <p>فروشگاه آثار دست‌ساز هنرمندان ایرانی؛ از سفال و خاتم تا گلیم و ترمه، با ارسال به سراسر کشور.</p>
        </div>
        <div>
          <h4>دسته‌بندی‌ها</h4>
          {categories.map((c) => <Link key={c.id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>حساب کاربری</h4>
          <Link to="/orders">سفارش‌های من</Link>
          <Link to="/cart">سبد خرید</Link>
          <Link to="/login">ورود به حساب</Link>
        </div>
      </div>
      <div className="container footer-bottom">فروشگاه صنایع دستی — ساخته‌شده با لاراول و ری‌اکت</div>
    </footer>
  )
}

export default function App() {
  const { ready, toasts } = useShop()
  const { pathname } = useLocation()
  const [categories, setCategories] = useState([])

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
      <Header categories={categories} />

      <main className="container main">
        <Routes>
          <Route path="/" element={<Home categories={categories} />} />
          <Route path="/products" element={<Products categories={categories} />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/admin" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<p className="center">صفحه پیدا نشد.</p>} />
        </Routes>
      </main>

      <Footer categories={categories} />

      <div className="toasts" role="status">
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
