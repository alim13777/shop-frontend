import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/products')])
      .then(([c, p]) => {
        setCategories(c.data)
        setProducts(p.data.data.slice(0, 8))
      })
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <>
      <section className="hero">
        <h1>هر چه لازم دارید، یک‌جا</h1>
        <p>موبایل، لپ‌تاپ، لوازم جانبی و لوازم خانه با ارسال به سراسر کشور.</p>
        <Link to="/products" className="btn btn-light">مشاهده‌ی همه‌ی محصولات</Link>
      </section>

      {error && <p className="error">{error}</p>}

      <h2>دسته‌بندی‌ها</h2>
      <div className="chips">
        {categories.map((c) => (
          <Link key={c.id} to={`/products?category=${c.slug}`} className="chip">
            {c.name} <span className="muted">({c.products_count.toLocaleString('fa-IR')})</span>
          </Link>
        ))}
      </div>

      <h2>جدیدترین محصولات</h2>
      <div className="grid">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </>
  )
}
