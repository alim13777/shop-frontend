import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const FEATURES = [
  ['truck', 'ارسال سریع', 'تحویل به سراسر کشور'],
  ['shield', 'ضمانت اصالت', 'کالای اصل با گارانتی'],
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
          <span className="hero-kicker">تازه‌ترین کالاها رسید</span>
          <h1>هر چه لازم دارید،<br />یک‌جا و با خیال راحت</h1>
          <p>موبایل، لپ‌تاپ، لوازم جانبی و لوازم خانه؛ با ضمانت اصالت و ارسال به سراسر کشور.</p>
          <div className="hero-cta">
            <Link to="/products" className="btn btn-lg btn-white">
              مشاهده‌ی محصولات <Icon name="arrow" size={18} />
            </Link>
            <Link to="/products?sort=price_asc" className="btn btn-lg btn-glass">ارزان‌ترین‌ها</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-tile t1"><Icon name="laptop" size={64} /></span>
          <span className="hero-tile t2"><Icon name="mobile" size={48} /></span>
          <span className="hero-tile t3"><Icon name="accessories" size={48} /></span>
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
          <Link key={c.id} to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 4}`}>
            <Icon name={categoryIcon(c.slug)} size={40} />
            <strong>{c.name}</strong>
            <span>{c.products_count.toLocaleString('fa-IR')} کالا</span>
            <i style={{ animationDelay: `${i * 80}ms` }} />
          </Link>
        ))}
      </div>

      <div className="section-head">
        <h2>جدیدترین محصولات</h2>
        <Link to="/products" className="more">مشاهده‌ی همه <Icon name="arrow" size={16} /></Link>
      </div>
      {error && <p className="alert error">{error}</p>}
      <div className="grid">
        {products ? products.map((p) => <ProductCard key={p.id} product={p} />) : !error && <ProductSkeletons />}
      </div>
    </>
  )
}
