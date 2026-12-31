import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const HERO_IMAGE = 'https://monaiefashion.ir/wp-content/uploads/2025/11/slider-01.webp'

function HomeSection({ kicker, title, children, more = true }) {
  return <section className="mn-section"><div className="mn-section-head"><div><span>{kicker}</span><h2>{title}</h2></div>{more && <Link to="/products">مشاهده همه <Icon name="arrow" size={16}/></Link>}</div>{children}</section>
}

function CategoryTile({ category, index }) {
  return <Link to={`/products?category=${category.slug}`} className={`mn-category mn-category-${index % 4}`}>
    <span className="mn-category-image">{category.image_url ? <img src={category.image_url} alt="" loading="lazy"/> : <span>{category.name.slice(0,1)}</span>}</span>
    <strong>{category.name}</strong>
    <small>مشاهده محصولات</small>
  </Link>
}

export default function Home({ categories = [] }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get('/products').then(({ data }) => setProducts(data.data || [])).catch(e => setError(errorMessage(e)))
  }, [])
  const latest = products?.slice(0,8) || []
  const popular = products?.slice(8,16) || products?.slice(0,8) || []
  return <div className="mn-home">
    <section className="mn-hero">
      <img src={HERO_IMAGE} alt="مجموعه منتخب فروشگاه" fetchPriority="high"/>
      <div className="mn-hero-content"><span>COLLECTION / 2026</span><h1>انتخابی برای<br/>سبک زندگی شما</h1><p>زیبایی در سادگی است؛ مجموعه‌ای از انتخاب‌های خاص و ماندگار.</p><Link to="/products">مشاهده کالکشن <Icon name="arrow" size={16}/></Link></div>
      <div className="mn-hero-side">BE YOUR BEST · HANDMADE WITH CARE</div>
    </section>

    <div className="mn-brand-note"><span></span><p>با افتخار، انتخابی باکیفیت و ماندگار</p><span></span></div>

    <section className="mn-shortcuts" aria-label="دسته‌بندی‌های اصلی">
      <Link to="/products?sort=created_at"><b>NEW IN</b><span>جدیدترین‌ها</span></Link>
      <Link to="/products"><b>COLLECTION</b><span>مجموعه محصولات</span></Link>
      {categories.slice(0,4).map((c,i) => <Link key={c.id} to={`/products?category=${c.slug}`}><b>{['CRAFT','DESIGN','STYLE','SELECT'][i]}</b><span>{c.name}</span></Link>)}
    </section>

    <HomeSection kicker="NEW ARRIVALS" title="جدیدترین محصولات">
      <div className="mn-product-grid">{products ? latest.map(p => <ProductCard key={p.id} product={p}/>) : !error && <ProductSkeletons count={8}/>}</div>
      {error && <ErrorModal text={error}/>}
    </HomeSection>

    <section className="mn-editorial">
      <div className="mn-editorial-image"><img src={HERO_IMAGE} alt="" loading="lazy"/></div>
      <div className="mn-editorial-copy"><span>THE ART OF CHOOSING</span><h2>جزئیاتی که<br/>تفاوت می‌سازند</h2><p>محصولات منتخب را با نگاهی دقیق به کیفیت، طراحی و زیبایی کشف کنید.</p><Link to="/products">کشف محصولات <Icon name="arrow" size={16}/></Link></div>
    </section>

    <HomeSection kicker="SHOP BY CATEGORY" title="دسته‌بندی محصولات" more={false}>
      <div className="mn-category-grid">{categories.slice(0,8).map((c,i) => <CategoryTile key={c.id} category={c} index={i}/>)}</div>
    </HomeSection>

    <HomeSection kicker="MOST LOVED" title="محبوب‌ترین محصولات">
      <div className="mn-product-grid">{products ? popular.map(p => <ProductCard key={p.id} product={p}/>) : !error && <ProductSkeletons count={8}/>}</div>
    </HomeSection>

    <section className="mn-wide-banner"><img src={HERO_IMAGE} alt="" loading="lazy"/><div><span>HANDMADE / TIMELESS</span><h2>زیبایی، انتخاب شماست.</h2><Link to="/products">همین حالا خرید کنید <Icon name="arrow" size={16}/></Link></div></section>
  </div>
}
