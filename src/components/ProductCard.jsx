import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { errorMessage, toman } from '../api.js'
import { useShop } from '../store.jsx'

export function ProductImage({ product }) {
  return product.image_url ? (
    <img className="product-img" src={product.image_url} alt={product.name} />
  ) : (
    <div className="product-img placeholder">{product.name.slice(0, 1)}</div>
  )
}

// دکمه‌ی افزودن به سبد؛ کاربر مهمان را به صفحه‌ی ورود می‌فرستد.
export function AddToCart({ product, quantity = 1 }) {
  const { user, addToCart } = useShop()
  const navigate = useNavigate()
  const [state, setState] = useState({ busy: false, note: '', error: false })

  if (product.stock < 1) return <button className="btn" disabled>ناموجود</button>

  const add = async () => {
    if (!user) return navigate('/login', { state: { from: `/products/${product.slug}` } })
    setState({ busy: true, note: '', error: false })
    try {
      await addToCart(product.id, quantity)
      setState({ busy: false, note: 'به سبد اضافه شد', error: false })
    } catch (e) {
      setState({ busy: false, note: errorMessage(e), error: true })
    }
  }

  return (
    <div>
      <button className="btn" onClick={add} disabled={state.busy}>افزودن به سبد</button>
      {state.note && <p className={state.error ? 'error small' : 'success small'}>{state.note}</p>}
    </div>
  )
}

export default function ProductCard({ product }) {
  return (
    <article className="card product-card">
      <Link to={`/products/${product.slug}`}>
        <ProductImage product={product} />
      </Link>
      <div className="product-body">
        <span className="muted small">{product.category?.name}</span>
        <Link to={`/products/${product.slug}`} className="product-name">{product.name}</Link>
        <strong className="price">{toman(product.price)}</strong>
        <AddToCart product={product} />
      </div>
    </article>
  )
}
