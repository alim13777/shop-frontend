import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import Icon from '../components/Icons.jsx'
import { ErrorModal } from '../components/Modal.jsx'
import ProductCard, { ProductSkeletons } from '../components/ProductCard.jsx'

const SORTS = [['', 'جدیدترین'], ['price_asc', 'ارزان‌ترین'], ['price_desc', 'گران‌ترین']]

export default function Products({ categories }) {
  const [params, setParams] = useSearchParams()
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const category = params.get('category') || ''
  const sort = params.get('sort') || ''
  const query = params.get('q') || ''

  useEffect(() => {
    setError('')
    setResult(null)
    api
      .get('/products', { params: Object.fromEntries(params) })
      .then(({ data }) => setResult(data))
      .catch((e) => setError(errorMessage(e)))
  }, [params])

  // هر تغییر فیلتر، صفحه را به اول برمی‌گرداند.
  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const categoryName = categories.find((c) => c.slug === category)?.name
  const title = query ? `جستجو: ${query}` : categoryName || 'فروشگاه'

  return (
    <>
      <div className="page-head">
        <nav className="crumbs" aria-label="مسیر صفحه">
          <Link to="/">خانه</Link> <span>»</span> <Link to="/products">فروشگاه</Link>
          {categoryName && <><span>»</span> <span>{categoryName}</span></>}
        </nav>
        <h1>{title}</h1>
      </div>

      <div className="shop-filters">
        <label className="filter-row">
          <span>فیلتر دسته‌بندی:</span>
          <select value={category} onChange={(e) => setFilter('category', e.target.value)}>
            <option value="">همه‌ی دسته‌ها</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
      </div>

      <div className="shop-sort">
        {query && (
          <button className="pill active" onClick={() => setFilter('q', '')}>
            جستجو: {query} ✕
          </button>
        )}
        <label>
          مرتب‌سازی بر اساس
          <select value={sort} onChange={(e) => setFilter('sort', e.target.value)}>
            {SORTS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <ErrorModal text={error} />
      {result?.data.length === 0 && (
        <div className="empty">
          <Icon name="search" size={44} />
          <p>محصولی با این مشخصات پیدا نشد.</p>
        </div>
      )}

      <div className="grid">
        {result ? result.data.map((p, i) => <ProductCard key={p.id} product={p} index={i} />) : !error && <ProductSkeletons />}
      </div>

      {result && result.last_page > 1 && (
        <div className="pager">
          <button
            className="btn btn-ghost"
            disabled={result.current_page <= 1}
            onClick={() => setFilter('page', String(result.current_page - 1))}
          >
            قبلی
          </button>
          <span className="muted">
            صفحه‌ی {result.current_page.toLocaleString('fa-IR')} از {result.last_page.toLocaleString('fa-IR')}
          </span>
          <button
            className="btn btn-ghost"
            disabled={result.current_page >= result.last_page}
            onClick={() => setFilter('page', String(result.current_page + 1))}
          >
            بعدی
          </button>
        </div>
      )}
    </>
  )
}
