import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

// [نامک دسته برای عکس، آیکون، عنوان، متن، نشانی، متن دکمه]
const SLIDES = [
  ['pottery', 'pottery', 'صنایع دستی اصیل ایرانی', 'مستقیم از کارگاه هنرمند تا خانه‌ی شما', '/products', 'مشاهده‌ی محصولات'],
  ['carpet', 'carpet', 'فرش و گلیم دست‌باف', 'بافت عشایر با پشم دست‌ریس و رنگ گیاهی', '/products?category=carpet', 'خرید فرش و گلیم'],
  ['metal', 'metal', 'مس و قلم‌زنی اصفهان', 'میناکاری، قلم‌زنی و ظروف مسی چکشی', '/products?category=metal', 'خرید آثار مسی'],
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
    <section className="slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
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
      <div className="dots">
        {SLIDES.map(([slug], i) => (
          <button key={slug} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`اسلاید ${i + 1}`} />
        ))}
      </div>
    </section>
  )
}

export default function Home({ categories }) {
  const [latest, setLatest] = useState(null)
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/products')
      .then(({ data }) => {
        setLatest(data.data)
        setTotal(data.total)
      })
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <Slider categories={categories} />

      <ErrorModal text={error} />

      <h2 className="section-title">خرید بر اساس دسته‌بندی</h2>
      <div className="cat-grid">
        {categories.map((c, i) => (
<Link to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 5}`}>
              <span className="cat-circle">
                {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(c.slug)} size={56} />}
              </span>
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
          {latest ? latest.map((p, i) => <ProductCard key={p.id} product={p} index={i} />) : !error && <ProductSkeletons />}
        </div>
      </section>
    </>
  )
}
