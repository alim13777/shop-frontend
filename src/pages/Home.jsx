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

function Slider({ products = [] }) {
  const items = products.slice(0, 5)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || items.length < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % items.length), 5000)
    return () => clearInterval(timer)
  }, [paused, items.length])

  const move = (step) => setIndex((i) => (i + step + items.length) % items.length)

  if (!items.length) {
    return (
      <section className="product-intro-slider empty">
        <div className="intro-copy">
          <span className="slide-kicker">✦ دست‌ساخته‌های ایران ✦</span>
          <h2>هر اثر، روایت یک هنر</h2>
          <p>برای دیدن تازه‌ترین ساخته‌های هنرمندان، به فروشگاه سر بزنید.</p>
          <Link to="/products" className="btn btn-lg btn-white">مشاهده‌ی محصولات <Icon name="arrow" size={18} /></Link>
        </div>
      </section>
    )
  }

  const product = items[index]
  return (
    <section className="product-intro-slider" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label="معرفی محصولات">
      <div className="intro-copy" key={product.id}>
        <span className="slide-kicker">✦ منتخب دست‌سازه‌ها ✦</span>
        <span className="intro-eyebrow">اثر شماره {String(index + 1).padStart(2, '0').toLocaleString('fa-IR')}</span>
        <h2>{product.name}</h2>
        <p>{product.category?.name || 'ساخته‌ی دست هنرمند ایرانی'}</p>
        <strong className="intro-price">{Number(product.price).toLocaleString('fa-IR')} <small>تومان</small></strong>
        <Link to={`/products/${product.slug}`} className="btn btn-lg btn-white">مشاهده‌ی محصول <Icon name="arrow" size={18} /></Link>
      </div>
      <Link to={`/products/${product.slug}`} className="intro-product-visual" aria-label={`مشاهده ${product.name}`}>
        {product.image_url ? <img src={product.image_url} alt={product.name} /> : <Icon name="image" size={88} />}
      </Link>
      {items.length > 1 && (
        <>
          <div className="intro-controls">
            <button onClick={() => move(1)} aria-label="محصول بعدی"><Icon name="chevron" /></button>
            <button onClick={() => move(-1)} aria-label="محصول قبلی"><Icon name="chevron" /></button>
          </div>
          <div className="intro-dots">
            {items.map((item, i) => <button key={item.id} className={i === index ? 'active' : ''} onClick={() => setIndex(i)} aria-label={`نمایش ${item.name}`} />)}
          </div>
          <span className="intro-count">{(index + 1).toLocaleString('fa-IR')} / {items.length.toLocaleString('fa-IR')}</span>
        </>
      )}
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
      <Slider products={latest || []} />

      <ErrorModal text={error} />

      <section className="home-categories" aria-labelledby="home-categories-title">
        <div className="home-categories-heading">
          <span>دنیای هنرهای دست‌ساز</span>
          <h2 id="home-categories-title">دسته‌بندی محصولات</h2>
        </div>
        <div className="home-category-strip">
          {categories.map((category, i) => {
            const categoryProduct = latest?.find((product) => (
              Number(product.category_id) === Number(category.id) ||
              Number(product.category?.id) === Number(category.id)
            ))
            const image = category.image_url || categoryProduct?.image_url
            return (
              <Link
                key={category.id}
                to={`/products?category=${encodeURIComponent(category.slug)}`}
                className="home-category-item"
              >
                <span className="home-category-image">
                  {image ? (
                    <img src={image} alt={category.name} loading={i < 4 ? 'eager' : 'lazy'} />
                  ) : (
                    <span className="home-category-fallback"><Icon name={categoryIcon(category.slug)} size={48} /></span>
                  )}
                  <span className="home-category-overlay" />
                </span>
                <strong>{category.name}</strong>
                <small>{Number(category.products_count || 0).toLocaleString('fa-IR')} محصول</small>
              </Link>
            )
          })}
        </div>
      </section>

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
