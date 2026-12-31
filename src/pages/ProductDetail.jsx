import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { AddToCart, Price, ProductImage } from '../components/ProductCard.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import { Stagger } from '../components/Reveal.jsx'
import Lightbox from '../components/Lightbox.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [photo, setPhoto] = useState(0) // شماره‌ی عکسی که الان نمایش داده می‌شود
  const [lightbox, setLightbox] = useState(false)

  useEffect(() => {
    setProduct(null)
    setError('')
    setQuantity(1)
    setPhoto(0)
    setLightbox(false)
    api
      .get(`/products/${encodeURIComponent(slug)}`)
      .then(({ data }) => setProduct(data))
      .catch((e) => setError(e.response?.status === 404 ? 'محصول پیدا نشد.' : errorMessage(e)))
  }, [slug])

  if (error) {
    return (
      <div className="empty">
        <ErrorModal text={error} />
        <p className="muted">این محصول در دسترس نیست.</p>
        <Link className="btn" to="/products">همه‌ی محصولات</Link>
      </div>
    )
  }
  if (!product) return <div className="splash"><span className="spinner" /></div>

  const inStock = product.stock > 0
  // عکس اصلی و بعد عکس‌های بیشتر
  const gallery = [product.image_url, ...(product.images || []).map((i) => i.url)].filter(Boolean)

  return (
    <>
      <nav className="crumbs">
        <Link to="/">خانه</Link> /
        <Link to={`/products?category=${product.category.slug}`}>{product.category.name}</Link> /
        <span>{product.name}</span>
      </nav>

      <div className="detail">
        <div className="detail-media">
          {gallery.length > 0 ? (
            <>
              <button type="button" className="detail-zoom" data-tilt="8" onClick={() => setLightbox(true)} aria-label="بزرگ‌نمایی عکس">
                <img className="product-img photo" src={gallery[photo]} alt={product.name} />
                <span className="detail-zoom-hint"><Icon name="search" size={16} /> برای بزرگ‌نمایی کلیک کنید</span>
              </button>
              {gallery.length > 1 && (
                <Stagger className="detail-thumbs">
                  {gallery.map((url, i) => (
                    <button key={url} type="button" className={i === photo ? 'active' : ''} onClick={() => setPhoto(i)} aria-label={`عکس ${i + 1}`}>
                      <img src={url} alt="" />
                    </button>
                  ))}
                </Stagger>
              )}
            </>
          ) : (
            <ProductImage product={product} iconSize={140} />
          )}
        </div>
        {lightbox && (
          <Lightbox images={gallery} index={photo} onIndex={setPhoto} onClose={() => setLightbox(false)} alt={product.name} />
        )}

        <Stagger className="detail-info">
          <h1>{product.name}</h1>
          <h2>معرفی</h2>
          <p className="detail-desc">{product.description}</p>
          <ul className="perks">
            <li><Icon name="shield" size={18} />کار دست هنرمند ایرانی با ضمانت اصالت</li>
            <li><Icon name="truck" size={18} />بسته‌بندی ایمن و ارسال به سراسر کشور</li>
          </ul>
        </Stagger>

        <Stagger as="aside" className="panel buy-box">
          <h2>فروشنده</h2>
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
        </Stagger>
      </div>
    </>
  )
}
