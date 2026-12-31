import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'

const shortcuts = [
  ['جدید', 'NEW IN', '/products?sort=created_at'],
  ['لیمیتد کالکشن', 'LIMITED COLLECTION', '/products?q=limited'],
  ['پوشاک', 'CLOTHING', '/products?q=پوشاک'],
  ['کیف و کفش', 'SHOES & BAGS', '/products?q=کیف'],
  ['ورزشی', 'SPORTS', '/products?q=ورزشی'],
  ['اکسسوری', 'ACCESSORIES', '/products?q=اکسسوری'],
  ['اوت‌لت', 'OUTLET', '/products?q=outlet'],
  ['پرفروش‌ترین', 'BEST SELLER', '/products?sort=popular'],
]

function LaunchCard({ product, label }) {
  return <Link to={product ? `/products/${product.slug}` : '/products?sort=created_at'} className="mn-launch-card">
    <span className="mn-launch-image">{product?.image_url && <img src={product.image_url} alt={product.name}/>}</span>
    <span className="mn-launch-meta"><small>{label}</small><strong>{product?.name || 'مشاهده محصولات جدید'}</strong><em>رونمایی محصول جدید</em></span>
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
  const hero = 'https://monaiefashion.ir/wp-content/uploads/2025/11/slider-01.webp'
  const firstTwo = products?.slice(0, 2) || []
  return <div className="mn-home-reference">
    <section className="mn-launch-row" aria-label="رونمایی محصولات جدید">
      <LaunchCard product={firstTwo[0]} label="NEW ARRIVAL"/>
      <LaunchCard product={firstTwo[1]} label="NEW ARRIVAL"/>
    </section>
    <Link to="/products" className="mn-reference-hero" aria-label="با افتخار تولید ملی">
      <img src={hero} alt="مونایی فشن؛ با افتخار تولید ملی"/>
      <span>با افتخار تولید ملی</span>
    </Link>
    <nav className="mn-reference-shortcuts" aria-label="دسته‌بندی‌های اصلی">
      {shortcuts.map(([fa,en,url]) => <Link to={url} key={en}><strong>{fa}</strong><span>{en}</span></Link>)}
    </nav>
    <Link to="/products" className="mn-best-banner">
      <img src={hero} alt="Be Your Best"/>
      <span>Be Your Best</span>
    </Link>
    {error && <ErrorModal text={error}/>}
  </div>
}
