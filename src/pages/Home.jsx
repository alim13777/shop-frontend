import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const SLIDES = [
  ['pottery', 'pottery', 'صنایع دستی اصیل ایرانی', 'مستقیم از کارگاه هنرمند تا خانه‌ی شما', '/products', 'مشاهده‌ی محصولات'],
  ['carpet', 'carpet', 'فرش و گلیم دست‌باف', 'بافت عشایر با پشم دست‌ریس و رنگ گیاهی', '/products?category=carpet', 'خرید فرش و گلیم'],
  ['metal', 'metal', 'مس و قلم‌زنی اصفهان', 'میناکاری، قلم‌زنی و ظروف مسی چکشی', '/products?category=metal', 'خرید آثار مسی'],
]

const TRUST_POINTS = [
  ['shield', 'ضمانت اصالت اثر', 'آثار دست‌ساز هنرمندان ایرانی'],
  ['truck', 'ارسال به سراسر کشور', 'بسته‌بندی ایمن سفارش‌ها'],
  ['wallet', 'پرداخت امن', 'پرداخت اینترنتی سفارش'],
]

function Slider({ categories }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5500)
    return () => clearInterval(timer)
  }, [paused])

  return (
    <section className="slider" aria-label="پیشنهادهای فروشگاه" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SLIDES.map(([slug, icon, title, text, to, cta], i) => {
        const photo = categories.find((c) => c.slug === slug)?.image_url
        return (
          <div key={slug} className={`slide s${i} ${i === index ? 'active' : ''}`} aria-hidden={i !== index}>
            <div className="slide-text">
              <h2>{title}</h2>
              <p>{text}</p>
              <Link to={to} className="btn btn-lg btn-white" tabIndex={i === index ? 0 : -1}>
                {cta} <Icon name="arrow" size={18} />
              </Link>
            </div>
            <span className="slide-art">
              {photo ? <img src={photo} alt="" /> : <Icon name={icon} />}
            </span>
          </div>
        )
      })}
      <div className="dots" aria-label="انتخاب اسلاید">
        {SLIDES.map(([slug], i) => (
          <button key={slug} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`اسلاید ${i + 1}`} aria-pressed={i === index} />
        ))}
      </div>
    </section>
  )
}

function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="مزیت‌های خرید">
      {TRUST_POINTS.map(([icon, title, detail]) => (
        <div className="trust-point" key={icon}>
          <span className="trust-icon"><Icon name={icon} size={21} /></span>
          <span><strong>{title}</strong><small>{detail}</small></span>
        </div>
      ))}
    </section>
  )
}

export default function Home({ categories }) {
  const [latest, setLatest] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setLatest(data.data))
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <Slider categories={categories} />
      <TrustStrip />
      <ErrorModal text={error} />

      <section className="home-section" aria-labelledby="category-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">انتخاب ساده‌تر</span>
            <h2 id="category-heading">خرید بر اساس دسته‌بندی</h2>
          </div>
          <Link to="/products" className="section-link">همه محصولات <Icon name="chevron" size={16} /></Link>
        </div>
        <div className="cat-grid">
          {categories.map((c) => (
            <Link key={c.id} to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 5}`}>
              <span className="cat-circle">
                {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(c.slug)} size={48} />}
              </span>
              <strong>{c.name}</strong>
              <span>{c.products_count.toLocaleString('fa-IR')} کالا</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="latest-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">تازه به فروشگاه اضافه شده</span>
            <h2 id="latest-heading">تازه‌ترین آثار</h2>
          </div>
          <Link to="/products" className="section-link">مشاهده همه محصولات <Icon name="chevron" size={16} /></Link>
        </div>
        <div className="grid">
          {latest ? latest.map((p) => <ProductCard key={p.id} product={p} />) : !error && <ProductSkeletons />}
        </div>
      </section>
    </>
  )
}
