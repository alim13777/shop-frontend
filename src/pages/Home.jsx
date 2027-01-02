import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import Reveal, { Stagger } from '../components/Reveal.jsx'

const CATEGORY_EN = {
  pottery: 'Pottery',
  carpet: 'Carpet & Kilim',
  wood: 'Woodwork',
  metal: 'Metalwork',
  textile: 'Textiles',
}

// شمارش معکوس تا زمان تنظیم‌شده‌ی رونمایی
function LaunchCountdown({ target }) {
  const getLeft = () => Math.max(0, Math.floor((new Date(target).getTime() - Date.now()) / 1000))
  const [left, setLeft] = useState(getLeft)

  useEffect(() => {
    const timer = setInterval(() => setLeft(getLeft()), 1000)
    return () => clearInterval(timer)
  }, [target])

  if (left <= 0) return <span className="launch-now">اکنون رونمایی شد</span>

  const fmt = (n) => n.toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })
  const days = Math.floor(left / 86400)
  const h = Math.floor((left % 86400) / 3600)
  const m = Math.floor((left % 3600) / 60)
  const sec = left % 60

  return (
    <span className="launch-timer" dir="ltr" title="زمان باقی‌مانده تا رونمایی">
      {days > 0 && <><b>{fmt(days)}</b><i>روز</i></>}
      <b>{fmt(h)}</b><i>:</i><b>{fmt(m)}</b><i>:</i><b>{fmt(sec)}</b>
    </span>
  )
}

// بخش رونمایی فقط با انتخاب محصول از پنل مدیریت نمایش داده می‌شود.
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
          <span>زمان باقی‌مانده تا رونمایی</span>
          <LaunchCountdown target={product.launch_at} />
        </div>
      </div>
    </Link>
  )
}

// بنرهای بزرگ با نقطه‌های راهنما و تعویض خودکار، مانند اسلایدر صفحه‌ی اصلی مونایی
function HeroSlider({ products }) {
  const slides = (products || []).filter((p) => p.image_url).slice(0, 5)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000)
    return () => clearInterval(timer)
  }, [slides.length, paused])

  if (slides.length === 0) return null

  // فاصله از اسلاید فعال، از کوتاه‌ترین سمت؛ جهت ورود و خروج سه‌بعدی از همین می‌آید
  const offsetOf = (i) => {
    const d = (i - index + slides.length) % slides.length
    return d > slides.length / 2 ? d - slides.length : d
  }

  return (
    <section
      className="hero-slider"
      aria-label="بنرهای فروشگاه"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((p, i) => (
        <Link key={p.id} to={`/products/${p.slug}`} className={`hero-slide ${i === index ? 'active' : ''}`} style={{ '--o': offsetOf(i) }}>
          <img src={p.image_url} alt={p.name} />
        </Link>
      ))}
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
  const [launchProduct, setLaunchProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products').then(({ data }) => setLatest(data.data)).catch((e) => setError(errorMessage(e)))
    api.get('/launch-product').then(({ data }) => setLaunchProduct(data)).catch(() => setLaunchProduct(null))
  }, [])

  return (
    <>
      <ErrorModal text={error} />

      {latest === null && !error && <div className="splash"><span className="spinner" /></div>}

      {launchProduct && (
        <Stagger as="section" className="launch-grid" aria-label="رونمایی محصول جدید">
          <LaunchCard product={launchProduct} />
        </Stagger>
      )}

      <HeroSlider products={latest} />

      <h1 className="pride-band">با افتخار، دست‌ساخته‌ی هنرمندان ایرانی</h1>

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

      {latest && latest.length === 0 && (
        <div className="empty">
          <Icon name="box" size={44} />
          <p>هنوز اثری در فروشگاه ثبت نشده است.</p>
        </div>
      )}
    </>
  )
}
