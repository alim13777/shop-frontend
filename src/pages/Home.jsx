import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const SLIDES = [
  ['pottery', 'صنایع دستی اصیل ایرانی', 'مستقیم از کارگاه هنرمند تا خانه‌ی شما', '/products', 'مشاهده‌ی محصولات'],
  ['carpet', 'فرش و گلیم دست‌باف', 'بافت عشایر با پشم دست‌ریس و رنگ گیاهی', '/products?category=carpet', 'خرید فرش و گلیم'],
  ['metal', 'مس و قلم‌زنی اصفهان', 'میناکاری، قلم‌زنی و ظروف مسی چکشی', '/products?category=metal', 'خرید آثار مسی'],
]

function Slider() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="slider">
      {SLIDES.map(([icon, title, text, to, cta], i) => (
        <div key={icon} className={`slide s${i} ${i === index ? 'active' : ''}`} aria-hidden={i !== index}>
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
            <Link to={to} className="btn btn-lg btn-white" tabIndex={i === index ? 0 : -1}>{cta}</Link>
          </div>
          <span className="slide-art"><Icon name={icon} /></span>
        </div>
      ))}
      <div className="dots">
        {SLIDES.map(([icon], i) => (
          <button key={icon} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`اسلاید ${i + 1}`} />
        ))}
      </div>
    </section>
  )
}

export default function Home({ categories }) {
  const [latest, setLatest] = useState(null)
  const [cheapest, setCheapest] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/products'), api.get('/products', { params: { sort: 'price_asc' } })])
      .then(([a, b]) => {
        setLatest(a.data.data)
        setCheapest(b.data.data.filter((p) => p.stock > 0).slice(0, 8))
      })
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <Slider />

      <div className="quick">
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.slug}`} className={`tone-${c.id % 5}`}>
            <span className="quick-icon"><Icon name={categoryIcon(c.slug)} size={26} /></span>
            {c.name}
          </Link>
        ))}
        <Link to="/products">
          <span className="quick-icon"><Icon name="menu" size={26} /></span>
          همه‌ی کالاها
        </Link>
      </div>

      {error && <p className="alert error">{error}</p>}

      {cheapest?.length > 0 && (
        <section className="special">
          <div className="special-head">
            <strong>خرید<br />به‌صرفه</strong>
            <Icon name="percent" size={56} />
            <Link to="/products?sort=price_asc">مشاهده‌ی همه <Icon name="chevron" size={16} /></Link>
          </div>
          {cheapest.map((p) => <ProductCard key={p.id} product={p} />)}
        </section>
      )}

      <h2 className="section-title">خرید بر اساس دسته‌بندی</h2>
      <div className="cat-grid">
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 5}`}>
            <span className="cat-circle"><Icon name={categoryIcon(c.slug)} size={56} /></span>
            <strong>{c.name}</strong>
            <span>{c.products_count.toLocaleString('fa-IR')} کالا</span>
          </Link>
        ))}
      </div>

      <section className="box">
        <div className="box-head">
          <h2>تازه‌ترین آثار</h2>
          <Link to="/products" className="more">مشاهده‌ی همه <Icon name="chevron" size={16} /></Link>
        </div>
        <div className="grid">
          {latest ? latest.map((p) => <ProductCard key={p.id} product={p} />) : !error && <ProductSkeletons />}
        </div>
      </section>
    </>
  )
}
