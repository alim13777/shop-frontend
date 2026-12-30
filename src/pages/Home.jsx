import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import Reveal, { CountUp } from '../components/Reveal.jsx'

// [نامک دسته برای عکس، آیکون، عنوان، متن، نشانی، متن دکمه]
const SLIDES = [
  ['pottery', 'pottery', 'صنایع دستی اصیل ایرانی', 'مستقیم از کارگاه هنرمند تا خانه‌ی شما', '/products', 'مشاهده‌ی محصولات'],
  ['carpet', 'carpet', 'فرش و گلیم دست‌باف', 'بافت عشایر با پشم دست‌ریس و رنگ گیاهی', '/products?category=carpet', 'خرید فرش و گلیم'],
  ['metal', 'metal', 'مس و قلم‌زنی اصفهان', 'میناکاری، قلم‌زنی و ظروف مسی چکشی', '/products?category=metal', 'خرید آثار مسی'],
]

const CRAFTS = ['سفال لالجین', 'خاتم اصفهان', 'گلیم قشقایی', 'ترمه‌ی یزد', 'مس زنجان', 'پته‌ی کرمان', 'میناکاری', 'قلمکار', 'منبت', 'فرش ابریشم قم', 'سفال میبد', 'جاجیم اردبیل']

const STEPS = [
  ['search', 'انتخاب اثر', 'از میان آثار دست‌ساز هنرمندان سراسر ایران انتخاب کنید.'],
  ['box', 'بسته‌بندی ایمن', 'هر اثر با ضربه‌گیر و جعبه‌ی محکم بسته‌بندی می‌شود.'],
  ['truck', 'تحویل درِ خانه', 'سفارش به هر شهرستانی در ایران فرستاده می‌شود.'],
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
              <span className="slide-kicker">✦ هنر دست ایرانی ✦</span>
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

      {/* نوار روان نام هنرها؛ فهرست دو بار می‌آید تا حرکت بی‌وقفه باشد */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...CRAFTS, ...CRAFTS].map((name, i) => <span key={i}>{name}<i>✦</i></span>)}
        </div>
      </div>

      <ErrorModal text={error} />

      <Reveal as="h2" className="section-title">خرید بر اساس دسته‌بندی</Reveal>
      <div className="cat-grid">
        {categories.map((c, i) => (
          <Reveal key={c.id} delay={i * 90}>
            <Link to={`/products?category=${c.slug}`} className={`cat-card tone-${c.id % 5}`}>
              <span className="cat-circle">
                {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(c.slug)} size={56} />}
              </span>
              <strong>{c.name}</strong>
              <span>{c.products_count.toLocaleString('fa-IR')} کالا</span>
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal as="section" className="story">
        <div className="story-head">
          <span className="story-kicker">✦ از کارگاه تا خانه ✦</span>
          <h2>هر اثر، قصه‌ی دست‌های یک هنرمند</h2>
          <div className="stats">
            <div><strong><CountUp value={total} /></strong>اثر دست‌ساز</div>
            <div><strong><CountUp value={categories.length} /></strong>رشته‌ی هنری</div>
            <div><strong><CountUp value={31} /></strong>استان زیر پوشش ارسال</div>
          </div>
        </div>
        <div className="steps">
          {STEPS.map(([icon, title, text], i) => (
            <Reveal key={icon} className="step" delay={i * 140}>
              <span className="step-icon"><Icon name={icon} size={28} /></span>
              <strong>{title}</strong>
              <p>{text}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="box">
        <div className="box-head">
          <h2>تازه‌ترین آثار</h2>
          <Link to="/products" className="more">مشاهده‌ی همه <Icon name="chevron" size={16} /></Link>
        </div>
        <div className="grid">
          {latest ? latest.map((p, i) => <ProductCard key={p.id} product={p} index={i} />) : !error && <ProductSkeletons />}
        </div>
      </Reveal>
    </>
  )
}
