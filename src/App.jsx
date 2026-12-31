import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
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
import ContentPages from './pages/ContentPages.jsx'


function CategoryAlias({ categories }) { const { slug } = useParams(); return <Navigate to={`/products?category=${encodeURIComponent(slug)}`} replace /> }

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
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const search = (e) => {
    e.preventDefault()
    navigate(query.trim() ? `/products?q=${encodeURIComponent(query.trim())}` : '/products')
    setSearchOpen(false)
    setMobileOpen(false)
  }
  const groups = [
    { title: 'پوشاک', items: ['بافت','کراپ تاپ','تیشرت','بارانی','پیراهن','شومیز','شلوار','مانتو','دورس','ست','ژیله','دامن','کت','پانچو','کت و شلوار','بچگانه'] },
    { title: 'اکسسوری', items: ['کلاه','جوراب','ماسک','روسری','توت‌بگ'] },
    { title: 'پوشاک ورزشی', items: ['سوئیشرت ورزشی','ست ورزشی','لگینگ','هودی'] },
    { title: 'کیف و کفش', items: ['کتانی','صندل','کفش','کیف','بوت'] },
  ]
  const categoryUrl = (label) => {
    const match = categories.find(c => c.name?.trim() === label)
    return match ? `/products?category=${match.slug}` : `/products?q=${encodeURIComponent(label)}`
  }
  return (
    <header className="mn-header">
      <div className="mn-topline"><span>ارسال به سراسر کشور</span><span>انتخابی برای سبک زندگی شما</span><span>پشتیبانی مشتریان</span></div>
      <div className="mn-header-main container">
        <button className="mn-icon-button mn-mobile-toggle" onClick={() => setMobileOpen(v => !v)} aria-label="نمایش فهرست"><Icon name="menu" size={23}/></button>
        <Link to="/" className="mn-wordmark"><strong>MONAIE</strong><small>FASHION & LIFESTYLE</small></Link>
        <form className="mn-search" onSubmit={search}><Icon name="search" size={19}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجوی محصول..." aria-label="جستجوی محصول"/></form>
        <div className="mn-header-actions">
          <button className="mn-icon-button mn-search-toggle" onClick={() => setSearchOpen(v => !v)} aria-label="جستجو"><Icon name="search" size={21}/></button>
          <Link to={user ? '/orders' : '/login'} className="mn-account"><Icon name="user" size={21}/><span>{user ? 'حساب من' : 'ورود / عضویت'}</span></Link>
          {user && <button className="mn-icon-button" onClick={logout} aria-label="خروج"><Icon name="logout" size={19}/></button>}
          <Link to="/cart" className="mn-cart-link" aria-label="سبد خرید"><Icon name="cart" size={22}/><span>{cart.count.toLocaleString('fa-IR')}</span></Link>
        </div>
      </div>
      {searchOpen && <form className="mn-search-mobile container" onSubmit={search}><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="جستجوی محصول..."/><button type="submit">جستجو</button></form>}
      <nav className={`mn-nav ${mobileOpen ? 'is-open' : ''}`}>
        <div className="container mn-nav-inner">
          <NavLink to="/" end onClick={() => setMobileOpen(false)}>خانه</NavLink>
          <NavLink to="/products" onClick={() => setMobileOpen(false)}>فروشگاه</NavLink>
          <Link to="/products?sort=created_at">جدیدترین‌ها</Link>
          <Link to="/products?q=limited">لیمیتد کالکشن</Link>
          {groups.map(group => <div className="mn-nav-group" key={group.title}>
            <Link to={categoryUrl(group.title)}>{group.title}<Icon name="chevron" size={14}/></Link>
            <div className="mn-mega"><div className="mn-mega-title">{group.title}</div><div className="mn-mega-grid">{group.items.map(label => <Link key={label} to={categoryUrl(label)} onClick={() => setMobileOpen(false)}>{label}</Link>)}</div></div>
          </div>)}
          <Link to="/products?q=outlet">اوت‌لت</Link>
          <Link to="/products?sort=popular">پرفروش‌ترین‌ها</Link>
          <Link to="/contact">پشتیبانی</Link>
          <Link to="/about">درباره ما</Link>
          <Link to="/monaieclub">مونایی کلاب</Link>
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
      <div className="mn-footer-promise"><div className="container">
        <div><Icon name="truck" size={25}/><span>ارسال به سراسر کشور</span></div>
        <div><Icon name="wallet" size={25}/><span>پرداخت امن</span></div>
        <div><Icon name="headset" size={25}/><span>پشتیبانی مشتریان</span></div>
        <div><Icon name="shield" size={25}/><span>خرید مطمئن</span></div>
      </div></div>
      <div className="container mn-footer-main">
        <div className="mn-footer-about"><Link to="/" className="mn-wordmark"><strong>MONAIE</strong><small>FASHION & LIFESTYLE</small></Link><p>مجموعه‌ای از انتخاب‌های خاص برای سبک زندگی امروز؛ با توجه به کیفیت، جزئیات و تجربه خرید.</p></div>
        <div><h4>دسترسی سریع</h4><Link to="/">خانه</Link><Link to="/products">فروشگاه</Link><Link to="/products?q=limited">لیمیتد کالکشن</Link><Link to="/products?q=outlet">اوت‌لت</Link><Link to="/contact">پشتیبانی</Link><Link to="/about">درباره ما</Link><Link to="/monaieclub">مونایی کلاب</Link></div>
        <div><h4>دسته‌بندی‌ها</h4>{categories.slice(0,7).map(c => <Link key={c.id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}</div>
        <div><h4>حساب کاربری</h4><Link to="/login">ورود / عضویت</Link><Link to="/orders">پیگیری سفارش</Link><Link to="/cart">سبد خرید</Link><Link to="/branches">لیست شعب</Link><Link to="/careers">استخدام</Link><Link to="/partnership">همکاری با ما</Link><Link to="/terms">شرایط و قوانین</Link></div>
      </div>
      <div className="mn-footer-bottom"><div className="container"><span>تمامی حقوق این فروشگاه محفوظ است.</span><span>MONAIE · FASHION & LIFESTYLE</span></div></div>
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
      <Header categories={categories} />

      <main key={pathname} className={`container main page ${isAdmin ? 'admin-page' : ''}`}>
        <Routes>
          <Route path="/" element={<Home categories={categories} />} />
          <Route path="/products" element={<Products categories={categories} />} />
          <Route path="/shop" element={<Products categories={categories} />} />
          <Route path="/product-category/:slug" element={<CategoryAlias categories={categories} />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Protected><Cart /></Protected>} />
          <Route path="/checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="/orders" element={<Protected><Orders /></Protected>} />
          <Route path="/payment/result" element={<PaymentResult />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="/about" element={<ContentPages page="about" />} />
          <Route path="/contact" element={<ContentPages page="contact" />} />
          <Route path="/branches" element={<ContentPages page="branches" />} />
          <Route path="/204621-2" element={<ContentPages page="branches" />} />
          <Route path="/careers" element={<ContentPages page="careers" />} />
          <Route path="/استخدام-در-مونایی-فشن" element={<ContentPages page="careers" />} />
          <Route path="/partnership" element={<ContentPages page="partnership" />} />
          <Route path="/همکاری-با-ما" element={<ContentPages page="partnership" />} />
          <Route path="/terms" element={<ContentPages page="terms" />} />
          <Route path="/شرایط-و-قوانین" element={<ContentPages page="terms" />} />
          <Route path="/monaieclub" element={<ContentPages page="club" />} />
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
