import { useEffect, useMemo, useState } from 'react'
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

function LaunchCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="ava-launch-card">
      <div className="ava-launch-image">
        {product.image_url
          ? <img src={product.image_url} alt={product.name} />
          : <Icon name={categoryIcon(product.category?.slug)} size={72} />}
      </div>
      <div className="ava-launch-copy">
        <span className="ava-eyebrow">به‌زودی در آوا</span>
        <strong>{product.name}</strong>
        <span className="ava-launch-time-label">زمان باقی‌مانده تا رونمایی</span>
        <LaunchCountdown target={product.launch_at} />
      </div>
      <span className="ava-launch-mark" aria-hidden="true">✳</span>
    </Link>
  )
}

function GalleryHero({ products, categories }) {
  const artworks = (products || []).filter((product) => product.image_url).slice(0, 3)
  const lead = artworks[0]
  const second = artworks[1]
  const third = artworks[2]
  const fallbackCategory = categories.find((category) => category.image_url)

  return (
    <section className="ava-gallery-hero" aria-labelledby="ava-gallery-title">
      <div className="ava-gallery-copy">
        <span className="ava-eyebrow"><i /> گالری دست‌ساخته‌های ایرانی</span>
        <h1 id="ava-gallery-title">هنر، در جزئیات زندگی</h1>
        <p>با افتخار، دست‌ساخته‌ی هنرمندان ایرانی</p>
        <div className="ava-gallery-actions">
          <Link className="ava-primary-link" to="/products">مشاهده‌ی آثار <Icon name="arrow-left" size={18} /></Link>
          <span className="ava-gallery-note">هر اثر، روایت یک هنر</span>
        </div>
      </div>

      <div className="ava-gallery-stage" aria-label="گزیده‌ای از آثار فروشگاه">
        <span className="ava-stage-orbit ava-stage-orbit-one" aria-hidden="true" />
        <span className="ava-stage-orbit ava-stage-orbit-two" aria-hidden="true" />
        <div className="ava-artwork-main">
          {lead ? (
            <Link to={`/products/${lead.slug}`} aria-label={lead.name}>
              <img src={lead.image_url} alt={lead.name} fetchPriority="high" />
              <span className="ava-artwork-caption"><small>اثر منتخب</small><strong>{lead.name}</strong></span>
            </Link>
          ) : fallbackCategory ? (
            <img src={fallbackCategory.image_url} alt={fallbackCategory.name} />
          ) : <div className="ava-artwork-placeholder"><Icon name="flower" size={76} /></div>}
        </div>
        {second && (
          <Link className="ava-artwork-float ava-artwork-float-one" to={`/products/${second.slug}`} aria-label={second.name}>
            <img src={second.image_url} alt={second.name} />
          </Link>
        )}
        {third && (
          <Link className="ava-artwork-float ava-artwork-float-two" to={`/products/${third.slug}`} aria-label={third.name}>
            <img src={third.image_url} alt={third.name} />
          </Link>
        )}
        <span className="ava-stage-seal" aria-hidden="true">آوا</span>
      </div>
      <div className="ava-hero-index"><span>۰۱</span><i /><span>گالری آوا</span></div>
    </section>
  )
}

function SectionHeading({ eyebrow, title, to = '/products', linkText = 'مشاهده‌ی همه' }) {
  return (
    <div className="ava-section-heading">
      <div>
        <span className="ava-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      <Link to={to} className="ava-section-link">{linkText}<Icon name="arrow-left" size={17} /></Link>
    </div>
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

  const visibleProducts = useMemo(() => (latest || []).slice(0, 8), [latest])

  return (
    <div className="ava-gallery-home">
      <ErrorModal text={error} />
      {latest === null && !error && <div className="splash"><span className="spinner" /></div>}

      <GalleryHero products={latest || []} categories={categories} />

      {launchProduct && (
        <Reveal as="section" className="ava-launch-section" aria-label="رونمایی محصول جدید">
          <LaunchCard product={launchProduct} />
        </Reveal>
      )}

      {categories.length > 0 && (
        <section className="ava-gallery-section ava-categories-section" aria-labelledby="ava-categories-title">
          <SectionHeading eyebrow="دسته‌بندی آثار" title="از میان هنرها انتخاب کنید" to="/products" linkText="همه‌ی دسته‌ها" />
          <Stagger className="ava-category-gallery">
            {categories.map((category, index) => (
              <Link key={category.id} to={`/products?category=${encodeURIComponent(category.slug)}`} className={`ava-category-art ava-category-art-${index % 4}`}>
                <span className="ava-category-image">
                  {category.image_url
                    ? <img src={category.image_url} alt="" loading="lazy" />
                    : <Icon name={categoryIcon(category.slug)} size={54} />}
                </span>
                <span className="ava-category-name">{category.name}</span>
                <span className="ava-category-number">{String(index + 1).padStart(2, '0')}</span>
              </Link>
            ))}
          </Stagger>
        </section>
      )}

      {visibleProducts.length > 0 && (
        <section className="ava-gallery-section ava-products-section" aria-labelledby="ava-products-title">
          <SectionHeading eyebrow="انتخاب‌های آوا" title="آثاری برای ماندن" />
          <Stagger className="ava-product-gallery">
            {visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
          </Stagger>
        </section>
      )}

      {latest && latest.length === 0 && (
        <div className="empty">
          <Icon name="box" size={44} />
          <p>هنوز اثری در فروشگاه ثبت نشده است.</p>
        </div>
      )}

      <section className="ava-gallery-manifesto" aria-label="درباره‌ی آوا">
        <span className="ava-manifesto-flower" aria-hidden="true">✳</span>
        <p>هر اثر، روایت یک هنر</p>
        <span>فروشگاه آوا — دست‌ساخته‌ی هنرمندان ایرانی</span>
      </section>
    </div>
  )
}
