import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import ProductCard, { ProductImage, ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

function SectionHeading({ eyebrow, title, to='/products' }) {
  return <div className="mn-section-heading"><div><span>{eyebrow}</span><h2>{title}</h2></div><Link to={to}>مشاهده همه <Icon name="arrow" size={16}/></Link></div>
}
function CategoryCard({ category, index }) {
  return <Link to={`/products?category=${category.slug}`} className={`mn-category mn-category-${index%4}`}>
    <span className="mn-category-image">{category.image_url ? <img src={category.image_url} alt="" loading="lazy"/> : <b>{category.name?.slice(0,1)}</b>}</span>
    <span className="mn-category-copy"><strong>{category.name}</strong><small>{Number(category.products_count||0).toLocaleString('fa-IR')} محصول</small></span>
    <Icon name="arrow" size={17} className="mn-category-arrow"/>
  </Link>
}
function FeatureTile({ category, title, kicker, index }) {
  if (!category) return null
  return <Link to={`/products?category=${category.slug}`} className={`mn-feature mn-feature-${index}`}>
    {category.image_url && <img src={category.image_url} alt="" loading="lazy"/>}
    <span className="mn-feature-overlay"/>
    <span className="mn-feature-label"><small>{kicker}</small><strong>{title || category.name}</strong><i>مشاهده مجموعه <Icon name="arrow" size={15}/></i></span>
  </Link>
}
export default function Home({ categories=[] }) {
  const [products,setProducts]=useState(null)
  const [error,setError]=useState('')
  useEffect(()=>{api.get('/products').then(({data})=>setProducts(data.data||[])).catch(e=>setError(errorMessage(e)))},[])
  const pictured=useMemo(()=>categories.filter(c=>c.image_url),[categories])
  const heroImage='https://monaiefashion.ir/wp-content/uploads/2025/11/slider-01.webp'
  const productHeroImage=pictured[0]?.image_url || products?.find(p=>p.image_url)?.image_url
  const featured=products?.slice(0,8)||[]
  const categoryTiles=categories.slice(0,8)
  const featureTiles=[pictured[1],pictured[2],pictured[3]].filter(Boolean)
  return <div className="mn-home">
    <div className="mn-announcement"><span>با افتخار، انتخابی برای شما</span><i>✦</i><span>جدیدترین محصولات را کشف کنید</span></div>
    <section className="mn-new-drop" aria-label="محصولات جدید">
      {products?.slice(0,2).map((p,i)=><Link to={`/products/${p.slug}`} className="mn-new-drop-item" key={p.id}><span className="mn-new-drop-image"><ProductImage product={p} iconSize={28}/></span><span><small>{i===0?"NEW ARRIVAL":"JUST DROPPED"}</small><strong>{p.name}</strong><em>مشاهده محصول <Icon name="arrow" size={13}/></em></span></Link>)}
    </section>
    <section className="mn-hero">
      {heroImage && <img className="mn-hero-image" src={heroImage} alt="" fetchPriority="high"/>}
      <div className="mn-hero-shade"/>
      <div className="mn-hero-content">
        <span className="mn-hero-kicker">NEW SEASON · NEW COLLECTION</span>
        <h1>Be Your Best</h1>
        <p>استایل شخصی خودتان را پیدا کنید؛ از میان مجموعه‌ای از انتخاب‌های تازه و خاص.</p>
        <Link to="/products" className="mn-hero-cta">مشاهده کالکشن <Icon name="arrow" size={17}/></Link>
      </div>
      <span className="mn-hero-caption">MONAIE / FASHION</span>
    </section>

    <section className="mn-shortcuts">
      <Link to="/products?sort=created_at"><b>NEW IN</b><span>جدید</span></Link>
      <Link to="/products?q=limited"><b>LIMITED COLLECTION</b><span>لیمیتد کالکشن</span></Link>
      <Link to="/products"><b>CLOTHING</b><span>پوشاک</span></Link>
      <Link to="/products"><b>SHOES & BAGS</b><span>کیف و کفش</span></Link>
      <Link to="/products"><b>SPORTS</b><span>ورزشی</span></Link>
      <Link to="/products"><b>ACCESSORIES</b><span>اکسسوری</span></Link>
    </section>

    <section className="mn-section">
      <SectionHeading eyebrow="DISCOVER YOUR STYLE" title="دسته‌بندی محصولات"/>
      <div className="mn-category-grid">{categoryTiles.map((c,i)=><CategoryCard key={c.id} category={c} index={i}/>)}</div>
    </section>

    {featureTiles.length>0 && <section className="mn-feature-grid">{featureTiles.map((c,i)=><FeatureTile key={c.id} category={c} title={c.name} kicker={['LIMITED EDITION','NEW COLLECTION','YOUR DAILY STYLE'][i]} index={i}/>)}</section>}

    <section className="mn-editorial">
      <div className="mn-editorial-image">{productHeroImage && <img src={productHeroImage} alt="" loading="lazy"/>}</div>
      <div className="mn-editorial-copy"><span>BE YOUR BEST</span><h2>استایل تو،<br/>امضای توست.</h2><p>در میان انتخاب‌های متنوع، چیزی را پیدا کن که با شخصیت و حال‌وهوای تو هماهنگ است.</p><Link to="/products">کشف محصولات <Icon name="arrow" size={16}/></Link></div>
    </section>

    <section className="mn-section">
      <SectionHeading eyebrow="JUST ARRIVED" title="جدیدترین محصولات"/>
      <div className="mn-product-grid">{products?featured.map((p,i)=><ProductCard key={p.id} product={p} index={i}/>):!error&&<ProductSkeletons count={8}/>}</div>
      {error&&<ErrorModal text={error}/>}
    </section>

    <section className="mn-outlet">
      <div><span>OUTLET / SPECIAL SELECTION</span><h2>انتخاب‌های خاص<br/>با قیمت‌های جذاب</h2><p>محصولات منتخب فروشگاه را ببینید و انتخاب خود را کامل کنید.</p><Link to="/products?q=outlet">مشاهده اوت‌لت <Icon name="arrow" size={16}/></Link></div>
      {productHeroImage&&<img src={productHeroImage} alt="" loading="lazy"/>}
    </section>

    <section className="mn-section">
      <SectionHeading eyebrow="BEST SELLERS" title="محصولات منتخب"/>
      <div className="mn-product-grid">{products?products.slice(0,4).map((p,i)=><ProductCard key={p.id} product={p} index={i}/>):!error&&<ProductSkeletons count={4}/>}</div>
    </section>

    <section className="mn-values">
      <div><Icon name="truck" size={25}/><strong>ارسال به سراسر کشور</strong><small>تحویل سفارش در مقصد</small></div>
      <div><Icon name="wallet" size={25}/><strong>پرداخت امن</strong><small>پرداخت آنلاین مطمئن</small></div>
      <div><Icon name="headset" size={25}/><strong>پشتیبانی</strong><small>همراه شما در خرید</small></div>
      <div><Icon name="shield" size={25}/><strong>خرید مطمئن</strong><small>تجربه خرید آسان</small></div>
    </section>
  </div>
}
