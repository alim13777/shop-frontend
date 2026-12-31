import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const shortcuts = [
  ['تازه‌ها', 'HANDMADE EDITIONS', '/products?sort=created_at'],
  ['مجموعه منتخب', 'CURATED COLLECTION', '/products?q=منتخب'],
  ['ظروف و سفال', 'POTTERY & CERAMICS', '/products?q=سفال'],
  ['هنرهای سنتی', 'TRADITIONAL ART', '/products?q=هنرهای سنتی'],
  ['بافت و منسوجات', 'TEXTILES', '/products?q=منسوجات'],
  ['هدیه و دکور', 'HOME & GIFTS', '/products?q=دکور'],
  ['پیشنهاد ویژه', 'SPECIAL OFFERS', '/products?q=تخفیف'],
  ['محبوب‌ترین آثار', 'BEST SELLERS', '/products?sort=popular'],
]

function LaunchCard({ product, label }) {
  return <Link to={product ? `/products/${product.slug}` : '/products?sort=created_at'} className="mn-launch-card">
    <span className="mn-launch-image">{product?.image_url && <img src={product.image_url} alt={product.name}/>}</span>
    <span className="mn-launch-meta"><small>{label}</small><strong>{product?.name || 'مشاهده آثار تازه'}</strong><em>تازه از کارگاه هنرمندان</em></span>
    <span className="mn-launch-timer">00 : 00 : 00</span>
  </Link>
}

export default function Home() {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api.get('/products', { params: { per_page: 8, sort: 'created_at' } })
      .then(({ data }) => setProducts(data.data || data))
      .catch(e => setError(errorMessage(e)))
  }, [])
  const hero = ''
  const firstTwo = products?.slice(0, 2) || []
  return <div className="mn-home-reference">
    <section className="mn-launch-row" aria-label="تازه‌ترین دست‌آفریده‌ها">
      <LaunchCard product={firstTwo[0]} label="NEW ARRIVAL"/>
      <LaunchCard product={firstTwo[1]} label="NEW ARRIVAL"/>
    </section>
    <Link to="/products" className="mn-reference-hero" aria-label="با افتخار تولید ملی">
      <div className="mn-craft-hero-art"><span>CRAFTED WITH CARE</span><strong>هنر دست،<br/>روایت اصالت</strong><small>آثاری با ریشه در فرهنگ و ذوق ایرانی</small></div>
      
    </Link>
    <nav className="mn-reference-shortcuts" aria-label="دسته‌بندی آثار هنری و صنایع دستی">
      {shortcuts.map(([fa,en,url]) => <Link to={url} key={en}><strong>{fa}</strong><span>{en}</span></Link>)}
    </nav>
    <Link to="/products" className="mn-best-banner">
      <div className="mn-craft-best-art"><span>MADE BY HAND</span><strong>زیبایی در جزئیات است</strong><small>هر اثر، داستانی از هنر و صبوری</small></div>
      
    </Link>
    {error && <ErrorModal text={error}/>}
  </div>
}
