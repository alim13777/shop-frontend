import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { AddToCart, Price, ProductImage } from '../components/ProductCard.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    setProduct(null)
    setError('')
    setQuantity(1)
    api
      .get(`/products/${encodeURIComponent(slug)}`)
      .then(({ data }) => setProduct(data))
      .catch((e) => setError(e.response?.status === 404 ? 'محصول پیدا نشد.' : errorMessage(e)))
  }, [slug])

  if (error) return <p className="alert error">{error}</p>
  if (!product) return <div className="splash"><span className="spinner" /></div>

  const inStock = product.stock > 0

  return (
    <>
      <nav className="crumbs">
        <Link to="/">خانه</Link> /
        <Link to={`/products?category=${product.category.slug}`}>{product.category.name}</Link> /
        <span>{product.name}</span>
      </nav>

      <div className="detail">
        <div className="detail-media"><ProductImage product={product} iconSize={140} /></div>

        <div className="detail-info">
          <h1>{product.name}</h1>
          <h4>معرفی</h4>
          <p className="detail-desc">{product.description}</p>
          <ul className="perks">
            <li><Icon name="shield" size={18} />کار دست هنرمند ایرانی با ضمانت اصالت</li>
            <li><Icon name="truck" size={18} />بسته‌بندی ایمن و ارسال به سراسر کشور</li>
          </ul>
        </div>

        <aside className="panel buy-box">
          <h4>فروشنده</h4>
          <div className="buy-line"><Icon name="store" size={20} />فروشگاه صنایع دستی</div>
          <div className="buy-line"><Icon name="shield" size={20} />ضمانت اصالت اثر</div>
          <div className={`buy-line stock ${inStock ? 'in' : 'out'}`}>
            <Icon name={inStock ? 'check' : 'box'} size={20} />
            {inStock ? `موجود در انبار (${product.stock.toLocaleString('fa-IR')} عدد)` : 'ناموجود'}
          </div>
          <div className="buy-price">
            <Price value={product.price} big />
          </div>
          {inStock && (
            <div className="buy-qty">
              <span className="muted small">تعداد</span>
              <div className="stepper">
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} disabled={quantity >= product.stock} aria-label="بیشتر">
                  <Icon name="plus" size={16} />
                </button>
                <span>{quantity.toLocaleString('fa-IR')}</span>
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label="کمتر">
                  <Icon name="minus" size={16} />
                </button>
              </div>
            </div>
          )}
          <AddToCart product={product} quantity={quantity} />
        </aside>
      </div>
    </>
  )
}
