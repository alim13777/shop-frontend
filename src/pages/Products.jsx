import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Products() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState(params.get('q') || '')

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data)).catch(() => {})
  }, [])

  useEffect(() => {
    setError('')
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

  return (
    <>
      <h1>محصولات</h1>
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault()
          setFilter('q', search.trim())
        }}
      >
        <input
          placeholder="جستجوی محصول…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn">جستجو</button>
        <select value={params.get('category') || ''} onChange={(e) => setFilter('category', e.target.value)}>
          <option value="">همه‌ی دسته‌ها</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <select value={params.get('sort') || ''} onChange={(e) => setFilter('sort', e.target.value)}>
          <option value="">جدیدترین</option>
          <option value="price_asc">ارزان‌ترین</option>
          <option value="price_desc">گران‌ترین</option>
        </select>
      </form>

      {error && <p className="error">{error}</p>}
      {result && result.data.length === 0 && <p className="center muted">محصولی پیدا نشد.</p>}

      <div className="grid">
        {result?.data.map((p) => <ProductCard key={p.id} product={p} />)}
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
