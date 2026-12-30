import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const FEATURES = [
  ['truck', 'ارسال مطمئن', 'بسته‌بندی ایمن برای آثار شکستنی'],
  ['shield', 'اصالت اثر', 'کار دست هنرمندان ایرانی'],
  ['wallet', 'پرداخت امن', 'از طریق درگاه بانکی'],
  ['headset', 'پشتیبانی', 'پاسخ‌گویی هر روز هفته'],
]

export default function Home({ categories }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => setProducts(data.data.slice(0, 8)))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <span className="hero-kicker">هنر دست ایرانی</span>
          <h1>صنایع دستی اصیل،<br />مستقیم از کارگاه هنرمند</h1>
          <p>سفال لالجین، خاتم اصفهان، گلیم قشقایی، مس زنجان و ترمه‌ی یزد؛ با ارسال مطمئن به سراسر کشور.</p>
          <div className="hero-cta">
            <Link to="/products" className="btn btn-lg btn-white">
              مشاهده‌ی محصولات <Icon name="arrow" size={18} />
            </Link>
            <Link to="/products?sort=price_asc" className="btn btn-lg btn-glass">ارزان‌ترین‌ها</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-tile t1"><Icon name="pottery" size={72} /></span>
          <span className="hero-tile t2"><Icon name="carpet" size={48} /></span>
          <span className="hero-tile t3"><Icon name="metal" size={48} /></span>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(([icon, title, text]) => (
          <div key={icon} className="feature">
            <span className="feature-icon"><Icon name={icon} size={24} /></span>
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </div>
        ))}
      </section>

      <div className="section-head">
        <h2>دسته‌بندی‌ها</h2>
      </div>
      <div className="cat-grid">
        {categories.map((c, i) => (
          <Link key={c.id} to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 5}`}>
            <Icon name={categoryIcon(c.slug)} size={40} />
            <strong>{c.name}</strong>
            <span>{c.products_count.toLocaleString('fa-IR')} کالا</span>
            <i style={{ animationDelay: `${i * 80}ms` }} />
          </Link>
        ))}
      </div>

      <div className="section-head">
        <h2>تازه‌ترین آثار</h2>
        <Link to="/products" className="more">مشاهده‌ی همه <Icon name="arrow" size={16} /></Link>
      </div>
      {error && <p className="alert error">{error}</p>}
      <div className="grid">
        {products ? products.map((p) => <ProductCard key={p.id} product={p} />) : !error && <ProductSkeletons />}
      </div>
    </>
  )
}
