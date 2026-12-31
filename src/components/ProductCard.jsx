import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api.js'
import { useShop } from '../store.jsx'
import Icon, { categoryIcon } from './Icons.jsx'

export function Price({ value, big = false }) {
  return (
    <span className={`price ${big ? 'big' : ''}`}>
      {Number(value).toLocaleString('fa-IR')} <small>تومان</small>
    </span>
  )
}

export function ProductImage({ product, iconSize = 72 }) {
  if (product.image_url) {
    return <img className="product-img photo" src={product.image_url} alt={product.name} loading="lazy" />
  }
  return (
    <div className={`product-img tile tone-${(product.category_id || 0) % 5}`}>
      <Icon name={categoryIcon(product.category?.slug)} size={iconSize} />
    </div>
  )
}

export function AddToCart({ product, quantity = 1, compact = false }) {
  const { user, addToCart, toast } = useShop()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const soldOut = product.stock < 1

  const add = async () => {
    if (!user) return navigate('/login', { state: { from: `/products/${product.slug}` } })
    setBusy(true)
    try {
      await addToCart(product.id, quantity)
      toast(`«${product.name}» به سبد اضافه شد`)
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (compact) {
    return (
      <button className="icon-btn primary" onClick={add} disabled={busy || soldOut} aria-label={soldOut ? 'ناموجود' : 'افزودن به سبد خرید'}>
        <Icon name="plus" />
      </button>
    )
  }

  return (
    <button className="btn btn-lg" onClick={add} disabled={busy || soldOut}>
      <Icon name="cart" />
      {busy ? 'در حال افزودن…' : soldOut ? 'ناموجود' : 'افزودن به سبد خرید'}
    </button>
  )
}

export default function ProductCard({ product }) {
  const soldOut = product.stock < 1
  return (
    <article className={`product-card ${soldOut ? 'sold-out' : ''}`}>
      <Link to={`/products/${product.slug}`} className="product-media" aria-label={`مشاهده ${product.name}`}>
        <ProductImage product={product} />
        {soldOut && <span className="tag tag-dark">ناموجود</span>}
      </Link>
      <div className="product-body">
        <Link to={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <span className={`stock-note ${!soldOut && product.stock <= 5 ? 'low-stock' : ''}`}>
          {soldOut ? 'در حال حاضر موجود نیست' : product.stock <= 5 ? `تنها ${product.stock.toLocaleString('fa-IR')} عدد باقی مانده` : 'آماده ارسال'}
        </span>
        <div className="product-foot">
          <Price value={product.price} />
          <AddToCart product={product} compact />
        </div>
        <Link to={`/products/${product.slug}`} className="product-detail-link">
          مشاهده جزئیات <Icon name="arrow" size={15} />
        </Link>
      </div>
    </article>
  )
}

export function ProductSkeletons({ count = 8 }) {
  return Array.from({ length: count }, (_, i) => <div key={i} className="product-card skeleton" />)
}
