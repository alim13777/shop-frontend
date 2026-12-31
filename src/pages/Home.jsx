import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import Reveal, { Stagger } from '../components/Reveal.jsx'
import CategoryWheel from '../components/CategoryWheel.jsx'
import Marquee from '../components/Marquee.jsx'

const CATEGORY_EN = {
  pottery: 'Pottery',
  carpet: 'Carpet & Kilim',
  wood: 'Woodwork',
  metal: 'Metalwork',
  textile: 'Textiles',
}

const secondsToMidnight = () => {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return Math.max(0, Math.floor((midnight - now) / 1000))
}

// شمارش معکوس تا پایان امروز؛ ساعت : دقیقه : ثانیه
function LaunchCountdown() {
  const [left, setLeft] = useState(secondsToMidnight)

  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsToMidnight()), 1000)
    return () => clearInterval(timer)
  }, [])

  const fmt = (n) => n.toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })
  const h = Math.floor(left / 3600)
  const m = Math.floor((left % 3600) / 60)
  const s = left % 60

  return (
    <span className="launch-timer" dir="ltr" title="زمان باقی‌مانده تا پایان امروز">
      <b>{fmt(h)}</b><i>:</i><b>{fmt(m)}</b><i>:</i><b>{fmt(s)}</b>
    </span>
  )
}

// در دسکتاپ عکس سمت راست و جعبه‌ی نام + شمارش معکوس سمت چپ؛ در موبایل نواری بالای عکس
function LaunchCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="launch-card">
      <div className="launch-media" data-tilt="9">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} />
          : <Icon name={categoryIcon(product.category?.slug)} size={96} />}
      </div>
      <div className="launch-side">
        <div className="launch-name">{product.name}</div>
        <div className="launch-bar">
          <span>رونمایی محصول جدید...</span>
          <LaunchCountdown />
        </div>
      </div>
    </Link>
  )
}

// بنرهای بزرگ با نقطه‌های راهنما و تعویض خودکار، مانند اسلایدر صفحه‌ی اصلی مونایی
function HeroSlider({ products }) {
  const slides = (products || []).filter((p) => p.image_url).slice(0, 5)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  if (slides.length === 0) return null

  return (
    <section className="hero-slider" aria-label="بنرهای فروشگاه">
      <div className="hero-track" style={{ transform: `translateX(${index * 100}%)` }}>
        {slides.map((p) => (
          <Link key={p.id} to={`/products/${p.slug}`} className="hero-slide" data-tilt="3">
            <img src={p.image_url} alt={p.name} loading="lazy" />
          </Link>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((p, i) => (
            <button key={p.id} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`نمایش بنر ${p.name}`} />
          ))}
        </div>
      )}
    </section>
  )
}

export default function Home({ categories }) {
  const [latest, setLatest] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => setLatest(data.data))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <ErrorModal text={error} />

      {latest === null && !error && <div className="splash"><span className="spinner" /></div>}

      {latest && latest.length > 0 && (
        <Stagger as="section" className="launch-grid" aria-label="تازه‌ترین آثار">
          {latest.slice(0, 2).map((p) => <LaunchCard key={p.id} product={p} />)}
        </Stagger>
      )}

      <HeroSlider products={latest} />

      <CategoryWheel categories={categories} products={latest} />

      <div className="cat-tiles">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 60}>
            <Link to={`/products?category=${encodeURIComponent(c.slug)}`} className="cat-tile">
              <span className="cat-tile-media" data-tilt="9">
                {c.image_url
                  ? <img src={c.image_url} alt="" loading="lazy" />
                  : <Icon name={categoryIcon(c.slug)} size={72} />}
              </span>
              <span className="cat-tile-label">
                <strong>{c.name}</strong>
                <small dir="ltr">{CATEGORY_EN[c.slug] || c.slug}</small>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>

      <Marquee products={latest} />

      {latest && latest.length === 0 && (
        <div className="empty">
          <Icon name="box" size={44} />
          <p>هنوز اثری در فروشگاه ثبت نشده است.</p>
        </div>
      )}
    </>
  )
}
