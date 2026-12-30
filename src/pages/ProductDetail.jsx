import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage, toman } from '../api.js'
import { AddToCart, ProductImage } from '../components/ProductCard.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    setProduct(null)
    setError('')
    api
      .get(`/products/${encodeURIComponent(slug)}`)
      .then(({ data }) => setProduct(data))
      .catch((e) => setError(e.response?.status === 404 ? 'محصول پیدا نشد.' : errorMessage(e)))
  }, [slug])

  if (error) return <p className="center error">{error}</p>
  if (!product) return <p className="center muted">در حال بارگذاری…</p>

  return (
    <div className="card detail">
      <ProductImage product={product} />
      <div className="detail-body">
        <Link to={`/products?category=${product.category.slug}`} className="muted">
          {product.category.name}
        </Link>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <strong className="price big">{toman(product.price)}</strong>
        <p className={product.stock > 0 ? 'success' : 'error'}>
          {product.stock > 0 ? `موجود در انبار (${product.stock.toLocaleString('fa-IR')} عدد)` : 'ناموجود'}
        </p>
        {product.stock > 0 && (
          <label className="qty">
            تعداد
            <input
              type="number"
              min="1"
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
            />
          </label>
        )}
        <AddToCart product={product} quantity={quantity} />
      </div>
    </div>
  )
}
