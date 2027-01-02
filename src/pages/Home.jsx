import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon, { categoryIcon } from '../components/Icons.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import Reveal, { Stagger } from '../components/Reveal.jsx'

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

// رونمایی فقط زمانی نمایش داده می‌شود که از پنل مدیریت محصولی انتخاب شده باشد.
function LaunchCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="launch-card">
      <div className="launch-media">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} />
          : <Icon name={categoryIcon(product.category?.slug)} size={96} />}
      </div>
      <div className="launch-side">
        <div className="launch-eyebrow">به‌زودی در آوا</div>
        <div className="launch-name">{product.name}</div>
        <div className="launch-bar">
          <span>زمان باقی‌مانده تا رونمایی</span>
          <LaunchCountdown target={product.launch_at} />
        </div>
      </div>
    </Link>
  )
}

function SectionHeading({ eyebrow, title, description, to = '/products', linkText = 'مشاهده همه' }) {
  return (
    <div className="home-section-heading">
      <div>
        {eyebrow && <span className="home-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      <Link to={to} className="home-text-link">{linkText}<Icon name="arrow-left" size={17} /></Link>
    </div>
  )
}

function HomeHero({ product, companions }) {
  return (
    <section className="home-hero" aria-label="معرفی فروشگاه آوا">
      <div className="home-hero-copy">
        <span className="home-eyebrow"><span /> روایت هنر، در خانه‌ی شما</span>
        <h1>زیباییِ دست‌ساز،<br /><em>ماندگارتر از زمان</em></h1>
        <p>هر اثر، ردّی از ذوق و دستان هنرمندی‌ست که با عشق آفریده؛ مجموعه‌ای از هنر اصیل ایرانی را کشف کنید.</p>
        <div className="home-hero-actions">
          <Link to="/products" className="home-primary-cta">گشت‌وگذار در فروشگاه<Icon name="arrow-left" size={18} /></Link>
          <span className="home-hero-note"><Icon name="sparkles" size={17} /> انتخاب‌هایی با اصالت و هویت</span>
        </div>
        <div className="home-hero-stats">
          <div><strong>هنر ایرانی</strong><span>با روایت هنرمندان</span></div>
          <div><strong>انتخاب خاص</strong><span>برای لحظه‌های ماندگار</span></div>
        </div>
      </div>
      <div className="home-hero-art">
        <div className="home-hero-main-image">
          {product?.image_url
            ? <img src={product.image_url} alt={product.name} />
            : <div className="home-hero-placeholder"><Icon name="flower-2" size={86} /></div>}
          {product && <Link to={`/products/${product.slug}`} className="home-hero-product"><span>پیشنهاد آوا</span><strong>{product.name}</strong><Icon name="arrow-left" size={18} /></Link>}
        </div>
        {companions[0]?.image_url && <Link to={`/products/${companions[0].slug}`} className="home-float-image home-float-one"><img src={companions[0].image_url} alt={companions[0].name} /></Link>}
        {companions[1]?.image_url && <Link to={`/products/${companions[1].slug}`} className="home-float-image home-float-two"><img src={companions[1].image_url} alt={companions[1].name} /></Link>}
        <span className="home-art-stamp">ساخته‌شده<br />با عشق</span>
      </div>
    </section>
  )
}

export default function Home({ categories }) {
  const [latest, setLatest] = useState(null)
  const [launchProduct, setLaunchProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products').then(({ data }) => setLatest(Array.isArray(data.data) ? data.data : [])).catch((e) => setError(errorMessage(e)))
    api.get('/launch-product').then(({ data }) => setLaunchProduct(data)).catch(() => setLaunchProduct(null))
  }, [])

  const featured = latest?.slice(0, 8) || []
  const heroProduct = latest?.find((p) => p.image_url) || latest?.[0]
  const companions = latest?.filter((p) => p.id !== heroProduct?.id && p.image_url).slice(0, 2) || []

  return (
    <>
      <ErrorModal text={error} />
      {latest === null && !error && <div className="splash"><span className="spinner" /></div>}

      {latest !== null && <HomeHero product={heroProduct} companions={companions} />}

      {launchProduct && (
        <Stagger as="section" className="launch-grid home-launch" aria-label="رونمایی محصول جدید">
          <LaunchCard product={launchProduct} />
        </Stagger>
      )}

      <section className="home-categories">
        <SectionHeading eyebrow="دسته‌بندی‌های آوا" title="هنر را از کجا آغاز می‌کنید؟" description="از میان شاخه‌های گوناگون هنر دست، مسیر مورد علاقه‌تان را پیدا کنید." linkText="همه دسته‌ها" />
        <div className="cat-tiles">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 55}>
              <Link to={`/products?category=${encodeURIComponent(c.slug)}`} className="cat-tile">
                <span className="cat-tile-media">
                  {c.image_url ? <img src={c.image_url} alt="" loading="lazy" /> : <Icon name={categoryIcon(c.slug)} size={72} />}
                  <span className="cat-tile-arrow"><Icon name="arrow-up-left" size={18} /></span>
                </span>
                <span className="cat-tile-label"><strong>{c.name}</strong><small>{Number(c.products_count || 0).toLocaleString('fa-IR')} اثر</small></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section className="home-products">
          <SectionHeading eyebrow="تازه‌های گالری" title="تازه‌رسیده‌های آوا" description="آثاری تازه برای کسانی که جزئیات را دوست دارند." />
          <Stagger className="grid home-product-grid">
            {featured.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
          </Stagger>
        </section>
      )}

      <section className="home-story">
        <div className="home-story-mark"><Icon name="flower-2" size={42} /></div>
        <div><span className="home-eyebrow">فراتر از یک خرید</span><h2>هر اثر، قصه‌ای برای گفتن دارد.</h2><p>با انتخاب دست‌ساخته‌های ایرانی، بخشی از هنر، فرهنگ و خلاقیت هنرمندان این سرزمین را به زندگی روزمره دعوت می‌کنید.</p></div>
        <Link to="/products" className="home-story-link">کشف آثار آوا<Icon name="arrow-left" size={18} /></Link>
      </section>

      {latest?.length === 0 && <div className="empty"><Icon name="box" size={44} /><p>هنوز اثری در فروشگاه ثبت نشده است.</p></div>}
    </>
  )
}
