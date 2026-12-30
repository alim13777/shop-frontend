import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useShop } from './store.jsx'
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

export default function App() {
  const { user, cart, ready, logout } = useShop()

  if (!ready) return <p className="center muted">در حال بارگذاری…</p>

  return (
    <>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">فروشگاه</Link>
          <nav className="nav">
            <NavLink to="/" end>خانه</NavLink>
            <NavLink to="/products">محصولات</NavLink>
            {user && <NavLink to="/orders">سفارش‌های من</NavLink>}
            {user?.is_admin && <NavLink to="/admin">مدیریت</NavLink>}
          </nav>
          <div className="header-actions">
            <Link to="/cart" className="btn btn-light">
              سبد خرید
              {cart.count > 0 && <span className="badge">{cart.count.toLocaleString('fa-IR')}</span>}
            </Link>
            {user ? (
              <>
                <span className="muted hide-sm">{user.name}</span>
                <button className="btn btn-ghost" onClick={logout}>خروج</button>
              </>
            ) : (
              <Link to="/login" className="btn">ورود / ثبت‌نام</Link>
            )}
          </div>
        </div>
      </header>

      <main className="container main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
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

      <footer className="footer">
        <div className="container muted">فروشگاه نمونه — ساخته‌شده با لاراول و ری‌اکت</div>
      </footer>
    </>
  )
}
